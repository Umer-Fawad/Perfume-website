import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel, paginate } from '../utils/format.js'

const COLUMNS = 'id, name, email, subject, message, read, created_at'

// Anyone can submit (rate-limited at the route)
export const submitMessage = async ({ name, email, subject, message }) => {
  const { data, error } = await supabase
    .from('contact_messages')
    .insert({ name, email: email.toLowerCase().trim(), subject, message })
    .select(COLUMNS)
    .single()
  if (error) throw new ApiError(500, 'Could not send message')
  return toCamel(data)
}

// Admin only
export const listMessages = async ({ read, page = 1, limit = 20 }) => {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.min(100, Math.max(1, parseInt(limit) || 20))
  let q = supabase.from('contact_messages').select(COLUMNS, { count: 'exact' })
  if (read === 'true') q = q.eq('read', true)
  if (read === 'false') q = q.eq('read', false)
  const from = (p - 1) * l
  const { data, error, count } = await q.order('created_at', { ascending: false }).range(from, from + l - 1)
  if (error) throw new ApiError(500, 'Failed to fetch messages')
  return { messages: (data || []).map(toCamel), pagination: paginate(count || 0, p, l) }
}

export const markAsRead = async (messageId) => {
  const { data, error } = await supabase
    .from('contact_messages')
    .update({ read: true })
    .eq('id', messageId)
    .select(COLUMNS)
    .single()
  if (error) throw new ApiError(500, 'Could not update message')
  if (!data) throw new ApiError(404, 'Message not found')
  return toCamel(data)
}