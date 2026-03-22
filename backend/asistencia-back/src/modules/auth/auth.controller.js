// modules/auth/auth.controller.js
// Lógica de autenticación: login, validación JWT

import { AuthModel } from './auth.model.js'
import { createJWT, verifyJWT } from '../../core/middleware/jwt.middleware.js'
import { getSupabase } from '../../infrastructure/database/connection.js'

/**
 * Login: valida username/password y devuelve JWT
 */
export async function login(req, env) {
  try {
    const body = await req.json()
    const { username, password } = body

    // Validar entrada
    const validation = AuthModel.validateLogin({ username, password })
    if (!validation.ok) {
      return {
        status: 400,
        body: { ok: false, message: 'Validación fallida', errors: validation.errors }
      }
    }

    // Obtener cliente Supabase
    const supabase = getSupabase(env)

    // Consultar usuario en Supabase
    const { data: user, error } = await supabase
      .from('usuarios')
      .select('*')
      .eq('username', username)
      .eq('activo', true)
      .single()

    if (error || !user) {
      console.log('❌ Usuario no encontrado:', error?.message)
      return {
        status: 401,
        body: { ok: false, message: 'Usuario no encontrado' }
      }
    }

    // Comparar password (en producción usar bcrypt o similar)
    // Por ahora comparación simple
    if (user.password !== password) {
      return {
        status: 401,
        body: { ok: false, message: 'Password incorrecto' }
      }
    }

    // Generar JWT
    const jwtSecret = env.JWT_SECRET || 'default-secret-key-change-in-production'
    const token = createJWT({
      userId: user.id,
      username: user.username,
      rol: user.rol
    }, jwtSecret)

    return {
      status: 200,
      body: {
        ok: true,
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          rol: user.rol
        }
      }
    }
  } catch (error) {
    console.error('❌ Error en login:', error)
    return {
      status: 500,
      body: { ok: false, message: 'Error interno del servidor', error: error.message }
    }
  }
}

/**
 * Validar JWT token
 */
export async function validateToken(req, env) {
  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        status: 401,
        body: { ok: false, message: 'Token no proporcionado' }
      }
    }

    const token = authHeader.substring(7)
    const jwtSecret = env.JWT_SECRET || 'default-secret-key-change-in-production'
    const decoded = verifyJWT(token, jwtSecret)

    if (!decoded) {
      return {
        status: 401,
        body: { ok: false, message: 'Token inválido o expirado' }
      }
    }

    return {
      status: 200,
      body: { ok: true, message: 'Token válido', user: decoded }
    }
  } catch (error) {
    console.error('❌ Error validando token:', error)
    return {
      status: 401,
      body: { ok: false, message: 'Token inválido' }
    }
  }
}

/**
 * Cambiar credenciales del admin
 */
export async function changeCredentials(req, env) {
  try {
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return {
        status: 401,
        body: { ok: false, message: 'Token no proporcionado' }
      }
    }

    const token = authHeader.substring(7)
    const jwtSecret = env.JWT_SECRET || 'default-secret-key-change-in-production'
    const decoded = verifyJWT(token, jwtSecret)

    if (!decoded) {
      return {
        status: 401,
        body: { ok: false, message: 'Token inválido o expirado' }
      }
    }

    const body = await req.json()
    const { currentPassword, newUsername, newPassword } = body

    // Validar entrada
    if (!currentPassword || (!newUsername && !newPassword)) {
      return {
        status: 400,
        body: { ok: false, message: 'Proporciona contraseña actual y al menos un campo a cambiar' }
      }
    }

    const supabase = getSupabase(env)

    // Obtener usuario actual
    const { data: user, error: userError } = await supabase
      .from('usuarios')
      .select('*')
      .eq('id', decoded.userId)
      .single()

    if (userError || !user) {
      return {
        status: 401,
        body: { ok: false, message: 'Usuario no encontrado' }
      }
    }

    // Verificar contraseña actual
    if (user.password !== currentPassword) {
      return {
        status: 401,
        body: { ok: false, message: 'Contraseña actual incorrecta' }
      }
    }

    // Preparar datos a actualizar
    const updateData = {}
    if (newUsername) updateData.username = newUsername
    if (newPassword) updateData.password = newPassword

    // Actualizar en Supabase
    const { error: updateError } = await supabase
      .from('usuarios')
      .update(updateData)
      .eq('id', decoded.userId)

    if (updateError) {
      console.error('❌ Error actualizando credenciales:', updateError)
      return {
        status: 500,
        body: { ok: false, message: 'Error al actualizar credenciales' }
      }
    }

    return {
      status: 200,
      body: { ok: true, message: 'Credenciales actualizadas exitosamente' }
    }
  } catch (error) {
    console.error('❌ Error en changeCredentials:', error)
    return {
      status: 500,
      body: { ok: false, message: 'Error interno del servidor' }
    }
  }
}
