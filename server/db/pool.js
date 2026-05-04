// server/db/pool.js
// Single pg Pool instance shared across the whole server.
require('dotenv').config()
const { Pool } = require('pg')

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // In production with SSL (e.g. Render, Railway, Supabase):
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false
})

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL error:', err.message)
})

module.exports = pool
