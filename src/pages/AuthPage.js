// src/pages/AuthPage.js
// Renders the glassmorphic login/register page.
// Calls back onSuccess(user) when auth completes.

import { apiLogin, apiRegister } from '../utils/auth.js'

export class AuthPage {
  constructor(container, onSuccess) {
    this.container = container
    this.onSuccess = onSuccess
    this.mode = 'login' // 'login' | 'register'
    this.render()
  }

  render() {
    this.container.innerHTML = `
      <div class="auth-page">
        <!-- animated background blobs -->
        <div class="auth-bg">
          <div class="blob blob-1"></div>
          <div class="blob blob-2"></div>
          <div class="blob blob-3"></div>
          <div class="blob blob-4"></div>
        </div>

        <!-- grain overlay -->
        <div class="auth-grain"></div>

        <!-- glass panel -->
        <div class="glass-panel">
          <div class="glass-panel-inner">

            <!-- logo -->
            <div class="auth-logo">ambient<span>chill</span></div>
            <p class="auth-tagline">Your personal sound sanctuary</p>

            <!-- tab switcher -->
            <div class="auth-tabs">
              <button class="auth-tab ${this.mode === 'login' ? 'active' : ''}" data-mode="login">Sign In</button>
              <button class="auth-tab ${this.mode === 'register' ? 'active' : ''}" data-mode="register">Create Account</button>
              <div class="tab-indicator"></div>
            </div>

            <!-- form -->
            <form class="auth-form" id="auth-form" novalidate>

              <!-- username (register only) -->
              <div class="field-group ${this.mode === 'register' ? '' : 'hidden'}" id="field-username">
                <label for="input-username">Username</label>
                <div class="input-wrap">
                  <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                  <input type="text" id="input-username" name="username" placeholder="cooluser42" autocomplete="username" />
                </div>
              </div>

              <!-- email -->
              <div class="field-group">
                <label for="input-email">Email</label>
                <div class="input-wrap">
                  <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  <input type="email" id="input-email" name="email" placeholder="you@example.com" autocomplete="email" />
                </div>
              </div>

              <!-- password -->
              <div class="field-group">
                <label for="input-password">Password</label>
                <div class="input-wrap">
                  <svg class="input-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  <input type="password" id="input-password" name="password" placeholder="••••••••" autocomplete="${this.mode === 'login' ? 'current-password' : 'new-password'}" />
                  <button type="button" class="toggle-pw" id="toggle-pw" tabindex="-1">
                    <svg id="eye-show" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    <svg id="eye-hide" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="display:none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                  </button>
                </div>
              </div>

              <!-- error message -->
              <div class="auth-error" id="auth-error" aria-live="polite"></div>

              <!-- submit -->
              <button type="submit" class="auth-submit" id="auth-submit">
                <span id="submit-label">${this.mode === 'login' ? 'Sign In' : 'Create Account'}</span>
                <div class="submit-spinner" id="submit-spinner" style="display:none"></div>
              </button>

            </form>

            <!-- divider -->
            <div class="auth-divider"><span>or continue as</span></div>

            <!-- guest -->
            <button class="guest-btn" id="guest-btn">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              Guest — explore without an account
            </button>

          </div>
        </div>
      </div>
    `

    this._bindEvents()
    this._positionTabIndicator()
  }

  _positionTabIndicator() {
    const activeTab = this.container.querySelector('.auth-tab.active')
    const indicator = this.container.querySelector('.tab-indicator')
    if (!activeTab || !indicator) return
    indicator.style.left  = activeTab.offsetLeft + 'px'
    indicator.style.width = activeTab.offsetWidth + 'px'
  }

  _switchMode(mode) {
    this.mode = mode
    this.render()
  }

  _setLoading(loading) {
    const btn = this.container.querySelector('#auth-submit')
    const label = this.container.querySelector('#submit-label')
    const spinner = this.container.querySelector('#submit-spinner')
    btn.disabled = loading
    label.style.display   = loading ? 'none'  : 'inline'
    spinner.style.display = loading ? 'block' : 'none'
  }

  _showError(msg) {
    const el = this.container.querySelector('#auth-error')
    el.textContent = msg
    el.classList.add('visible')
  }

  _clearError() {
    const el = this.container.querySelector('#auth-error')
    el.textContent = ''
    el.classList.remove('visible')
  }

  _bindEvents() {
    // Tab switching
    this.container.querySelectorAll('.auth-tab').forEach(btn => {
      btn.addEventListener('click', () => this._switchMode(btn.dataset.mode))
    })

    // Password visibility toggle
    const pwInput  = this.container.querySelector('#input-password')
    const toggleBtn = this.container.querySelector('#toggle-pw')
    toggleBtn?.addEventListener('click', () => {
      const isText = pwInput.type === 'text'
      pwInput.type = isText ? 'password' : 'text'
      this.container.querySelector('#eye-show').style.display = isText ? 'block' : 'none'
      this.container.querySelector('#eye-hide').style.display = isText ? 'none'  : 'block'
    })

    // Form submit
    const form = this.container.querySelector('#auth-form')
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      this._clearError()
      this._setLoading(true)

      const email    = this.container.querySelector('#input-email')?.value.trim()
      const password = this.container.querySelector('#input-password')?.value
      const username = this.container.querySelector('#input-username')?.value.trim()

      try {
        let user
        if (this.mode === 'login') {
          user = await apiLogin(email, password)
        } else {
          user = await apiRegister(username, email, password)
        }
        this.onSuccess(user)
      } catch (err) {
        this._showError(err.message)
        this._setLoading(false)
      }
    })

    // Guest button
    this.container.querySelector('#guest-btn').addEventListener('click', () => {
      this.onSuccess(null) // null = guest
    })

    // Input focus effects
    this.container.querySelectorAll('input').forEach(input => {
      input.addEventListener('focus', () => input.closest('.input-wrap')?.classList.add('focused'))
      input.addEventListener('blur',  () => input.closest('.input-wrap')?.classList.remove('focused'))
    })
  }
}
