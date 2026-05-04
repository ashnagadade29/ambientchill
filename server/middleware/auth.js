// server/middleware/auth.js
// Verifies JWT on protected routes.
// Attaches req.user = { id, username, email } if valid.

const jwt = require('jsonwebtoken')

function authMiddleware(req, res, next) {
  // Accept token from Authorization header OR cookie
  let token = null

  const authHeader = req.headers['authorization']
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7)
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.sub, username: payload.username, email: payload.email }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' })
    }
    return res.status(401).json({ error: 'Invalid token' })
  }
}

// Optional: attach user if token present, don't fail if absent
function optionalAuth(req, res, next) {
  let token = null
  const authHeader = req.headers['authorization']
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7)
  } else if (req.cookies && req.cookies.token) {
    token = req.cookies.token
  }

  if (!token) return next()

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.sub, username: payload.username, email: payload.email }
  } catch (_) { /* ignore */ }

  next()
}

module.exports = { authMiddleware, optionalAuth }
