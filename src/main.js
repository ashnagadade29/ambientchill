// src/main.js — App bootstrap with auth gate
import { Carousel }   from './components/Carousel.js'
import { PlayerBar }  from './components/PlayerBar.js'
import { UserMenu }   from './components/UserMenu.js'
import { AuthPage }   from './pages/AuthPage.js'
import { audioManager } from './utils/audioManager.js'
import { isLoggedIn, getUser, apiLogPlay } from './utils/auth.js'

const app = document.getElementById('app')

// ── Helpers ────────────────────────────────────────────────────────────────
function setAccentColor(color) {
  document.documentElement.style.setProperty('--accent', color)
  const r = parseInt(color.slice(1,3),16)
  const g = parseInt(color.slice(3,5),16)
  const b = parseInt(color.slice(5,7),16)
  document.documentElement.style.setProperty('--accent-glow', `rgba(${r},${g},${b},0.18)`)
}

const heroPhrases = {
  'rainy-cafe':'your comfort zone','midnight-forest':'the wilderness',
  'ocean-waves':'the open sea','tokyo-street':'neon-lit nights',
  'mountain-cabin':'a warm retreat','space-drift':'the cosmos',
  'library':'quiet focus','thunderstorm':'the storm',
  'beach-sunset':'golden hour','lofi-room':'flow state'
}

// ── Shell ──────────────────────────────────────────────────────────────────
function renderShell() {
  app.innerHTML = `
    <div id="ambient-bg"></div>
    <header>
      <div class="logo">ambient<span>chill</span></div>
      <div class="header-right">
        <div class="tag-filter" id="tag-filter"></div>
        <div id="user-menu-mount"></div>
      </div>
    </header>
    <main>
      <section class="hero" style="padding-top: 120px; padding-bottom: 40px;">
        <h1 style="position: relative; z-index: 10;">
          Find your <em id="hero-accent">flow state</em>
        </h1>
        <p>Curated ambient soundscapes to help you focus, sleep, and drift away.</p>
      </section>
      <section class="carousel-section" style="margin-top: 40px;">
        <div class="carousel-stage" id="carousel-stage"></div>
        <div class="scene-counter" id="scene-counter"></div>
        <nav class="carousel-nav">
          <button class="nav-btn" id="nav-prev" aria-label="Previous">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div class="carousel-dots" id="carousel-dots"></div>
          <button class="nav-btn" id="nav-next" aria-label="Next">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </nav>
      </section>
    </main>
    <div id="player-bar"></div>
  `
}

// ── Show auth page overlay ─────────────────────────────────────────────────
function showAuthOverlay(onDone) {
  const overlay = document.createElement('div')
  overlay.id = 'auth-overlay'
  document.body.appendChild(overlay)

  const authPage = new AuthPage(overlay, (user) => {
    overlay.classList.add('exit') // animate out
    setTimeout(() => { overlay.remove(); onDone(user) }, 500)
  })
}

