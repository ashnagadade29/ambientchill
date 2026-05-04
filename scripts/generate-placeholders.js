#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
// generate-placeholders.js
//
// Generates colored placeholder images for all scenes so the app
// looks good before you add real images.
//
// Usage:  node generate-placeholders.js
// Requires: npm install canvas  (or use the SVG fallback below)
// ─────────────────────────────────────────────────────────────────────────────

const fs = require('fs')
const path = require('path')

const scenes = [
  { id: 'rainy-cafe',      color: '#2a3f4f', text: 'Rainy Café' },
  { id: 'midnight-forest', color: '#1a2f25', text: 'Midnight Forest' },
  { id: 'ocean-waves',     color: '#1a3045', text: 'Ocean Waves' },
  { id: 'tokyo-street',    color: '#3a1525', text: 'Tokyo Night' },
  { id: 'mountain-cabin',  color: '#3a2515', text: 'Mountain Cabin' },
  { id: 'space-drift',     color: '#1a1535', text: 'Space Drift' },
  { id: 'library',         color: '#2f2515', text: 'Old Library' },
  { id: 'thunderstorm',    color: '#1a2035', text: 'Thunderstorm' },
  { id: 'beach-sunset',    color: '#3a2010', text: 'Beach Sunset' },
  { id: 'lofi-room',       color: '#251530', text: 'Lo-Fi Room' }
]

const outDir = path.join(__dirname, '../public/images/scenes')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

// Generate SVG placeholder images (no extra deps needed)
scenes.forEach(({ id, color, text }) => {
  const svgPath = path.join(outDir, `${id}.svg`)

  // Only create if no real image exists
  const jpgExists = fs.existsSync(path.join(outDir, `${id}.jpg`))
  const pngExists = fs.existsSync(path.join(outDir, `${id}.png`))
  const webpExists = fs.existsSync(path.join(outDir, `${id}.webp`))

  if (jpgExists || pngExists || webpExists) {
    console.log(`  ✓ ${id} — real image found, skipping placeholder`)
    return
  }

  const svg = `<svg width="720" height="960" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${color}" stop-opacity="1"/>
      <stop offset="100%" stop-color="#050507" stop-opacity="1"/>
    </linearGradient>
  </defs>
  <rect width="720" height="960" fill="url(#g)"/>
  <text
    x="360" y="500"
    font-family="Georgia, serif"
    font-size="48"
    fill="rgba(255,255,255,0.35)"
    text-anchor="middle"
    dominant-baseline="middle"
  >${text}</text>
  <text
    x="360" y="560"
    font-family="sans-serif"
    font-size="18"
    fill="rgba(255,255,255,0.18)"
    text-anchor="middle"
    dominant-baseline="middle"
  >Replace with: public/images/scenes/${id}.jpg</text>
</svg>`

  fs.writeFileSync(svgPath, svg)
  console.log(`  → Created placeholder: public/images/scenes/${id}.svg`)
})

console.log('\n✅ Placeholders ready. Replace .svg files with real .jpg/.png/.webp images.\n')
