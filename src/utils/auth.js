// src/utils/auth.js
// Lightweight auth state manager.
// Stores JWT in localStorage (also sent as httpOnly cookie by the server).

const AUTH_KEY  = 'ac_token'
const USER_KEY  = 'ac_user'
const API_BASE  = '' // same origin via Vite proxy

// ── Storage helpers ──────────────────────────────────────────────────────────
export function saveSession(token, user) {
  localStorage.setItem(AUTH_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem(AUTH_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getToken() {
  return localStorage.getItem(AUTH_KEY)
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch { return null }
}

export function isLoggedIn() {
  const token = getToken()
  if (!token) return false
  // Check expiry from JWT payload (no lib needed for this)
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.exp * 1000 > Date.now()
  } catch { return false }
}

// ── API calls ─────────────────────────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  }
  const res = await fetch(API_BASE + url, { ...options, headers, credentials: 'include' })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || data.errors?.[0]?.msg || 'Request failed')
  return data
}

export async function apiRegister(username, email, password) {
  const data = await apiFetch('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password })
  })
  saveSession(data.token, data.user)
  return data.user
}

export async function apiLogin(email, password) {
  const data = await apiFetch('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  })
  saveSession(data.token, data.user)
  return data.user
}

export async function apiLogout() {
  try { await apiFetch('/api/auth/logout', { method: 'POST' }) } catch (_) {}
  clearSession()
}

export async function apiFavoriteToggle(sceneId) {
  return apiFetch(`/api/user/favorites/${sceneId}`, { method: 'POST' })
}

export async function apiFavorites() {
  return apiFetch('/api/user/favorites')
}

export async function apiLogPlay(sceneId) {
  try { await apiFetch(`/api/user/history/${sceneId}`, { method: 'POST' }) } catch (_) {}
}
