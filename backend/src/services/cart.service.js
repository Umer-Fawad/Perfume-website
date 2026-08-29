import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel } from '../utils/format.js'

const PRODUCT_JOIN = 'products(id, name, slug, price, image_url, stock)'

const round2 = (n) => Math.round(n * 100) / 100

export const getCart = async (userId) => {
  const { data, error } = await supabase
    .from('cart_items')
    .select(`id, quantity, created_at, updated_at, product:${PRODUCT_JOIN}`)
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw new ApiError(500, 'Failed to fetch cart')

  const items = (data || []).map((row) => {
    const p = row.product
    const price = Number(p.price)
    return {
      id: row.id,
      quantity: row.quantity,
      product: toCamel(p),
      lineTotal: round2(price * row.quantity)
    }
  })

  const subtotal = round2(items.reduce((sum, it) => sum + it.lineTotal, 0))
  return { items, subtotal, count: items.reduce((s, it) => s + it.quantity, 0) }
}

export const addToCart = async (userId, { productId, quantity }) => {
  const { data: product, error: pErr } = await supabase
    .from('products')
    .select('id, stock, price')
    .eq('id', productId)
    .maybeSingle()
  if (pErr) throw new ApiError(500, 'Failed to fetch product')
  if (!product) throw new ApiError(404, 'Product not found')
  if (product.stock < quantity) throw new ApiError(409, 'Not enough stock available')

  // If item already in cart, merge quantities
  const { data: existing } = await supabase
    .from('cart_items')
    .select('id, quantity')
    .eq('user_id', userId)
    .eq('product_id', productId)
    .maybeSingle()

  if (existing) {
    const newQty = existing.quantity + quantity
    if (product.stock < newQty) throw new ApiError(409, 'Not enough stock available')
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: newQty })
      .eq('id', existing.id)
    if (error) throw new ApiError(500, 'Could not update cart')
  } else {
    const { error } = await supabase.from('cart_items').insert({ user_id: userId, product_id: productId, quantity })
    if (error) throw new ApiError(500, 'Could not add to cart')
  }

  return getCart(userId)
}

export const updateCartItem = async (userId, itemId, { quantity }) => {
  const { data: item } = await supabase
    .from('cart_items')
    .select('id, product_id')
    .eq('id', itemId)
    .eq('user_id', userId)
    .maybeSingle()
  if (!item) throw new ApiError(404, 'Cart item not found')

  const { data: product } = await supabase.from('products').select('stock').eq('id', item.product_id).maybeSingle()
  if (product && product.stock < quantity) throw new ApiError(409, 'Not enough stock available')

  const { error } = await supabase.from('cart_items').update({ quantity }).eq('id', itemId).eq('user_id', userId)
  if (error) throw new ApiError(500, 'Could not update cart item')
  return getCart(userId)
}

export const removeCartItem = async (userId, itemId) => {
  const { data, error } = await supabase.from('cart_items').delete().eq('id', itemId).eq('user_id', userId).select('id')
  if (error) throw new ApiError(500, 'Could not remove item')
  if (!data || data.length === 0) throw new ApiError(404, 'Cart item not found')
  return getCart(userId)
}

export const clearCart = async (userId) => {
  const { error } = await supabase.from('cart_items').delete().eq('user_id', userId)
  if (error) throw new ApiError(500, 'Could not clear cart')
  return { items: [], subtotal: 0, count: 0 }
}