// server/db/init.js
// Run once:  node server/db/init.js
// Creates all required tables in your PostgreSQL database.

require('dotenv').config()
const pool = require('./pool')

const schema = `
-- ─── USERS ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(40)  UNIQUE NOT NULL,
  email         VARCHAR(254) UNIQUE NOT NULL,
  password_hash TEXT         NOT NULL,
  avatar_color  VARCHAR(7)   DEFAULT '#7eb8d4',
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

-- ─── SESSIONS (JWT-based, stored for revocation support) ─────────────────────
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT    NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── USER FAVORITES ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS favorites (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  scene_id   VARCHAR(80) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scene_id)
);

-- ─── USER PLAY HISTORY ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS play_history (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  scene_id   VARCHAR(80) NOT NULL,
  played_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ─── INDEXES ─────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_favorites_user    ON favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_history_user      ON play_history(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_user      ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_expires   ON refresh_tokens(expires_at);

-- ─── AUTO-UPDATE updated_at ────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_updated_at ON users;
CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
`

async function init() {
  const client = await pool.connect()
  try {
    console.log('🔧 Initialising database schema...')
    await client.query(schema)
    console.log('✅ Database ready — all tables created.')
  } catch (err) {
    console.error('❌ Database init failed:', err.message)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

init()
