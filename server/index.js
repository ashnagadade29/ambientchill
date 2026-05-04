// server/index.js
require('dotenv').config()

const express      = require('express')
const cors         = require('cors')
const helmet       = require('helmet')
const cookieParser = require('cookie-parser')
const rateLimit    = require('express-rate-limit')
const path         = require('path')

const authRoutes  = require('./routes/auth')
const userRoutes  = require('./routes/user')

const app  = express()
const PORT = process.env.PORT || 3001

app.use(helmet({ contentSecurityPolicy: false }))
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.CORS_ORIGIN || false
    : ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}))
app.use(express.json())
app.use(cookieParser())
app.use('/public', express.static(path.join(__dirname, '../public')))

app.use('/api', rateLimit({ windowMs: 60000, max: 120, standardHeaders: true, legacyHeaders: false }))
app.use('/api/auth', authRoutes)
app.use('/api/user', userRoutes)

const scenes = [
  { id: 'rainy-cafe',      name: 'Rainy Café',        tags: ['rain','cozy','indoor'],   color: '#7eb8d4', description: 'Warm espresso and gentle rain against the window' },
  { id: 'midnight-forest', name: 'Midnight Forest',   tags: ['nature','night','dark'],  color: '#5caa7f', description: 'Crickets, owls and the hush of ancient trees' },
  { id: 'ocean-waves',     name: 'Ocean Waves',       tags: ['water','nature','calm'],  color: '#3a8fbf', description: 'Endless tides rolling' },
  { id: 'tokyo-street',    name: 'Tokyo Night',       tags: ['city','night','urban'],   color: '#e05a78', description: 'Neon reflections on wet asphalt at 2am' },
  { id: 'mountain-cabin',  name: 'Mountain Cabin',    tags: ['cozy','nature','winter'], color: '#d4956a', description: 'Gentle solitude within the woods' },
  { id: 'space-drift',     name: 'Space Drift',       tags: ['ambient','space','calm'], color: '#9b72cf', description: 'Floating weightless among silent stars' },
  { id: 'library',         name: 'Old Library',       tags: ['indoor','quiet','cozy'],  color: '#c4a35a', description: 'Pages turning and distant clock ticking' },
  { id: 'thunderstorm',    name: 'Thunderstorm',      tags: ['rain','dramatic','nature'],color: '#6a7fbf', description: 'Rolling thunder and heavy rain on rooftops' },
  { id: 'beach-sunset',    name: 'Beach Sunset',      tags: ['water','warm','nature'],  color: '#e07a4a', description: 'Seagulls and lapping waves at golden hour' },
  { id: 'lofi-room',       name: 'Lo-Fi Room',        tags: ['indoor','cozy','music'],  color: '#b07cba', description: 'Vinyl crackle and late-night study vibes' }
]

app.get('/api/scenes', (req, res) => {
  res.json({ scenes: scenes.map(s => ({
    ...s,
    imagePath: `/public/images/scenes/${s.id}.jpg`,
    audioPath: `/public/audio/scenes/${s.id}.mp3`
  }))})
})

app.get('/api/scenes/:id', (req, res) => {
  const s = scenes.find(s => s.id === req.params.id)
  if (!s) return res.status(404).json({ error: 'Not found' })
  res.json({ ...s, imagePath: `/public/images/scenes/${s.id}.jpg`, audioPath: `/public/audio/scenes/${s.id}.mp3` })
})

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../dist')))
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, '../dist/index.html')))
}

app.listen(PORT, () => {
  console.log(`\n🎵  AmbientChill → http://localhost:${PORT}`)
  console.log(`📦  DB:  ${process.env.DATABASE_URL ? '✓ set' : '✗ DATABASE_URL missing — run npm run db:init after setting it'}`)
  console.log(`🔑  JWT: ${process.env.JWT_SECRET   ? '✓ set' : '✗ JWT_SECRET missing'}\n`)
})
