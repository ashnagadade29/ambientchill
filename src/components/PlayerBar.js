// ─── PLAYER BAR ──────────────────────────────────────────────────────────────
// Fixed bottom bar with play/pause, volume, and scene info.

import { audioManager } from '../utils/audioManager.js'

export class PlayerBar {
  constructor(el) {
    this.el = el
    this.currentScene = null
    this.paused = false

    this.el.innerHTML = `
      <div class="player-scene-info">
        <img class="player-thumb" src="" alt="" />
        <div>
          <div class="player-scene-name">—</div>
          <div class="player-scene-desc">Select a scene to begin</div>
        </div>
      </div>

      <div class="player-controls">
        <button class="ctrl-btn" id="btn-prev" title="Previous scene">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <polygon points="19 20 9 12 19 4 19 20"></polygon>
            <line x1="5" y1="19" x2="5" y2="5"></line>
          </svg>
        </button>
        <button class="ctrl-btn play-pause" id="btn-play" title="Play / Pause">
          <svg id="icon-play" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"></polygon>
          </svg>
          <svg id="icon-pause" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" style="display:none">
            <rect x="6" y="4" width="4" height="16"></rect>
            <rect x="14" y="4" width="4" height="16"></rect>
          </svg>
        </button>
        <button class="ctrl-btn" id="btn-next" title="Next scene">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <polygon points="5 4 15 12 5 20 5 4"></polygon>
            <line x1="19" y1="5" x2="19" y2="19"></line>
          </svg>
        </button>
      </div>

      <div class="volume-control">
        <span class="volume-icon" id="vol-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
          </svg>
        </span>
        <input type="range" id="volume-slider" min="0" max="100" value="80" />
      </div>
    `

    this._bindEvents()
  }

  // ── External API ──────────────────────────────────────────────────────────

  show(scene) {
    this.currentScene = scene
    this.el.classList.add('visible')

    this.el.querySelector('.player-thumb').src = scene.imagePath
    this.el.querySelector('.player-thumb').alt = scene.name
    this.el.querySelector('.player-scene-name').textContent = scene.name
    this.el.querySelector('.player-scene-desc').textContent = scene.description

    this.paused = false
    this._setPlayState(true)
  }

  onPrev(cb) { this._onPrev = cb }
  onNext(cb) { this._onNext = cb }

  // ── Internal ──────────────────────────────────────────────────────────────

  _setPlayState(playing) {
    this.el.querySelector('#icon-play').style.display  = playing ? 'none'  : 'block'
    this.el.querySelector('#icon-pause').style.display = playing ? 'block' : 'none'
  }

  _bindEvents() {
    // Play / Pause
    this.el.querySelector('#btn-play').addEventListener('click', () => {
      if (audioManager.isPlaying()) {
        audioManager.pause()
        this.paused = true
        this._setPlayState(false)
      } else {
        audioManager.resume()
        this.paused = false
        this._setPlayState(true)
      }
    })

    // Prev / Next
    this.el.querySelector('#btn-prev').addEventListener('click', () => {
      if (this._onPrev) this._onPrev()
    })
    this.el.querySelector('#btn-next').addEventListener('click', () => {
      if (this._onNext) this._onNext()
    })

    // Volume
    const slider = this.el.querySelector('#volume-slider')
    slider.addEventListener('input', (e) => {
      const vol = e.target.value / 100
      audioManager.setVolume(vol)
    })

    // Mute toggle
    this.el.querySelector('#vol-icon').addEventListener('click', () => {
      const vol = audioManager.getVolume()
      audioManager.setVolume(vol > 0 ? 0 : 0.8)
      slider.value = vol > 0 ? 0 : 80
    })
  }
}
