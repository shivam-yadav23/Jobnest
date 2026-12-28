CREATE TABLE category (
    code       VARCHAR(40)  PRIMARY KEY,
    name_en    VARCHAR(80)  NOT NULL UNIQUE,
    name_hi    VARCHAR(80),
    sort_order SMALLINT     NOT NULL
);

CREATE TABLE qualification (
    code       VARCHAR(40)  PRIMARY KEY,
    name_en    VARCHAR(80)  NOT NULL UNIQUE,
    name_hi    VARCHAR(80),
    sort_order SMALLINT     NOT NULL
);

CREATE TABLE state (
    code       VARCHAR(40)  PRIMARY KEY,
    name_en    VARCHAR(80)  NOT NULL UNIQUE,
    name_hi    VARCHAR(80),
    sort_order SMALLINT     NOT NULL
);

CREATE TABLE job (
    id                        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug                      VARCHAR(160)  NOT NULL,
    title                     VARCHAR(200)  NOT NULL,
    organisation              VARCHAR(160)  NOT NULL,
    sector                    VARCHAR(10)   NOT NULL,
    category_code             VARCHAR(40)   NOT NULL REFERENCES category (code),
    state_code                VARCHAR(40)   NOT NULL REFERENCES state (code),
    vacancies                 INTEGER,
    age_min                   SMALLINT,
    age_max                   SMALLINT,
    salary                    VARCHAR(160),
    application_fee           VARCHAR(300),
    start_date                DATE,
    last_date                 DATE,
    apply_url                 VARCHAR(1000) NOT NULL,
    official_notification_url VARCHAR(1000),
    description               TEXT          NOT NULL,
    how_to_apply              TEXT,
    status                    VARCHAR(10)   NOT NULL DEFAULT 'DRAFT',
    external_ref              VARCHAR(200),
    published_at              TIMESTAMPTZ,
    created_at                TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ   NOT NULL DEFAULT now(),
    search_vector             TSVECTOR      GENERATED ALWAYS AS (
        setweight(to_tsvector('simple'::regconfig, translate(title, './-_&+,()', '         ')), 'A') ||
        setweight(to_tsvector('simple'::regconfig, translate(organisation, './-_&+,()', '         ')), 'B')
    ) STORED,

    CONSTRAINT uq_job_slug UNIQUE (slug),
    CONSTRAINT uq_job_external_ref UNIQUE (external_ref),
    CONSTRAINT ck_job_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT ck_job_sector CHECK (sector IN ('GOVT', 'PRIVATE')),
    CONSTRAINT ck_job_status CHECK (status IN ('DRAFT', 'LIVE', 'EXPIRED')),
    CONSTRAINT ck_job_vacancies CHECK (vacancies > 0),
    CONSTRAINT ck_job_age_min CHECK (age_min BETWEEN 14 AND 100),
    CONSTRAINT ck_job_age_max CHECK (age_max BETWEEN 14 AND 100),
    CONSTRAINT ck_job_age_range CHECK (age_max >= age_min),
    CONSTRAINT ck_job_dates CHECK (last_date >= start_date),
    CONSTRAINT ck_job_published CHECK (status = 'DRAFT' OR published_at IS NOT NULL),
    CONSTRAINT ck_job_apply_url CHECK (apply_url ~* '^https?://'),
    CONSTRAINT ck_job_notification_url CHECK (official_notification_url ~* '^https?://')
);

CREATE TABLE job_qualification (
    job_id             BIGINT      NOT NULL REFERENCES job (id) ON DELETE CASCADE,
    qualification_code VARCHAR(40) NOT NULL REFERENCES qualification (code),
    PRIMARY KEY (job_id, qualification_code)
);

CREATE INDEX idx_job_live_newest       ON job (published_at DESC, id DESC)  WHERE status = 'LIVE';
CREATE INDEX idx_job_live_last_date    ON job (last_date, id)               WHERE status = 'LIVE';
CREATE INDEX idx_job_live_vacancies    ON job (vacancies DESC NULLS LAST, id DESC) WHERE status = 'LIVE';
CREATE INDEX idx_job_live_sector       ON job (sector, published_at DESC)        WHERE status = 'LIVE';
CREATE INDEX idx_job_live_category     ON job (category_code, published_at DESC) WHERE status = 'LIVE';
CREATE INDEX idx_job_live_state        ON job (state_code, published_at DESC)    WHERE status = 'LIVE';
CREATE INDEX idx_job_live_organisation ON job (organisation, published_at DESC)  WHERE status = 'LIVE';
CREATE INDEX idx_job_live_age          ON job (age_min, age_max)                 WHERE status = 'LIVE';
CREATE INDEX idx_job_status_updated    ON job (status, updated_at DESC);
CREATE INDEX idx_job_search            ON job USING GIN (search_vector);
CREATE INDEX idx_job_qualification_code ON job_qualification (qualification_code, job_id);
