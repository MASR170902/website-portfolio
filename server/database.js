import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { seedContent, seedSiteContent } from './seed-data.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function transaction(db, callback) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = callback();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function createDatabase(filename = process.env.DATABASE_PATH || path.join(ROOT, 'storage/portfolio.sqlite')) {
  fs.mkdirSync(path.dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);

  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS content_items (
      type TEXT NOT NULL,
      id TEXT NOT NULL,
      position INTEGER NOT NULL,
      data TEXT NOT NULL,
      PRIMARY KEY (type, id)
    );
    CREATE INDEX IF NOT EXISTS content_items_order ON content_items(type, position);
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      sid TEXT PRIMARY KEY,
      session TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS admin_sessions_expiry ON admin_sessions(expires_at);
  `);

  // Migrate legacy content_items table if CHECK constraint excluded 'expertises'
  const tableDef = db.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'content_items'").get();
  if (tableDef?.sql && tableDef.sql.includes("CHECK (type IN ('projects', 'experiences', 'certificates'))")) {
    transaction(db, () => {
      db.exec(`
        CREATE TABLE content_items_new (
          type TEXT NOT NULL,
          id TEXT NOT NULL,
          position INTEGER NOT NULL,
          data TEXT NOT NULL,
          PRIMARY KEY (type, id)
        );
        INSERT INTO content_items_new (type, id, position, data)
          SELECT type, id, position, data FROM content_items;
        DROP TABLE content_items;
        ALTER TABLE content_items_new RENAME TO content_items;
        CREATE INDEX IF NOT EXISTS content_items_order ON content_items(type, position);
      `);
    });
  }

  const insertItem = db.prepare(
    'INSERT INTO content_items (type, id, position, data) VALUES (?, ?, ?, ?)'
  );
  const countByType = db.prepare('SELECT COUNT(*) AS count FROM content_items WHERE type = ?');
  const totalCount = db.prepare('SELECT COUNT(*) AS count FROM content_items').get().count;

  transaction(db, () => {
    if (totalCount === 0) {
      for (const [type, records] of Object.entries(seedContent)) {
        records.forEach((record, position) => {
          insertItem.run(type, record.id, position, JSON.stringify(record));
        });
      }
    } else if (countByType.get('expertises').count === 0 && Array.isArray(seedContent.expertises)) {
      seedContent.expertises.forEach((record, position) => {
        insertItem.run('expertises', record.id, position, JSON.stringify(record));
      });
    }

    const hasSite = db.prepare("SELECT 1 FROM site_settings WHERE key = 'site'").get();
    if (!hasSite) {
      db.prepare("INSERT INTO site_settings (key, data) VALUES ('site', ?)").run(JSON.stringify(seedSiteContent));
    }
  });

  db.prepare('DELETE FROM admin_sessions WHERE expires_at <= ?').run(Date.now());
  return db;
}

export function listContent(db) {
  const records = db.prepare(
    'SELECT type, data FROM content_items ORDER BY type, position, id'
  ).all();
  const content = { projects: [], experiences: [], expertises: [], certificates: [] };
  records.forEach(({ type, data }) => {
    if (content[type]) content[type].push(JSON.parse(data));
  });
  const siteRow = db.prepare("SELECT data FROM site_settings WHERE key = 'site'").get();
  content.site = siteRow ? JSON.parse(siteRow.data) : seedSiteContent;
  return content;
}

export function updateSiteContent(db, siteData) {
  db.prepare(
    'INSERT INTO site_settings (key, data) VALUES (\'site\', ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data'
  ).run(JSON.stringify(siteData));
  return siteData;
}

export function reorderContentItems(db, type, orderedIds) {
  return transaction(db, () => {
    const existing = db.prepare('SELECT id FROM content_items WHERE type = ? ORDER BY position, id').all(type);
    const existingSet = new Set(existing.map((row) => row.id));
    if (orderedIds.length !== existing.length || orderedIds.some((id) => !existingSet.has(id))) {
      return false;
    }
    if (new Set(orderedIds).size !== orderedIds.length) {
      return false;
    }
    const updatePosition = db.prepare('UPDATE content_items SET position = ? WHERE type = ? AND id = ?');
    orderedIds.forEach((id, position) => {
      updatePosition.run(position, type, id);
    });
    return true;
  });
}

export function restoreAllContent(db, validated) {
  return transaction(db, () => {
    db.prepare('DELETE FROM content_items').run();
    const insertItem = db.prepare(
      'INSERT INTO content_items (type, id, position, data) VALUES (?, ?, ?, ?)'
    );
    ['projects', 'experiences', 'expertises', 'certificates'].forEach((type) => {
      (validated[type] || []).forEach((record, position) => {
        insertItem.run(type, record.id, position, JSON.stringify(record));
      });
    });
    db.prepare(
      "INSERT INTO site_settings (key, data) VALUES ('site', ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data"
    ).run(JSON.stringify(validated.site));
    return listContent(db);
  });
}

export function createContentItem(db, type, record) {
  const insert = db.prepare(
    'INSERT INTO content_items (type, id, position, data) VALUES (?, ?, ?, ?)'
  );
  transaction(db, () => {
    if (type === 'experiences') {
      db.prepare('UPDATE content_items SET position = position + 1 WHERE type = ?').run(type);
      insert.run(type, record.id, 0, JSON.stringify(record));
      return;
    }
    const position = db.prepare(
      'SELECT COALESCE(MAX(position), -1) + 1 AS position FROM content_items WHERE type = ?'
    ).get(type).position;
    insert.run(type, record.id, position, JSON.stringify(record));
  });
  return record;
}

export function updateContentItem(db, type, id, record) {
  const result = db.prepare(
    'UPDATE content_items SET data = ? WHERE type = ? AND id = ?'
  ).run(JSON.stringify(record), type, id);
  return result.changes > 0;
}

export function deleteContentItem(db, type, id) {
  return transaction(db, () => {
    const record = db.prepare(
      'SELECT position FROM content_items WHERE type = ? AND id = ?'
    ).get(type, id);
    if (!record) return false;
    const result = db.prepare(
      'DELETE FROM content_items WHERE type = ? AND id = ?'
    ).run(type, id);
    if (!result.changes) return false;
    db.prepare(
      'UPDATE content_items SET position = position - 1 WHERE type = ? AND position > ?'
    ).run(type, record.position);
    return true;
  });
}
