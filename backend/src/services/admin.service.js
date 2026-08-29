import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { sanitizeUser, paginate } from '../utils/format.js'

// ── Dashboard statistics ────────────────────────────────────
export const dashboardStats = async () => {
  const [{ count: products }, { count: users }, { count: orders }] = await Promise.all([
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase.from('orders').select('id', { count: 'exact', head: true })
  ])

  const { data: revenueRows } = await supabase
    .from('orders')
    .select('total')
    .neq('status', 'cancelled')
  const revenue = (revenueRows || []).reduce((s, r) => s + Number(r.total || 0), 0)

  const { count: pending } = await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pending')

  const { data: stock } = await supabase.from('products').select('id,name,stock').lte('stock', 10).order('stock', { ascending: true })
  const lowStock = (stock || [])

  const { data: recent } = await supabase
    .from('orders')
    .select('id,status,total,created_at,users(id,name,email)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .limit(5)
  const recentOrders = (recent || []).map((o) => ({
    id: o.id,
    status: o.status,
    total: Number(o.total),
    createdAt: o.created_at,
    user: o.users ? sanitizeUser(o.users) : null
  }))

  return {
    totalProducts: products || 0,
    totalUsers: users || 0,
    totalOrders: orders || 0,
    totalRevenue: Math.round(revenue),
    pendingOrders: pending || 0,
    lowStock: lowStock.map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    recentOrders
  }
}

// ── Order management (admin) ─────────────────────────────────
// Implemented in order.service.js (adminListOrders / adminUpdateOrderStatus)

export const adminUpdateOrderStatus = async (orderId, status) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select('id, status, total, created_at')
    .single()
  if (error) throw new ApiError(500, 'Failed to update order')
  if (!data) throw new ApiError(404, 'Order not found')
  return data
}
export const listUsers = async ({ role, search, page = 1, limit = 25 }) => {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.min(100, Math.max(1, parseInt(limit) || 25))
  let q = supabase.from('users').select('id, name, email, role, created_at', { count: 'exact' })
  if (role && ['customer', 'admin'].includes(role)) q = q.eq('role', role)
  if (search) {
    const s = search.trim()
    if (s) q = q.or(`name.ilike.%${s}%,email.ilike.%${s}%`)
  }
  const from = (p - 1) * l
  const { data, error, count } = await q.order('created_at', { ascending: false }).range(from, from + l - 1)
  if (error) throw new ApiError(500, 'Failed to fetch users')
  const { paginate: meta } = await import('../utils/format.js')
  return { users: (data || []).map(sanitizeUser), pagination: meta(count || 0, p, l) }
}

export const updateUserRole = async (userId, role) => {
  const { data, error } = await supabase
    .from('users')
    .update({ role })
    .eq('id', userId)
    .select('id, name, email, role, created_at')
    .single()
  if (error) throw new ApiError(500, 'Failed to update user')
  if (!data) throw new ApiError(404, 'User not found')
  return sanitizeUser(data)
}