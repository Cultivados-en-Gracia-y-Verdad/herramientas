CREATE TABLE IF NOT EXISTS scripture_verses (
  id INTEGER PRIMARY KEY,
  book TEXT NOT NULL,
  chapter INTEGER NOT NULL,
  verse INTEGER NOT NULL,
  edition TEXT NOT NULL,
  spanish_text TEXT NOT NULL,
  original_text TEXT,
  original_language TEXT CHECK(original_language IN ('hebrew','greek') OR original_language IS NULL),
  spanish_source TEXT NOT NULL,
  original_source TEXT,
  license TEXT NOT NULL,
  source_revision TEXT,
  imported_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(book, chapter, verse, edition)
);

CREATE INDEX IF NOT EXISTS idx_scripture_verse_reference ON scripture_verses(book, chapter, verse);
