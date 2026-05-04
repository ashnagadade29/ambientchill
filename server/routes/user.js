// server/routes/user.js
// GET  /api/user/favorites         – list user's favorited scenes
// POST /api/user/favorites/:sceneId – toggle favorite
// GET  /api/user/history           – recent play history

const express = require('express')
const pool    = require('../db/pool')
const { authMiddleware } = require('../middleware/auth')

const router = express.Router()
router.use(authMiddleware) // all routes here require login

// ── GET favorites ─────────────────────────────────────────────────────────────
router.get('/favorites', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT scene_id, created_at FROM favorites WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    )
    res.json({ favorites: result.rows.map(r => r.scene_id) })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// ── TOGGLE favorite ───────────────────────────────────────────────────────────
router.post('/favorites/:sceneId', async (req, res) => {
  const { sceneId } = req.params
  try {
    // Check if already favorited
    const check = await pool.query(
      'SELECT id FROM favorites WHERE user_id = $1 AND scene_id = $2',
      [req.user.id, sceneId]
    )

    if (check.rows.length > 0) {
      // Remove
      await pool.query('DELETE FROM favorites WHERE user_id = $1 AND scene_id = $2', [req.user.id, sceneId])
      res.json({ favorited: false })
    } else {
      // Add
      await pool.query('INSERT INTO favorites (user_id, scene_id) VALUES ($1, $2)', [req.user.id, sceneId])
      res.json({ favorited: true })
    }
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// ── LOG play ──────────────────────────────────────────────────────────────────
router.post('/history/:sceneId', async (req, res) => {
  try {
    await pool.query(
      'INSERT INTO play_history (user_id, scene_id) VALUES ($1, $2)',
      [req.user.id, req.params.sceneId]
    )
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

// ── GET history ───────────────────────────────────────────────────────────────
router.get('/history', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT scene_id, MAX(played_at) as last_played, COUNT(*) as plays
       FROM play_history WHERE user_id = $1
       GROUP BY scene_id ORDER BY last_played DESC LIMIT 20`,
      [req.user.id]
    )
    res.json({ history: result.rows })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
