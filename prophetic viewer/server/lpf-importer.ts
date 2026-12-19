import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

const BOOKS: Record<string, string> = {
  genesis:'Genesis', exodo:'Exodus', levitico:'Leviticus', numeros:'Numbers', deuteronomio:'Deuteronomy',
  josue:'Joshua', jueces:'Judges', rut:'Ruth', '1samuel':'1 Samuel', '2samuel':'2 Samuel', '1reyes':'1 Kings', '2reyes':'2 Kings',
  '1cronicas':'1 Chronicles', '2cronicas':'2 Chronicles', esdras:'Ezra', nehemias:'Nehemiah', ester:'Esther', job:'Job',
  salmos:'Psalm', proverbios:'Proverbs', eclesiastes:'Ecclesiastes', cantares:'Song of Solomon', isaias:'Isaiah', jeremias:'Jeremiah',
  lamentaciones:'Lamentations', ezequiel:'Ezekiel', daniel:'Daniel', oseas:'Hosea', joel:'Joel', amos:'Amos', abdias:'Obadiah',
  jonas:'Jonah', miqueas:'Micah', nahum:'Nahum', habacuc:'Habakkuk', sofonias:'Zephaniah', hageo:'Haggai', zacarias:'Zechariah', malaquias:'Malachi',
  mateo:'Matthew', marcos:'Mark', lucas:'Luke', juan:'John', hechos:'Acts', romanos:'Romans', '1corintios':'1 Corinthians',
  '2corintios':'2 Corinthians', galatas:'Galatians', efesios:'Ephesians', filipenses:'Philippians', colosenses:'Colossians',
  '1tesalonicenses':'1 Thessalonians', '2tesalonicenses':'2 Thessalonians', '1timoteo':'1 Timothy', '2timoteo':'2 Timothy',
  titus:'Titus', tito:'Titus', filemon:'Philemon', hebreos:'Hebrews', santiago:'James', '1pedro':'1 Peter', '2pedro':'2 Peter',
  '1juan':'1 John', '2juan':'2 John', '3juan':'3 John', judas:'Jude', apocalipsis:'Revelation'
};

const NT_CODES: Record<string, string> = {
  mateo:'MAT', marcos:'MRK', lucas:'LUK', juan:'JHN', hechos:'ACT', romanos:'ROM', '1corintios':'1CO',
  '2corintios':'2CO', galatas:'GAL', efesios:'EPH', filipenses:'PHP', colosenses:'COL',
  '1tesalonicenses':'1TH', '2tesalonicenses':'2TH', '1timoteo':'1TI', '2timoteo':'2TI',
  titus:'TIT', tito:'TIT', filemon:'PHM', hebreos:'HEB', santiago:'JAS', '1pedro':'1PE',
  '2pedro':'2PE', '1juan':'1JN', '2juan':'2JN', '3juan':'3JN', judas:'JUD', apocalipsis:'REV'
};

export interface LpfImportReport { spanishVerses: number; originalTexts: number; books: number; warnings: string[]; revision: string }
type Verse = { book: string; chapter: number; verse: number; spanish: string; spanishSource: string; original?: string; language?: 'hebrew'|'greek'; originalSource?: string };

