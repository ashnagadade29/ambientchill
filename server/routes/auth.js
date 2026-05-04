// server/routes/auth.js
// POST /api/auth/register
// POST /api/auth/login
// POST /api/auth/logout
// GET  /api/auth/me

const express = require('express')
const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const rateLimit = require('express-rate-limit')
const pool    = require('../db/pool')
const { authMiddleware } = require('../middleware/auth')

const router = express.Router()

// Strict rate limit for auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: { error: 'Too many attempts. Please wait 15 minutes.' }
})

// ── Helpers ───────────────────────────────────────────────────────────────────
function signToken(user) {
  return jwt.sign(
    { sub: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRY || '7d' }
  )
}

function setTokenCookie(res, token) {
  res.cookie('token', token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   7 * 24 * 60 * 60 * 1000 // 7 days ms
  })
}

// ── REGISTER ─────────────────────────────────────────────────────────────────
router.post('/register', authLimiter, [
  body('username')
    .trim()
    .isLength({ min: 3, max: 40 })
    .withMessage('Username must be 3–40 characters')
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage('Username can only contain letters, numbers, underscores'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Valid email required'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() })
  }

  const { username, email, password } = req.body

  try {
    // Check for duplicates
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username]
    )
    if (existing.rows.length > 0) {
      const taken = existing.rows[0]
      return res.status(409).json({
        error: 'Email or username already in use'
      })
    }

    // Hash password
    const hash = await bcrypt.hash(password, 12)

    // Pick a random avatar accent color
    const colors = ['#7eb8d4','#5caa7f','#e05a78','#d4956a','#9b72cf','#c4a35a']
    const avatarColor = colors[Math.floor(Math.random() * colors.length)]

    // Insert user
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, avatar_color)
       VALUES ($1, $2, $3, $4) RETURNING id, username, email, avatar_color, created_at`,
      [username, email, hash, avatarColor]
    )
    const user = result.rows[0]

    const token = signToken(user)
    setTokenCookie(res, token)

    res.status(201).json({
      message: 'Account created',
      token,
      user: { id: user.id, username: user.username, email: user.email, avatarColor: user.avatar_color }
    })

  } catch (err) {
    console.error('Register error:', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// ── LOGIN ─────────────────────────────────────────────────────────────────────
router.post('/login', authLimiter, [
  body('email').trim().isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({ error: 'Invalid email or password' })
  }

  const { email, password } = req.body

  try {
    const result = await pool.query(
      'SELECT id, username, email, password_hash, avatar_color FROM users WHERE email = $1',
      [email]
    )
    const user = result.rows[0]

    if (!user) {
      // Prevent timing attacks
      await bcrypt.compare(password, '$2a$12$invalidhashpaddingtowastetime000000000000')
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const valid = await bcrypt.compare(password, user.password_hash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = signToken(user)
    setTokenCookie(res, token)

    res.json({
      message: 'Logged in',
      token,
      user: { id: user.id, username: user.username, email: user.email, avatarColor: user.avatar_color }
    })

  } catch (err) {
    console.error('Login error:', err.message)
    res.status(500).json({ error: 'Server error' })
  }
})

// ── LOGOUT ────────────────────────────────────────────────────────────────────
router.post('/logout', (req, res) => {
  res.clearCookie('token')
  res.json({ message: 'Logged out' })
})

// ── ME (current user) ─────────────────────────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, username, email, avatar_color, created_at FROM users WHERE id = $1',
      [req.user.id]
    )
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' })
    const u = result.rows[0]
    res.json({ id: u.id, username: u.username, email: u.email, avatarColor: u.avatar_color, createdAt: u.created_at })
  } catch (err) {
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
