import bcrypt from 'bcryptjs'
import { supabase } from '../config/db.js'
import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { sanitizeUser } from '../utils/format.js'

// A user can only ever update their own profile (userId comes from the token, not the body)
export const updateProfile = async (userId, input) => {
  const patch = {}
  if (input.name !== undefined) patch.name = input.name
  if (input.email !== undefined) patch.email = input.email.toLowerCase().trim()
  if (input.password !== undefined) patch.password_hash = await bcrypt.hash(input.password, config.bcryptRounds)

  if (input.email !== undefined) {
    const { data: dup } = await supabase
      .from('users')
      .select('id')
      .eq('email', patch.email)
      .neq('id', userId)
      .maybeSingle()
    if (dup) throw new ApiError(409, 'That email is already in use')
  }

  const { data, error } = await supabase
    .from('users')
    .update(patch)
    .eq('id', userId)
    .select('id, name, email, role, created_at, updated_at')
    .single()

  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'That email is already in use')
    throw new ApiError(500, 'Could not update profile')
  }
  return sanitizeUser(data)
}