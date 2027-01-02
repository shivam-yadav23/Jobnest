# Naukriwale: architecture plan

The site was first called JobNest. Folder, package, cookie and database names still use `jobnest`.

A free govt and private job portal for India. Visitors never log in. One admin manages jobs by hand, and a bot can be plugged in later without API changes.

## 1. System overview

```
 Phone / desktop browser
          |
          v
 Next.js (port 3000)                 the only public entry point
   - server-rendered public pages
   - /admin screens
   - forwards /api/* to the backend
          |
          v
 Spring Boot API (port 8080)         private network in production
   - public read API
   - admin API (session login)  <--- future bot (X-Api-Key), via /api/*
   - daily expiry task
          |
          v
 PostgreSQL 16
```

The browser only talks to Next.js. That means no CORS setup, and the admin session cookie stays first-party. Next.js server components call the backend directly over the private network.

## 2. Folder structure

```
jobnest/
├── docker-compose.yml              postgres + backend + frontend
├── .env.example
├── README.md                       Phase 5
├── docs/ARCHITECTURE.md
├── backend/
│   ├── pom.xml, mvnw, Dockerfile
│   └── src/
│       ├── main/java/com/jobnest/
│       │   ├── JobNestApplication.java
│       │   ├── config/             SecurityConfig, OpenApiConfig, ClockConfig, AppProperties
│       │   ├── controller/         JobController, MetaController, AdminJobController, AdminSessionController
│       │   ├── service/            JobSearchService, JobAdminService, FilterMetaService,
│       │   │                       SlugService, JobExpiryService
│       │   ├── repository/         JobRepository, JobSpecifications, lookup repositories
│       │   ├── entity/             Job, Category, Qualification, State, Sector, JobStatus
│       │   ├── dto/                JobSummary, JobDetail, JobRequest, JobFilter, PageResponse, FilterMeta
│       │   ├── mapper/             JobMapper
│       │   ├── security/           ApiKeyFilter, LoginAttemptLimiter
│       │   ├── scheduler/          JobExpiryScheduler
│       │   └── exception/          GlobalExceptionHandler and domain exceptions
│       ├── main/resources/
│       │   ├── application.yml
│       │   └── db/
│       │       ├── migration/      V1 schema, V2 reference data (every environment)
│       │       └── seed/           60 sample jobs (local "dev" profile only)
│       └── test/java/com/jobnest/  service unit tests, Testcontainers integration tests
└── frontend/
    ├── package.json, next.config.ts, Dockerfile
    └── src/
        ├── app/
        │   ├── (public)/           page.tsx (home), jobs/, jobs/[slug]/, saved/,
        │   │                       about/, contact/, disclaimer/, privacy/
        │   ├── admin/              login/, jobs/, jobs/new/, jobs/[id]/
        │   ├── sitemap.ts, robots.ts, not-found.tsx, error.tsx
        │   └── layout.tsx, globals.css
        ├── components/             ui/, layout/, jobs/, filters/, home/, admin/
        ├── lib/                    api client, URL filter parsing, date and urgency helpers, SEO, storage
        ├── i18n/                   en.ts, hi.ts
        └── types/
```

## 3. Database schema

The real migrations are already written:

- `backend/src/main/resources/db/migration/V1__create_schema.sql`
- `backend/src/main/resources/db/migration/V2__insert_reference_data.sql`

```
category ───< job >─── state
               |
               ^
       job_qualification >─── qualification
```

### job

| Column | Type | Notes |
|---|---|---|
| id | bigint identity | primary key |
| slug | varchar(160) | unique, lowercase words joined by hyphens |
| title, organisation | varchar | feed the full-text index |
| sector | varchar | GOVT or PRIVATE |
| category_code, state_code | varchar | foreign keys to lookup tables |
| vacancies | integer, optional | empty means "not specified" |
| age_min, age_max | smallint, optional | empty means no limit |
| salary, application_fee | varchar, optional | free text, because notices word these differently |
| start_date | date, optional | |
| last_date | date, optional | empty means "open until filled", common for private jobs |
| apply_url | varchar | must start with http or https |
| official_notification_url | varchar, optional | must start with http or https |
| description | text | |
| status | varchar | DRAFT, LIVE or EXPIRED |
| created_at, updated_at | timestamptz | |
| **how_to_apply** | text, optional | added: the detail page needs this section |
| **published_at** | timestamptz | added: when the job first went live. Drives "newest" and the SEO posting date, since a draft may be published days after it was created |
| **external_ref** | varchar, unique, optional | added: the bot's own ID for a notice, so a retry cannot create a duplicate |
| **search_vector** | generated tsvector | added: title weighted above organisation, GIN index |

### Schema choices

- **Lookup tables** for category, qualification and state hold the English and Hindi names and the display order. Adding a category is a one-row migration.
- **Several qualifications per job** go in the `job_qualification` join table.
- **All India** is a row in `state`, for jobs not tied to one state.
- **Exam updates** (results, admit cards, answer keys) share one table, `exam_update`, split by `type`. An entry keeps its address once published.
- **Partial indexes** (`WHERE status = 'LIVE'`) cover the filters and sorts, so they stay small as expired jobs pile up.
- **"simple" text search** instead of "english". English treats "IT" as the stop word "it" and drops it, which would break "IT Officer". Prefix matching covers partial words, so "eng" finds "Engineer".

## 4. API

