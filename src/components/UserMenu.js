// src/components/UserMenu.js
// Shows either "Sign In" button (guest) or avatar + username + logout (logged in)

import { getUser, apiLogout } from '../utils/auth.js'

export class UserMenu {
  constructor(container, onLoginClick, onLogout) {
    this.container = container
    this.onLoginClick = onLoginClick
    this.onLogout = onLogout
    this.open = false
    this.render()
  }

  render() {
    const user = getUser()

    if (!user) {
      this.container.innerHTML = `
        <button class="signin-btn" id="signin-header-btn">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>
          Sign In
        </button>
      `
      this.container.querySelector('#signin-header-btn').addEventListener('click', () => {
        this.onLoginClick()
      })
      return
    }

    // Logged in
    const initials = user.username.slice(0,2).toUpperCase()
    this.container.innerHTML = `
      <div class="user-menu-wrap">
        <button class="user-avatar-btn" id="user-avatar-btn">
          <div class="user-avatar" style="background:${user.avatarColor || 'var(--accent)'}">
            ${initials}
          </div>
          <span class="user-name">${user.username}</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <div class="user-dropdown" id="user-dropdown">
          <div class="dropdown-header">
            <div class="dropdown-avatar" style="background:${user.avatarColor || 'var(--accent)'}">${initials}</div>
            <div>
              <div class="dropdown-name">${user.username}</div>
              <div class="dropdown-email">${user.email}</div>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item" id="logout-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            Sign out
          </button>
        </div>
      </div>
    `

    const avatarBtn = this.container.querySelector('#user-avatar-btn')
    const dropdown  = this.container.querySelector('#user-dropdown')

    avatarBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      this.open = !this.open
      dropdown.classList.toggle('open', this.open)
    })

    document.addEventListener('click', () => {
      this.open = false
      dropdown.classList.remove('open')
    })

    this.container.querySelector('#logout-btn').addEventListener('click', async () => {
      await apiLogout()
      this.onLogout()
    })
  }

  refresh() { this.render() }
}
