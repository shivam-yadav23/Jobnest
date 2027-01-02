CREATE TABLE exam_update (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    slug          VARCHAR(160)  NOT NULL,
    type          VARCHAR(20)   NOT NULL,
    title         VARCHAR(200)  NOT NULL,
    organisation  VARCHAR(160)  NOT NULL,
    exam_date     DATE,
    link_url      VARCHAR(1000) NOT NULL,
    notice_url    VARCHAR(1000),
    description   TEXT,
    status        VARCHAR(10)   NOT NULL DEFAULT 'DRAFT',
    published_at  TIMESTAMPTZ,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    search_vector TSVECTOR      GENERATED ALWAYS AS (
        setweight(to_tsvector('simple'::regconfig, translate(title, './-_&+,()', '         ')), 'A') ||
        setweight(to_tsvector('simple'::regconfig, translate(organisation, './-_&+,()', '         ')), 'B')
    ) STORED,

    CONSTRAINT uq_exam_update_slug UNIQUE (slug),
    CONSTRAINT ck_exam_update_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT ck_exam_update_type CHECK (type IN ('RESULT', 'ADMIT_CARD', 'ANSWER_KEY')),
    CONSTRAINT ck_exam_update_status CHECK (status IN ('DRAFT', 'LIVE')),
    CONSTRAINT ck_exam_update_published CHECK (status = 'DRAFT' OR published_at IS NOT NULL),
    CONSTRAINT ck_exam_update_link_url CHECK (link_url ~* '^https?://'),
    CONSTRAINT ck_exam_update_notice_url CHECK (notice_url ~* '^https?://')
);

CREATE INDEX idx_exam_update_live    ON exam_update (type, published_at DESC, id DESC) WHERE status = 'LIVE';
CREATE INDEX idx_exam_update_updated ON exam_update (updated_at DESC, id DESC);
CREATE INDEX idx_exam_update_search  ON exam_update USING GIN (search_vector);
