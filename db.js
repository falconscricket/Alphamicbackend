const { Pool } = require('pg');

// Railway injects DATABASE_URL automatically when you attach a Postgres plugin.
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('railway')
    ? { rejectUnauthorized: false }
    : (process.env.PGSSL === 'true' ? { rejectUnauthorized: false } : false),
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS buyers (
      id           SERIAL PRIMARY KEY,
      buyer_uuid   TEXT UNIQUE NOT NULL,
      status       TEXT NOT NULL DEFAULT 'pending', -- pending | approved | revoked
      ext_version  TEXT,
      note         TEXT,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
      last_seen_at TIMESTAMPTZ
    );
  `);
}

module.exports = { pool, init };
