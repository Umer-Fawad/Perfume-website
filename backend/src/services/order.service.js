import { supabase } from '../config/db.js'
import { config } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel, paginate } from '../utils/format.js'

const round2 = (n) => Math.round(n * 100) / 100

// Read cart, verify stock, compute totals on the server (never trust the client)
export const createOrder = async (userId, { shippingAddress }) => {
  const { data: cartRows, error: cartErr } = await supabase
    .from('cart_items')
    .select('product_id, quantity, products(id, name, slug, price, stock)')
    .eq('user_id', userId)
  if (cartErr) throw new ApiError(500, 'Could not read cart')
  if (!cartRows || cartRows.length === 0) throw new ApiError(400, 'Your cart is empty')

  const lines = []
  for (const row of cartRows) {
    const product = row.products
    if (!product) throw new ApiError(400, 'A product in your cart is no longer available')
    if (product.stock < row.quantity) {
      throw new ApiError(409, `Insufficient stock for "${product.name}"`)
    }
    const unitPrice = Number(product.price)
    lines.push({
      product_id: product.id,
      product_name: product.name,
      unit_price: unitPrice,
      quantity: row.quantity,
      line_total: round2(unitPrice * row.quantity)
    })
  }

  const subtotal = round2(lines.reduce((s, l) => s + l.line_total, 0))
  // Discounted/free shipping above threshold — computed server-side
  const shipping = subtotal >= config.shippingThreshold ? 0 : config.shippingFee
  const total = round2(subtotal + shipping)

  // 1. Create the order
  const { data: order, error: oErr } = await supabase
    .from('orders')
    .insert({ user_id: userId, status: 'pending', subtotal, shipping, total, shipping_address: shippingAddress })
    .select('id, status, subtotal, shipping, total, created_at')
    .single()
  if (oErr) throw new ApiError(500, 'Could not create order')

  // 2. Create order items
  const orderItems = lines.map((l) => ({ order_id: order.id, ...l }))
  const { error: iErr } = await supabase.from('order_items').insert(orderItems)
  if (iErr) throw new ApiError(500, 'Could not create order items')

  // 3. Reduce stock safely via a SQL function (guards against overselling atomically)
  for (const line of lines) {
    const { error: sErr } = await supabase.rpc('decrement_stock', { p_id: line.product_id, p_qty: line.quantity })
    if (sErr) throw new ApiError(500, 'Could not update stock')
  }

  // 4. Clear the cart
  await supabase.from('cart_items').delete().eq('user_id', userId)

  return getOrderById(userId, order.id)
}

export const getOrders = async (userId) => {
  const { data, error } = await supabase
    .from('orders')
    .select('id, status, subtotal, shipping, total, created_at, updated_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw new ApiError(500, 'Could not fetch orders')
  return (data || []).map(toCamel)
}

export const getOrderById = async (userId, orderId) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(id, product_name, unit_price, quantity, line_total)')
    .eq('id', orderId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw new ApiError(500, 'Could not fetch order')
  if (!data) throw new ApiError(404, 'Order not found')
  return toCamel(data)
}

export const cancelOrder = async (userId, orderId) => {
  const { data: order } = await supabase
    .from('orders')
    .select('id, status')
    .eq('id', orderId)
    .eq('user_id', userId)
    .maybeSingle()
  if (!order) throw new ApiError(404, 'Order not found')

  if (order.status !== 'pending' && order.status !== 'confirmed') {
    throw new ApiError(400, 'This order can no longer be cancelled')
  }

  // Restore stock
  const { data: items } = await supabase.from('order_items').select('product_id, quantity').eq('order_id', orderId)
  for (const it of items || []) {
    await supabase.rpc('increment_stock', { p_id: it.product_id, p_qty: it.quantity })
  }

  const { error } = await supabase.from('orders').update({ status: 'cancelled' }).eq('id', orderId)
  if (error) throw new ApiError(500, 'Could not cancel order')
  return getOrderById(userId, orderId)
}

// ── Admin order management ──────────────────────────────────────
export const adminListOrders = async ({ status, page = 1, limit = 25 }) => {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.min(100, Math.max(1, parseInt(limit) || 25))
  let q = supabase
    .from('orders')
    .select('id, status, subtotal, shipping, total, created_at, updated_at, users(id, name, email)', { count: 'exact' })
  if (status) q = q.eq('status', status)
  const from = (p - 1) * l
  const { data, error, count } = await q.order('created_at', { ascending: false }).range(from, from + l - 1)
  if (error) throw new ApiError(500, 'Could not fetch orders')
  const orders = (data || []).map((o) => ({
    ...toCamel(o),
    user: o.users ? { id: o.users.id, name: o.users.name, email: o.users.email } : null
  }))
  orders.forEach((o) => delete o.users)
  return { orders, pagination: paginate(count || 0, p, l) }
}

export const adminUpdateOrderStatus = async (orderId, status) => {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
    .select('id, status, subtotal, shipping, total, created_at, updated_at')
    .single()
  if (error) throw new ApiError(500, 'Could not update order status')
  if (!data) throw new ApiError(404, 'Order not found')
  return toCamel(data)
}