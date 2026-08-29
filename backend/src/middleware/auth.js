import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

export const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn })

export const requireAuth = async (req, _res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) throw new ApiError(401, 'Authentication required')

    let payload
    try {
      payload = jwt.verify(token, config.jwtSecret)
    } catch {
      throw new ApiError(401, 'Invalid or expired token')
    }

    // Always resolve the CURRENT user + role from the database (never trust JWT alone)
    const { data: user, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at, updated_at')
      .eq('id', payload.sub)
      .maybeSingle()

    if (error) throw new ApiError(500, 'Could not verify user')
    if (!user) throw new ApiError(401, 'User no longer exists')

    req.user = user
    req.token = token
    return next()
  } catch (err) {
    return next(err)
  }
}