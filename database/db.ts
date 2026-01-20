import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

const dbPath = path.join(app.getPath('userData'), 'artnest.db');

// Ensure directory exists
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

console.log('Database path:', dbPath);

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

export function initDb() {
  const createTable = `
    CREATE TABLE IF NOT EXISTS galleries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      theme TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.exec(createTable);

  const createArtworksTable = `
    CREATE TABLE IF NOT EXISTS artworks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gallery_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      image_path TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (gallery_id) REFERENCES galleries(id) ON DELETE CASCADE
    )
    `;
  db.exec(createArtworksTable);

  // Manual migration for Sprint 2 (Idempotent check)
  const columns = db.pragma('table_info(artworks)') as { name: string }[];
  const columnNames = columns.map(c => c.name);

  if (!columnNames.includes('x')) db.exec('ALTER TABLE artworks ADD COLUMN x REAL DEFAULT 0');
  if (!columnNames.includes('y')) db.exec('ALTER TABLE artworks ADD COLUMN y REAL DEFAULT 0');
  if (!columnNames.includes('rotation')) db.exec('ALTER TABLE artworks ADD COLUMN rotation REAL DEFAULT 0');
  if (!columnNames.includes('scale')) db.exec('ALTER TABLE artworks ADD COLUMN scale REAL DEFAULT 1');
}

export default db;
