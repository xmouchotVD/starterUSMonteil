/**
 * API Client — USMonteil Starter
 * Interface : getAll / getById / create / update / delete
 * Appelle le backend REST Express/Prisma via fetch sur /api/*
 * Auth : Bearer JWT stocké dans localStorage['hg_token']
 *
 * Flux : composant → apiDb.<method>(table, ...) → request() → backend → Prisma → PostgreSQL
 */

const API_BASE = '/api'

// ─── Token ───────────────────────────────────────────────────────────────────

export const getToken = () => localStorage.getItem('hg_token')
export const setToken = (t) => localStorage.setItem('hg_token', t)
export const clearToken = () => localStorage.removeItem('hg_token')

// ─── HTTP helper ─────────────────────────────────────────────────────────────

async function request(method, path, body) {
  const token = getToken()
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body !== undefined ? JSON.stringify(body) : undefined
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Erreur serveur')
  return data
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export async function login(email, password) {
  const data = await request('POST', '/auth/login', { email, password })
  setToken(data.token)
  localStorage.setItem('hg_user', JSON.stringify(data.user))
  return data
}

export function logout() {
  clearToken()
  localStorage.removeItem('hg_user')
}

export function getCurrentUser() {
  const raw = localStorage.getItem('hg_user')
  return raw ? JSON.parse(raw) : null
}

// ─── Club Config ─────────────────────────────────────────────────────────────

export async function getClubConfig() {
  return request('GET', '/config')
}

// ─── CRUD générique ───────────────────────────────────────────────────────────
// Normalisation : backend → camelCase ; composants → snake_case (fonctions ci-dessous)

export const apiDb = {
  getAll: (table, params = {}) => {
    const qs = new URLSearchParams(params).toString()
    return request('GET', `/${table}${qs ? '?' + qs : ''}`)
  },
  getById: (table, id) => request('GET', `/${table}/${id}`),
  create: (table, data) => request('POST', `/${table}`, data),
  update: (table, id, data) => request('PATCH', `/${table}/${id}`, data),
  delete: (table, id) => request('DELETE', `/${table}/${id}`)
}

// ─── Fonctions de normalisation (exemple — à adapter par projet) ──────────────

export function normalizeUser(u) {
  return {
    id: u.id,
    first_name: u.firstName,
    last_name: u.lastName,
    email: u.email,
    roles: u.roles,
    status: u.status,
    created_at: u.createdAt
  }
}

export function denormalizeUser(u) {
  return {
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email,
    roles: u.roles,
    status: u.status
  }
}
