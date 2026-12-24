-- What a player types into the feedback box: a bug or a proposal, stored as
-- given and only ever read as data. `source` is the play log's stamp (`human`,
-- `harness` or `sim`); the nightly retention sweep deletes `sim` and `harness`
-- rows older than 14 days, so it gets an index on (source, age). Never edited
-- once applied.
CREATE TABLE feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'human',
    app_version TEXT NOT NULL,
    kind TEXT NOT NULL,
    body TEXT NOT NULL
);

CREATE INDEX feedback_source_created_at ON feedback (source, created_at);
