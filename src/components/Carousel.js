// ─── 3D CAROUSEL ─────────────────────────────────────────────────────────────
// Renders a rotating 3D carousel of scene cards.
// Each card is positioned using CSS 3D transforms (rotateY + translateZ).

export class Carousel {
  constructor(container, scenes, onSelect) {
    this.container = container
    this.scenes = scenes
    this.onSelect = onSelect // callback(scene)
    this.current = 0
    this.isAnimating = false
    this.autoRotateInterval = null

    this.render()
    this.bindEvents()
    this.startAutoRotate()
  }

  // ── Compute 3D angle for each card ──────────────────────────────────────
  getAngleForIndex(i) {
    const total = this.scenes.length
    const step = 360 / total
    return step * i
  }

  // ── Calculate translateZ so cards form a proper circle ───────────────────
  getRadius() {
    const cardW = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--card-w')) || 320
    const total = this.scenes.length
    const angle = (2 * Math.PI) / total
    return Math.round((cardW + 40) / (2 * Math.tan(angle / 2)))
  }

  // ── Render all cards ─────────────────────────────────────────────────────
  render() {
    this.container.innerHTML = ''

    this.track = document.createElement('div')
    this.track.className = 'carousel-track'
    this.container.appendChild(this.track)

    this.cards = this.scenes.map((scene, i) => {
      const card = document.createElement('div')
      card.className = 'scene-card'
      card.dataset.index = i
      card.dataset.id = scene.id
      card.innerHTML = `
        <img src="${scene.imagePath}" alt="${scene.name}" loading="${i < 3 ? 'eager' : 'lazy'}" />
        <div class="card-playing-badge">
          <div class="badge-bars">
            <span></span><span></span><span></span><span></span>
          </div>
          Now Playing
        </div>
        <div class="card-info">
          <div class="card-name">${scene.name}</div>
          <div class="card-desc">${scene.description}</div>
        </div>
      `

      // Click: select this scene
      card.addEventListener('click', () => {
        if (this.current !== i) {
          this.goTo(i)
        } else {
          this.onSelect(scene, i)
        }
      })

      this.track.appendChild(card)
      return card
    })

    this.updatePositions()
  }

  // ── Position every card in 3D space ─────────────────────────────────────
  updatePositions() {
    const radius = this.getRadius()
    const total = this.scenes.length
    const step = 360 / total
    const rotationOffset = -this.current * step

    // Rotate the whole track
    this.track.style.transform = `rotateY(${rotationOffset}deg)`

    this.cards.forEach((card, i) => {
      const angle = step * i
      card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`

      // Calc how "front-facing" this card is (0 = center front)
      let diff = ((i - this.current) % total + total) % total
      if (diff > total / 2) diff = total - diff

      // Active card
      const isActive = i === this.current
      card.classList.toggle('is-active', isActive)

      // Dim side/back cards
      const opacity = isActive ? 1 : Math.max(0.35, 1 - diff * 0.18)
      card.style.opacity = opacity
      card.style.zIndex = isActive ? 10 : total - diff
    })
  }

  // ── Rotate to specific index ─────────────────────────────────────────────
  goTo(index, skipCallback = false) {
    if (this.isAnimating) return
    this.isAnimating = true

    this.current = ((index % this.scenes.length) + this.scenes.length) % this.scenes.length
    this.updatePositions()
    this.updateDots()

    setTimeout(() => {
      this.isAnimating = false
      if (!skipCallback) this.onSelect(this.scenes[this.current], this.current)
    }, 900) // matches CSS transition duration
  }

  next() { this.goTo(this.current + 1) }
  prev() { this.goTo(this.current - 1) }

  // ── Auto-rotate when idle ────────────────────────────────────────────────
  startAutoRotate(ms = 8000) {
    this.stopAutoRotate()
    this.autoRotateInterval = setInterval(() => {
      this.goTo(this.current + 1, true) // rotate without triggering audio
    }, ms)
  }

  stopAutoRotate() {
    if (this.autoRotateInterval) clearInterval(this.autoRotateInterval)
  }

  // ── Mark a card as playing ───────────────────────────────────────────────
  setPlaying(sceneId) {
    this.cards.forEach(card => {
      card.classList.toggle('is-playing', card.dataset.id === sceneId)
    })
  }

  // ── Dots ─────────────────────────────────────────────────────────────────
  attachDots(dotsContainer) {
    this.dotsContainer = dotsContainer
    this.scenes.forEach((_, i) => {
      const dot = document.createElement('div')
      dot.className = `dot${i === 0 ? ' active' : ''}`
      dot.addEventListener('click', () => this.goTo(i))
      dotsContainer.appendChild(dot)
    })
  }

  updateDots() {
    if (!this.dotsContainer) return
    this.dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === this.current)
    })
  }

  // ── Drag / swipe support ─────────────────────────────────────────────────
  bindEvents() {
    let startX = 0, isDragging = false

    const onStart = (e) => {
      startX = e.touches ? e.touches[0].clientX : e.clientX
      isDragging = true
      this.stopAutoRotate()
    }

    const onEnd = (e) => {
      if (!isDragging) return
      isDragging = false
      const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX
      const diff = startX - endX
      if (Math.abs(diff) > 50) {
        diff > 0 ? this.next() : this.prev()
      }
      this.startAutoRotate()
    }

    this.track.addEventListener('mousedown', onStart)
    this.track.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('mouseup', onEnd)
    window.addEventListener('touchend', onEnd, { passive: true })

    // Keyboard
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') this.next()
      if (e.key === 'ArrowLeft')  this.prev()
    })
  }

  // ── Resize: recalculate radius ───────────────────────────────────────────
  onResize() {
    this.updatePositions()
  }
}
