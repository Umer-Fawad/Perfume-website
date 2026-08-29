import bcrypt from 'bcryptjs'
import { supabase } from '../config/db.js'
import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { sanitizeUser } from '../utils/format.js'
import { signToken } from '../middleware/auth.js'

export const register = async ({ name, email, password }) => {
  const normalized = email.toLowerCase().trim()

  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', normalized)
    .maybeSingle()
  if (existing) throw new ApiError(409, 'An account with this email already exists')

  const passwordHash = await bcrypt.hash(password, config.bcryptRounds)

  const { data, error } = await supabase
    .from('users')
    .insert({ name, email: normalized, password_hash: passwordHash, role: 'customer' })
    .select('id, name, email, role, created_at, updated_at')
    .single()

  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'An account with this email already exists')
    throw new ApiError(500, 'Could not create account')
  }

  const token = signToken(data)
  return { user: sanitizeUser(data), token }
}

export const login = async ({ email, password }) => {
  const normalized = email.toLowerCase().trim()

  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, password_hash, role, created_at, updated_at')
    .eq('email', normalized)
    .maybeSingle()

  if (error) throw new ApiError(500, 'Could not sign in')
  if (!user) throw new ApiError(401, 'Invalid email or password')

  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) throw new ApiError(401, 'Invalid email or password')

  const token = signToken(user)
  return { user: sanitizeUser(user), token }
}

// Stateless JWT — logout simply acknowledges the client discards its token
export const logout = () => ({ message: 'Logged out successfully' })

export const me = (req) => sanitizeUser(req.user)