export function parseTranslation(file: string, book: string): Verse[] {
  const input = fs.readFileSync(file, 'utf8');
  const matches = [...input.matchAll(/^###\s+(\d+):(\d+)\s*$\n([\s\S]*?)(?=^###\s+\d+:\d+\s*$|^##\s+Capítulo|(?![\s\S]))/gm)];
  return matches.map(match => ({
    book, chapter: Number(match[1]), verse: Number(match[2]),
    spanish: match[3].trim().replace(/\n+/g, ' '), spanishSource: file
  })).filter(row => row.spanish.length > 0);
}

function parseOriginalDump(file: string, language: 'hebrew'|'greek') {
  const input = fs.readFileSync(file, 'utf8');
  const result = new Map<string,string>();
  if (language === 'hebrew') {
    const blocks = [...input.matchAll(/^## phrase \d+\s+.+?\s+(\d+):(\d+)\s*$\n(?:ES:.*\n)?HE:\s*(.+)$/gm)];
    blocks.forEach(m => result.set(`${m[1]}:${m[2]}`, m[3].trim()));
  } else {
    const blocks = [...input.matchAll(/^===\s+(\d+):(\d+)\s+===\s*$\nGR\s+(.+)$/gm)];
    blocks.forEach(m => result.set(`${m[1]}:${m[2]}`, m[3].trim()));
  }
  return result;
}

export function parseTr1894(file: string) {
  const result = new Map<string, string>();
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const fields = line.split('@');
    if (fields.length < 4) continue;
    const match = fields[2].match(/^([A-Z0-9]+)\.(\d+)\.(\d+)$/);
    if (match) result.set(`${match[1]}|${match[2]}:${match[3]}`, fields.slice(3).join('@').trim());
  }
  return result;
}

export function importLpf(db: DatabaseSync, repoRoot: string): LpfImportReport {
  const translationRoot = path.join(repoRoot, 'translation');
  if (!fs.existsSync(translationRoot)) throw new Error(`LPF translation directory not found: ${translationRoot}`);
  const warnings: string[] = [], verses: Verse[] = [];
  const trFile = path.join(repoRoot, 'source', 'greek', 'TR1894', 'tr1894.txt');
  const trVerses = fs.existsSync(trFile) ? parseTr1894(trFile) : new Map<string, string>();
  if (!fs.existsSync(trFile)) warnings.push(`TR1894 source not found: ${trFile}`);
  for (const testament of ['ot','nt'] as const) {
    const dir = path.join(translationRoot, testament);
    for (const filename of fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort()) {
      const slug = path.basename(filename, '.md');
      const book = BOOKS[slug];
      if (!book) { warnings.push(`Unmapped LPF book file: ${testament}/${filename}`); continue; }
      const file = path.join(dir, filename);
      const bookVerses = parseTranslation(file, book);
      const byKey = new Map(bookVerses.map(v => [`${v.chapter}:${v.verse}`, v]));
      if (testament === 'nt' && NT_CODES[slug]) {
        for (const verse of bookVerses) {
          const original = trVerses.get(`${NT_CODES[slug]}|${verse.chapter}:${verse.verse}`);
          if (original) {
            verse.original = original;
            verse.language = 'greek';
            verse.originalSource = trFile;
          }
        }
      }
      const alignDir = path.join(repoRoot, 'alignment', testament, slug);
      if (fs.existsSync(alignDir)) {
        for (const dump of fs.readdirSync(alignDir).filter(f => /^dump-ch\d+\.txt$/.test(f))) {
          const dumpFile = path.join(alignDir, dump);
          for (const [key, original] of parseOriginalDump(dumpFile, testament === 'ot' ? 'hebrew' : 'greek')) {
            const verse = byKey.get(key);
            if (verse && testament === 'ot') { verse.original = original; verse.language = 'hebrew'; verse.originalSource = dumpFile; }
          }
        }
      }
      verses.push(...bookVerses);
    }
  }
  const revision = createHash('sha256').update(verses.map(v => `${v.book}|${v.chapter}|${v.verse}|${v.spanish}`).join('\n')).digest('hex');
  const upsert = db.prepare(`INSERT INTO scripture_verses
    (book,chapter,verse,edition,spanish_text,original_text,original_language,spanish_source,original_source,license,source_revision)
    VALUES (?,?,?,'LPF',?,?,?,?,?,'CC BY-NC-ND 4.0',?)
    ON CONFLICT(book,chapter,verse,edition) DO UPDATE SET spanish_text=excluded.spanish_text,
      original_text=excluded.original_text, original_language=excluded.original_language,
      spanish_source=excluded.spanish_source, original_source=excluded.original_source,
      license=excluded.license, source_revision=excluded.source_revision, imported_at=CURRENT_TIMESTAMP`);
  db.exec('BEGIN');
  try {
    for (const v of verses) upsert.run(v.book,v.chapter,v.verse,v.spanish,v.original || null,v.language || null,v.spanishSource,v.originalSource || null,revision);
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  return { spanishVerses: verses.length, originalTexts: verses.filter(v => v.original).length, books: new Set(verses.map(v => v.book)).size, warnings, revision };
}

export function parsePassageReference(reference: string) {
  const match = reference.match(/^(.+?)\s+(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/);
  if (!match) return null;
  const startChapter=Number(match[2]), startVerse=Number(match[3]);
  return { book:match[1], startChapter, startVerse, endChapter:Number(match[4] || startChapter), endVerse:Number(match[5] || startVerse) };
}

export function versesForReference(db: DatabaseSync, reference: string) {
  const parsed = parsePassageReference(reference); if (!parsed) return [];
  return db.prepare(`SELECT book,chapter,verse,edition,spanish_text,original_text,original_language,license,source_revision
    FROM scripture_verses WHERE book=? AND ((chapter>? OR (chapter=? AND verse>=?)) AND (chapter<? OR (chapter=? AND verse<=?)))
    ORDER BY chapter,verse`).all(parsed.book, parsed.startChapter, parsed.startChapter, parsed.startVerse, parsed.endChapter, parsed.endChapter, parsed.endVerse);
}
