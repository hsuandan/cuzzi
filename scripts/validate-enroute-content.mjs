import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const repositoryRoot = resolve(scriptDirectory, '..');
const contentDirectory = join(repositoryRoot, 'src', 'content', 'enroute');
const backupPath = process.argv[2];

if (!backupPath) {
  console.error('Usage: node scripts/validate-enroute-content.mjs <path-to-d1-export.json>');
  process.exit(1);
}

const exportData = JSON.parse(readFileSync(backupPath, 'utf8'));
const tables = exportData.tables;
const books = tables.books;
const publishedEncounters = tables.encounters.filter(({ status }) => status === 'published');
const publishedObservations = tables.book_observations.filter(({ status }) => status === 'published');
const transportLabels = {
  subway: '地铁',
  bus: '公交',
  train: '列车',
  plane: '飞机',
  ferry: '轮渡',
  walking: '步行',
  other: '其他载体',
};

const dateOnly = (value) => {
  if (value == null) return undefined;
  const match = String(value).match(/^\d{4}-\d{2}-\d{2}/);
  return match?.[0];
};
const comparableDate = (value) => {
  const [year, month = '01', day = '01'] = value.split('-');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
};
const makePlace = (row, isObservation) => {
  const parts = isObservation
    ? [row.location]
    : [
        row.city,
        row.transport_mode ? transportLabels[row.transport_mode] ?? row.transport_mode : undefined,
        row.location_detail,
      ];
  const uniqueParts = [...new Set(parts.filter((part) => typeof part === 'string' && part.length > 0))];
  return uniqueParts.length > 0 ? uniqueParts.join(' · ') : undefined;
};
const expectedRecords = new Map();

for (const row of publishedEncounters) {
  expectedRecords.set(`encounters:${row.id}`, {
    date: dateOnly(row.encountered_at || row.source_posted_at),
    place: makePlace(row, false),
    text: row.original_text,
  });
}
for (const row of publishedObservations) {
  expectedRecords.set(`book_observations:${row.id}`, {
    date: dateOnly(row.recorded_at),
    place: makePlace(row, true),
    text: row.content,
  });
}

const files = readdirSync(contentDirectory)
  .filter((name) => name.endsWith('.md'))
  .sort();
const documents = files.map((name) => {
  const source = readFileSync(join(contentDirectory, name), 'utf8');
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!frontmatter) throw new Error(`Missing frontmatter: ${name}`);
  return { name, data: parse(frontmatter[1]) };
});

if (publishedEncounters.length + publishedObservations.length !== 47) {
  throw new Error(`Expected 47 published source rows; found ${publishedEncounters.length + publishedObservations.length}.`);
}

const sourceOccurrences = new Map();
const bookMetadata = new Map();
let occurrenceCount = 0;
let observationDocumentCount = 0;

for (const { name, data } of documents) {
  if (data.visibility !== 'public') throw new Error(`Non-public document: ${name}`);
  if (!Array.isArray(data.titles) || data.titles.length === 0) throw new Error(`Missing titles: ${name}`);
  if (!Array.isArray(data.encounters) || data.encounters.length === 0) throw new Error(`Missing encounters: ${name}`);
  for (let index = 1; index < data.encounters.length; index += 1) {
    if (comparableDate(data.encounters[index - 1].date) > comparableDate(data.encounters[index].date)) {
      throw new Error(`Encounter dates are not ascending in ${name}.`);
    }
  }

  if (data.bookMeta) {
    const bookId = data.bookMeta.legacyBookId;
    if (bookMetadata.has(bookId)) throw new Error(`Duplicate book metadata for book ${bookId}.`);
    bookMetadata.set(bookId, data.bookMeta);
  }

  const observationOccurrences = data.encounters.filter(({ legacySource }) => legacySource?.startsWith('book_observations:'));
  if (observationOccurrences.length > 0) {
    if (observationOccurrences.length !== 1 || data.encounters.length !== 1) {
      throw new Error(`Expected one observation per reading signpost: ${name}.`);
    }
    observationDocumentCount += 1;
  }

  for (const occurrence of data.encounters) {
    occurrenceCount += 1;
    const sourceId = occurrence.legacySource;
    if (!sourceId) throw new Error(`Missing legacySource in ${name}.`);
    if (sourceOccurrences.has(sourceId)) throw new Error(`Duplicate source occurrence ${sourceId}.`);

    const expected = expectedRecords.get(sourceId);
    if (!expected) throw new Error(`Unknown or unpublished source occurrence ${sourceId}.`);
    if (occurrence.date !== expected.date) throw new Error(`Date mismatch for ${sourceId}.`);
    if (occurrence.text !== expected.text) throw new Error(`Text mismatch for ${sourceId}.`);
    if (occurrence.place !== expected.place) throw new Error(`Place mismatch for ${sourceId}.`);

    sourceOccurrences.set(sourceId, name);
  }
}

if (documents.length !== books.length + publishedObservations.length) {
  throw new Error(`Expected ${books.length + publishedObservations.length} signpost files; found ${documents.length}.`);
}
if (sourceOccurrences.size !== expectedRecords.size) {
  const missing = [...expectedRecords.keys()].filter((id) => !sourceOccurrences.has(id));
  throw new Error(`Missing ${missing.length} published source occurrence(s).`);
}
if (occurrenceCount !== 47) throw new Error(`Expected 47 encounter entries; found ${occurrenceCount}.`);
if (observationDocumentCount !== publishedObservations.length) {
  throw new Error(`Expected one signpost per observation; found ${observationDocumentCount}.`);
}
if (bookMetadata.size !== books.length) {
  throw new Error(`Expected metadata for ${books.length} books; found ${bookMetadata.size}.`);
}

const bookFields = {
  title: 'title',
  subtitle: 'subtitle',
  author: 'author',
  publisher: 'publisher',
  isbn: 'isbn',
  edition_note: 'editionNote',
  cover_image_url: 'coverImageUrl',
  cover_source_note: 'coverSourceNote',
  external_book_url: 'externalBookUrl',
  external_book_platform: 'externalBookPlatform',
  description: 'description',
  created_at: 'createdAt',
  updated_at: 'updatedAt',
};

for (const book of books) {
  const metadata = bookMetadata.get(book.id);
  if (!metadata) throw new Error(`Missing metadata for book ${book.id}.`);
  for (const [sourceField, contentField] of Object.entries(bookFields)) {
    if (metadata[contentField] !== book[sourceField]) {
      throw new Error(`Book metadata mismatch for book ${book.id}, field ${sourceField}.`);
    }
  }
}

console.log(`PASS: ${documents.length} signposts, ${occurrenceCount} public occurrences, ${books.length} book metadata records, dates/text/places and occurrence order verified.`);
