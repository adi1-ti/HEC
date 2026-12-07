const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

// Vercel functions have a read-only deployment bundle; /tmp is writable but
// ephemeral. Deployed reports themselves are stored in Supabase.
const DB_FILE_PATH = process.env.VERCEL
  ? path.join('/tmp', 'hec_database.sqlite')
  : path.join(__dirname, '..', 'data', 'hec_database.sqlite');

let dbInstance = null;
let SQLModule = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  if (!SQLModule) {
    SQLModule = await initSqlJs();
  }

  if (fs.existsSync(DB_FILE_PATH)) {
    const fileBuffer = fs.readFileSync(DB_FILE_PATH);
    dbInstance = new SQLModule.Database(fileBuffer);
  } else {
    dbInstance = new SQLModule.Database();
  }

  // Initialize schema
  initSchema(dbInstance);
  saveDb(dbInstance);

  return dbInstance;
}

function initSchema(db) {
  // Table 1: Historical Incidents (strictly separated from community reports)
  db.run(`
    CREATE TABLE IF NOT EXISTS historical_incidents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      district TEXT NOT NULL,
      village_name TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      inc_mon TEXT,
      inc_year INTEGER,
      season TEXT,
      animal_death INTEGER DEFAULT 0,
      animal_injury INTEGER DEFAULT 0,
      human_death INTEGER DEFAULT 0,
      human_injury INTEGER DEFAULT 0,
      crop_damage INTEGER DEFAULT 0,
      property_damage INTEGER DEFAULT 0,
      total INTEGER DEFAULT 0,
      data_source TEXT,
      is_sample_record INTEGER DEFAULT 1,
      verification_note TEXT
    )
  `);

  // Table 2: Community-submitted Incident Reports
  db.run(`
    CREATE TABLE IF NOT EXISTS community_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      incident_type TEXT NOT NULL,
      district TEXT NOT NULL,
      village_name TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      incident_date TEXT NOT NULL,
      approximate_time TEXT,
      elephant_count INTEGER DEFAULT 0,
      description TEXT,
      image_url TEXT,
      reporter_name TEXT,
      reporter_contact TEXT,
      reporter_user_id TEXT,
      reporter_email TEXT,
      status TEXT DEFAULT 'Under Review',
      reviewer_user_id TEXT,
      reviewed_by TEXT,
      review_notes TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL
    )
  `);

  db.run(`CREATE TABLE IF NOT EXISTS report_status_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    actor_user_id TEXT,
    actor_name TEXT,
    notes TEXT,
    created_at TEXT NOT NULL
  )`);

  // Safe migration for existing SQLite databases
  const existingCols = queryAll(db, "PRAGMA table_info(community_reports)").map(c => c.name);
  if (!existingCols.includes('reporter_user_id')) {
    db.run('ALTER TABLE community_reports ADD COLUMN reporter_user_id TEXT');
  }
  if (!existingCols.includes('reporter_email')) {
    db.run('ALTER TABLE community_reports ADD COLUMN reporter_email TEXT');
  }
  if (!existingCols.includes('reviewer_user_id')) {
    db.run('ALTER TABLE community_reports ADD COLUMN reviewer_user_id TEXT');
  }
}

function saveDb(db = dbInstance) {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE_PATH, buffer);
  } catch (err) {
    console.error('Failed to persist SQLite database file:', err);
  }
}

// Helper to run SELECT queries returning array of objects
function queryAll(db, sql, params = []) {
  const stmt = db.prepare(sql);
  if (params && params.length) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

// Helper to run single SELECT returning one object or null
function queryOne(db, sql, params = []) {
  const all = queryAll(db, sql, params);
  return all.length ? all[0] : null;
}

// Helper to run INSERT/UPDATE/DELETE and auto-persist
function executeRun(db, sql, params = []) {
  db.run(sql, params);
  const info = {
    lastInsertRowid: queryOne(db, 'SELECT last_insert_rowid() AS id')?.id || null,
    changes: queryOne(db, 'SELECT changes() AS count')?.count || 0
  };
  saveDb(db);
  return info;
}

module.exports = {
  getDb,
  saveDb,
  queryAll,
  queryOne,
  executeRun
};
