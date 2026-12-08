-- =====================================================================
-- RuangPasar - skema basis data PostgreSQL 16
-- Sesuai SRS RuangPasar v0.2, Appendix B (Tabel B.1 dan Tabel B.2)
-- Jalankan sekali pada database cloud melalui SQL editor layanan atau psql.
-- =====================================================================

-- Fungsi trigger set_updated_at: memperbarui kolom updated_at setiap kali baris diubah
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ---------------------------------------------------------------------
-- users: akun pengguna (USER) dan pengelola konten (ADMIN)
-- ---------------------------------------------------------------------
CREATE TABLE users (
    id_user            BIGSERIAL     PRIMARY KEY,
    nama_lengkap       VARCHAR(100)  NOT NULL,
    email              VARCHAR(150)  NOT NULL UNIQUE,
    password_hash      VARCHAR(255)  NULL,
    google_sub         VARCHAR(64)   NULL UNIQUE,
    auth_provider      VARCHAR(10)   NOT NULL CHECK (auth_provider IN ('EMAIL', 'GOOGLE')),
    role               VARCHAR(10)   NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    interests          VARCHAR(255)  NOT NULL,  -- daftar kode kategori dipisah koma (Tabel B.3)
    avatar_url         VARCHAR(500)  NULL,
    refresh_token_hash CHAR(64)      NULL,
    created_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ   NOT NULL DEFAULT now(),
    CHECK (auth_provider <> 'EMAIL' OR password_hash IS NOT NULL)
);

-- ---------------------------------------------------------------------
-- news_articles: berita pasar yang ditulis ADMIN
-- ---------------------------------------------------------------------
CREATE TABLE news_articles (
    id_news      BIGSERIAL     PRIMARY KEY,
    title        VARCHAR(200)  NOT NULL,
    category     VARCHAR(30)   NOT NULL,
    tag_label    VARCHAR(50)   NULL,
    summary      VARCHAR(300)  NOT NULL,
    content      TEXT          NOT NULL,
    image_url    VARCHAR(500)  NULL,
    source_url   VARCHAR(500)  NULL,
    read_minutes SMALLINT      NOT NULL,
    is_featured  BOOLEAN       NOT NULL DEFAULT FALSE,
    created_by   BIGINT        NOT NULL REFERENCES users (id_user) ON DELETE RESTRICT,
    created_at   TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_news_articles_category_created_at ON news_articles (category, created_at);

-- ---------------------------------------------------------------------
-- analysis_journals: jurnal analisis edisi Pagi/Siang/Sore yang ditulis ADMIN
-- ---------------------------------------------------------------------
CREATE TABLE analysis_journals (
    id_journal      BIGSERIAL     PRIMARY KEY,
    title           VARCHAR(200)  NOT NULL,
    category        VARCHAR(30)   NOT NULL,
    edition         VARCHAR(5)    NOT NULL CHECK (edition IN ('PAGI', 'SIANG', 'SORE')),
    summary         VARCHAR(300)  NOT NULL,
    content         TEXT          NOT NULL,
    cover_image_url VARCHAR(500)  NULL,
    read_minutes    SMALLINT      NOT NULL,
    is_featured     BOOLEAN       NOT NULL DEFAULT FALSE,
    created_by      BIGINT        NOT NULL REFERENCES users (id_user) ON DELETE RESTRICT,
    created_at      TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_analysis_journals_category_created_at ON analysis_journals (category, created_at);

-- ---------------------------------------------------------------------
-- bookmarks: tabel penghubung relasi M:N "menyimpan" (Koleksi)
-- setiap baris merujuk tepat satu konten: berita ATAU jurnal
-- ---------------------------------------------------------------------
CREATE TABLE bookmarks (
    id_bookmark   BIGSERIAL    PRIMARY KEY,
    user_id       BIGINT       NOT NULL REFERENCES users (id_user) ON DELETE CASCADE,
    news_id       BIGINT       NULL REFERENCES news_articles (id_news) ON DELETE CASCADE,
    journal_id    BIGINT       NULL REFERENCES analysis_journals (id_journal) ON DELETE CASCADE,
    personal_note TEXT         NULL,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
    CHECK (num_nonnulls(news_id, journal_id) = 1),
    UNIQUE (user_id, news_id),
    UNIQUE (user_id, journal_id)
);

-- ---------------------------------------------------------------------
-- ai_discussions: riwayat tanya jawab dan ringkasan Alya AI
-- ---------------------------------------------------------------------
CREATE TABLE ai_discussions (
    id_discussion BIGSERIAL     PRIMARY KEY,
    user_id       BIGINT        NOT NULL REFERENCES users (id_user) ON DELETE CASCADE,
    news_id       BIGINT        NULL REFERENCES news_articles (id_news) ON DELETE SET NULL,
    journal_id    BIGINT        NULL REFERENCES analysis_journals (id_journal) ON DELETE SET NULL,
    mode          VARCHAR(7)    NOT NULL CHECK (mode IN ('TANYA', 'RINGKAS')),
    title         VARCHAR(120)  NOT NULL,
    user_prompt   TEXT          NOT NULL,
    ai_answer     TEXT          NOT NULL,
    disclaimer    VARCHAR(300)  NOT NULL,
    personal_note TEXT          NULL,
    created_at    TIMESTAMPTZ   NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ   NOT NULL DEFAULT now()
);

CREATE INDEX idx_ai_discussions_user_id_created_at ON ai_discussions (user_id, created_at);

-- ---------------------------------------------------------------------
-- Trigger set_updated_at pada kelima tabel
-- ---------------------------------------------------------------------
CREATE TRIGGER trg_users_set_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_news_articles_set_updated_at
    BEFORE UPDATE ON news_articles
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_analysis_journals_set_updated_at
    BEFORE UPDATE ON analysis_journals
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_bookmarks_set_updated_at
    BEFORE UPDATE ON bookmarks
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_ai_discussions_set_updated_at
    BEFORE UPDATE ON ai_discussions
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();