### Public

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/jobs` | search, filter, sort, page |
| GET | `/api/jobs/{slug}` | job detail with 4 related jobs |
| GET | `/api/updates`, `/api/updates/{slug}` | results, admit cards and answer keys (`type`, `q`, `page`, `size`) |
| GET | `/api/meta/filters` | categories, qualifications, states and organisations with live-job counts |

`/api/jobs` parameters. The website's URLs use the same names, so every search can be shared.

| Parameter | Example | Meaning |
|---|---|---|
| q | `bank clerk` | every word must match, as a prefix, in title or organisation |
| sector | `GOVT` | GOVT or PRIVATE |
| category, qualification, state | `banking,ssc` | comma-separated: any of these |
| organisation | `Indian Railways` | exact name |
| closing | `7d` or `month` | last date within 7 days, or by the end of this month |
| minVacancies, maxVacancies | `100` | range |
| age | `24` | jobs a person of this age can apply for |
| sort | `newest`, `lastDate`, `vacancies` | default is newest |
| page, size | `1`, `20` | page starts at 1, size is capped at 50 |

Public endpoints never return drafts. Lists show live jobs only. An expired job's page still opens, with a "Closed" banner, so old shared links keep working.

### Admin

| Method | Path | Admin | Bot |
|---|---|---|---|
| POST / GET / DELETE | `/api/admin/session` (log in, who am I, log out) | yes | no |
| GET | `/api/admin/jobs`, `/api/admin/jobs/{id}` | yes | no |
| POST | `/api/admin/jobs` | yes | yes, always saved as DRAFT |
| PUT | `/api/admin/jobs/{id}` | yes | no |
| PATCH | `/api/admin/jobs/{id}/status` (publish, expire) | yes | no |
| DELETE | `/api/admin/jobs/{id}` | yes | no |
| all | `/api/admin/updates`, same shape as jobs (publish or move to drafts) | yes | no |

If the bot posts an `external_ref` that already exists, it gets the existing job back. Errors use the standard `application/problem+json` format with per-field messages.

## 5. Security

- **Admin:** username and password from environment variables, hashed in memory at startup. The app refuses to start without them. Login creates an HttpOnly, SameSite session cookie with CSRF protection, and repeated failures are blocked for a while.
- **Bot:** a separate `BOT_API_KEY`, sent as `X-Api-Key`. If it is unset, bot access is off. A leaked key can only create drafts.
- **Content:** descriptions are rendered as formatted text, never raw HTML. Links must be http or https.

## 6. Key behaviours

- **Dates** use Asia/Kolkata. The last date is inclusive: a job closing today is live until midnight.
- **Expiry** runs at 00:05 and at startup. Public lists also check the last date themselves, so a missed run never shows a closed job as open.
- **Urgency colours:** red for 3 days or fewer, amber for 4 to 7, green for more. Text such as "3 days left" always goes with the colour.
- **Slugs** are made from the title and organisation, and get a number if taken. They are fixed once a job is published, so links never break.
- **Related jobs** share the category first, then the state, then the qualification, and must be live.
- **State filter** is exact. Choosing Bihar does not silently add All India jobs, but the page offers a one-tap "Include All India" chip.

## 7. Frontend approach

- **Rendering:** all public pages are server-rendered. Home, detail and filter data are cached for 60 seconds. Search results are rendered per request.
- **Filters:** the URL is the only source of truth. A change updates the URL and the server sends new results. The address is cleaned first, so a mistyped link still opens.
- **Small client bundle:** the job cards, filters, saved jobs, and theme and language toggles use JavaScript; the rest is plain HTML. Manrope and Inter are self-hosted. Noto Sans Devanagari (about 115 KB) loads only when the site is in Hindi. No page needs an image.
- **Look:** navy, yellow, warm off-white and lavender, from the Figma homepage design. Every job carries a calendar leaf with its last date in green, amber or red.
- **Layout:** sticky filter bar on desktop, bottom-sheet drawer on mobile, tap targets of at least 44px, skeleton loaders, and reduced-motion support.
- **Hindi toggle:** switches the interface labels. The four static pages are in English for now. Job content stays in the language it was entered in.
- **SEO:** per-page meta tags, canonical URLs, sitemap and robots. JobPosting data appears on live jobs only. Filtered search pages are kept out of the index, except single category, state and qualification pages.

### Admin panel

- Lives at `/admin`, kept out of search engines. Every page checks the session on the server first.
- The browser sends changes to `/api/admin/*` on the website, which passes them to the backend with the session cookie, CSRF token or bot key. The backend makes every permission decision.
- A successful change clears the website's cached jobs and exam updates, so visitors see it at once instead of after 60 seconds.

## 8. Testing

- **Unit:** search rules, slug creation, expiry at the midnight boundary, publish rules, bot draft rule.
- **Integration (Testcontainers, real PostgreSQL):** migrations, every filter and sort, admin login and CSRF, bot permissions, bot retries.
- **Frontend:** type check, production build, and a phone and desktop pass over the main pages.

## 9. Sample data

The 60 seeded jobs load only in the local `dev` profile. Their dates are set relative to the day you load them, so "Closing Soon" has content. Each is labelled as a sample, because invented notices under real organisation names must never reach a public site.

## 10. Phases

| Phase | Delivers |
|---|---|
| 1 | This plan and the database schema |
| 2 | Backend, sample data and tests |
| 3 | Public website |
| 4 | Admin panel |
| 5 | README and Docker deployment |

## 11. Decisions

- **Spring Boot 4.1** replaces version 3 from the brief, because 3.5 stopped getting free security updates on 30 June 2026.
- **Repeated failed logins:** 5 wrong passwords from one address block it for 15 minutes.
