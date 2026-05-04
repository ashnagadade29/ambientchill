// ─── AUDIO MANAGER ───────────────────────────────────────────────────────────
// Wraps Howler.js for scene audio management
// Supports: play, pause, stop, crossfade, volume

import { Howl, Howler } from 'howler'

class AudioManager {
  constructor() {
    this.current = null
    this.currentId = null
    this.volume = 0.8
    this.fadeMs = 1800 // crossfade duration ms
  }

  /**
   * Play a scene's audio. Crossfades from any currently playing audio.
   * @param {string} sceneId   - scene id slug
   * @param {string} audioPath - path to audio file e.g. /public/audio/scenes/rainy-cafe.mp3
   */
  play(sceneId, audioPath) {
    // Same scene already playing → do nothing
    if (this.currentId === sceneId && this.current && this.current.playing()) return

    const incoming = new Howl({
      src: [audioPath],
      loop: true,
      volume: 0,
      html5: true // streaming for large files
    })

    // Fade out current
    if (this.current) {
      const outgoing = this.current
      outgoing.fade(outgoing.volume(), 0, this.fadeMs)
      setTimeout(() => {
        outgoing.unload()
      }, this.fadeMs + 100)
    }

    // Fade in new
    incoming.play()
    incoming.fade(0, this.volume, this.fadeMs)

    this.current = incoming
    this.currentId = sceneId
  }

  pause() {
    if (this.current && this.current.playing()) {
      this.current.fade(this.volume, 0, 400)
      setTimeout(() => this.current?.pause(), 420)
    }
  }

  resume() {
    if (this.current && !this.current.playing()) {
      this.current.play()
      this.current.fade(0, this.volume, 400)
    }
  }

  stop() {
    if (this.current) {
      this.current.fade(this.volume, 0, 600)
      setTimeout(() => {
        this.current?.unload()
        this.current = null
        this.currentId = null
      }, 700)
    }
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, vol))
    if (this.current) {
      this.current.volume(this.volume)
    }
  }

  getVolume() { return this.volume }

  isPlaying() {
    return this.current ? this.current.playing() : false
  }

  getCurrentId() { return this.currentId }
}

// Export singleton
export const audioManager = new AudioManager()