// ── Main app ───────────────────────────────────────────────────────────────
async function bootApp(user) {
  renderShell()

  // Mount user menu
  const userMenuMount = document.getElementById('user-menu-mount')
  const userMenu = new UserMenu(
    userMenuMount,
    () => showAuthOverlay((u) => { userMenu.refresh() }),
    () => { userMenu.render() }
  )

  let scenes
  try {
    const res = await fetch('/api/scenes')
    const data = await res.json()
    scenes = data.scenes
  } catch (err) {
    document.getElementById('carousel-stage').innerHTML =
      '<p style="color:rgba(255,255,255,0.4);text-align:center;padding:40px;">Cannot connect to server.<br>Make sure <code>npm run dev</code> is running.</p>'
    return
  }

  const playerBarEl = document.getElementById('player-bar')
  const player = new PlayerBar(playerBarEl)

  function selectScene(scene) {
    setAccentColor(scene.color)
    const el = document.getElementById('hero-accent')
    if (el) el.textContent = heroPhrases[scene.id] || 'flow state'

    const idx = scenes.findIndex(s => s.id === scene.id)
    const counter = document.getElementById('scene-counter')
    if (counter) counter.textContent = `${idx + 1} / ${scenes.length}  —  ${scene.name.toUpperCase()}`

    audioManager.play(scene.id, scene.audioPath)
    carousel.setPlaying(scene.id)
    player.show(scene)

    if (isLoggedIn()) apiLogPlay(scene.id)
  }

  const stage = document.getElementById('carousel-stage')
  const carousel = new Carousel(stage, scenes, (scene) => selectScene(scene))
  carousel.attachDots(document.getElementById('carousel-dots'))

  document.getElementById('nav-prev').addEventListener('click', () => { carousel.stopAutoRotate(); carousel.prev(); carousel.startAutoRotate() })
  document.getElementById('nav-next').addEventListener('click', () => { carousel.stopAutoRotate(); carousel.next(); carousel.startAutoRotate() })

  player.onPrev(() => { carousel.stopAutoRotate(); carousel.prev(); carousel.startAutoRotate() })
  player.onNext(() => { carousel.stopAutoRotate(); carousel.next(); carousel.startAutoRotate() })

  // Tag filter
  /*const allTags = [...new Set(scenes.flatMap(s => s.tags))]
  const tagFilter = document.getElementById('tag-filter')
  const allBtn = document.createElement('button')
  allBtn.className = 'tag-btn active'
  allBtn.textContent = 'All'
  allBtn.addEventListener('click', () => {
    tagFilter.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'))
    allBtn.classList.add('active')
    carousel.scenes = scenes; carousel.current = 0; carousel.render()
    document.getElementById('carousel-dots').innerHTML = ''
    carousel.attachDots(document.getElementById('carousel-dots'))
  })
  tagFilter.appendChild(allBtn)

  allTags.forEach(tag => {
    const btn = document.createElement('button')
    btn.className = 'tag-btn'; btn.textContent = tag
    btn.addEventListener('click', () => {
      tagFilter.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      carousel.scenes = scenes.filter(s => s.tags.includes(tag))
      carousel.current = 0
      document.getElementById('carousel-dots').innerHTML = ''
      carousel.render()
      carousel.attachDots(document.getElementById('carousel-dots'))
    })
    tagFilter.appendChild(btn)
  }) */

const MAX_VISIBLE = 8
let showAll = false

function renderTags() {
  tagFilter.innerHTML = ''

  // "All" button
  const allBtn = document.createElement('button')
  allBtn.className = 'tag-btn active'
  allBtn.textContent = 'All'
  allBtn.onclick = () => {
    document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'))
    allBtn.classList.add('active')
    carousel.scenes = scenes
    carousel.current = 0
    carousel.render()
  }
  tagFilter.appendChild(allBtn)

  const visibleTags = showAll ? allTags : allTags.slice(0, MAX_VISIBLE)

  visibleTags.forEach(tag => {
    const btn = document.createElement('button')
    btn.className = 'tag-btn'
    btn.textContent = tag

    btn.onclick = () => {
      document.querySelectorAll('.tag-btn').forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      carousel.scenes = scenes.filter(s => s.tags.includes(tag))
      carousel.current = 0
      carousel.render()
    }

    tagFilter.appendChild(btn)
  })

  // + More button
  if (!showAll && allTags.length > MAX_VISIBLE) {
    const moreBtn = document.createElement('button')
    moreBtn.className = 'tag-btn'
    moreBtn.textContent = '+ More'
    moreBtn.onclick = () => {
      showAll = true
      renderTags()
    }
    tagFilter.appendChild(moreBtn)
  }
}

renderTags()

  window.addEventListener('resize', () => carousel.onResize())
  setAccentColor(scenes[0]?.color || '#7eb8d4')
  const counter = document.getElementById('scene-counter')
  if (counter) counter.textContent = `1 / ${scenes.length}  —  ${scenes[0]?.name.toUpperCase()}`
}

// ── Entry point ────────────────────────────────────────────────────────────
// Render background shell immediately so the page isn't blank
app.innerHTML = '<div id="ambient-bg"></div>'

if (isLoggedIn() || sessionStorage.getItem('ac_guest')) {
  // Already authed or was a guest this session
  bootApp(getUser())
} else {
  // Show auth page first, boot app after
  const wrapper = document.createElement('div')
  wrapper.id = 'auth-overlay'
  app.appendChild(wrapper)

  new AuthPage(wrapper, (user) => {
    if (!user) sessionStorage.setItem('ac_guest', '1')
    wrapper.classList.add('exit')
    setTimeout(() => { wrapper.remove(); bootApp(user) }, 500)
  })
}
