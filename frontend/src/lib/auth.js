// lib/auth.js
// Funciones de utilidad para autenticación

const API_URL = import.meta.env.VITE_API_URL

export function getAuthToken() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('authToken')
  }
  return null
}

export function getAuthUser() {
  if (typeof window !== 'undefined') {
    const user = localStorage.getItem('authUser')
    return user ? JSON.parse(user) : null
  }
  return null
}

export function isAuthenticated() {
  return getAuthToken() !== null
}

export async function login(username, password) {
  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    const result = await response.json()

    if (result.ok && result.token) {
      setAuthToken(result.token, result.user)
      return { ok: true, user: result.user }
    } else {
      return { ok: false, error: result.message || 'Login fallido' }
    }
  } catch (error) {
    console.error('Error en login:', error)
    return { ok: false, error: error.message }
  }
}

export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('authToken')
    localStorage.removeItem('authUser')
  }
}

export function setAuthToken(token, user) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('authToken', token)
    localStorage.setItem('authUser', JSON.stringify(user))
  }
}

export function getAuthHeader() {
  const token = getAuthToken()
  if (token) {
    return { Authorization: `Bearer ${token}` }
  }
  return {}
}

export async function changeCredentials(currentPassword, newUsername, newPassword) {
  try {
    const token = getAuthToken()
    if (!token) {
      return { ok: false, error: 'No hay sesión activa' }
    }

    const response = await fetch(`${API_URL}/api/auth/change-credentials`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        currentPassword,
        newUsername,
        newPassword
      })
    })

    const result = await response.json()

    if (result.ok) {
      // Si cambió el username, actualizar localStorage
      if (newUsername) {
        const user = getAuthUser()
        if (user) {
          user.username = newUsername
          setAuthToken(token, user)
        }
      }
      return { ok: true, message: result.message }
    } else {
      return { ok: false, error: result.message || 'Error al cambiar credenciales' }
    }
  } catch (error) {
    console.error('Error en changeCredentials:', error)
    return { ok: false, error: error.message }
  }
}
