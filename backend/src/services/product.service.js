import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel, toSnake, paginate } from '../utils/format.js'

const COLUMNS =
  'id,name,slug,description,price,category,gender,fragrance_family,top_notes,heart_notes,base_notes,longevity,sillage,season,occasion,rating,stock,image_url,is_featured,created_at,updated_at'

export const listProducts = async ({ category, gender, search, minPrice, maxPrice, page = 1, limit = 12 }) => {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.min(100, Math.max(1, parseInt(limit) || 12))

  let q = supabase.from('products').select(COLUMNS, { count: 'exact' })
  if (category) q = q.eq('category', category)
  if (gender) q = q.eq('gender', gender)
  if (minPrice) q = q.gte('price', Number(minPrice))
  if (maxPrice) q = q.lte('price', Number(maxPrice))
  if (search) {
    const s = search.trim()
    if (s) q = q.or(`name.ilike.%${s}%,description.ilike.%${s}%,fragrance_family.ilike.%${s}%`)
  }

  const from = (p - 1) * l
  const { data, error, count } = await q.order('created_at', { ascending: false }).range(from, from + l - 1)
  if (error) throw new ApiError(500, 'Failed to fetch products')
  return { products: (data || []).map(toCamel), pagination: paginate(count || 0, p, l) }
}

export const getProductById = async (id) => {
  const { data, error } = await supabase.from('products').select(COLUMNS).eq('id', id).maybeSingle()
  if (error) throw new ApiError(500, 'Failed to fetch product')
  if (!data) throw new ApiError(404, 'Product not found')
  return toCamel(data)
}

export const getProductBySlug = async (slug) => {
  const { data, error } = await supabase.from('products').select(COLUMNS).eq('slug', slug).maybeSingle()
  if (error) throw new ApiError(500, 'Failed to fetch product')
  if (!data) throw new ApiError(404, 'Product not found')
  return toCamel(data)
}

const normalizeProduct = (input) => {
  const body = { ...input }
  if (!body.slug) body.slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  // Merge any provided slug into the snake-case form
  return toSnake(body)
}

export const createProduct = async (input) => {
  const payload = normalizeProduct(input)
  const { data, error } = await supabase.from('products').insert(payload).select().single()
  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'A product with this slug already exists')
    throw new ApiError(500, 'Failed to create product')
  }
  return toCamel(data)
}

export const updateProduct = async (id, input) => {
  const payload = toSnake(input)
  const { data, error } = await supabase.from('products').update(payload).eq('id', id).select().single()
  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'A product with this slug already exists')
    throw new ApiError(500, 'Failed to update product')
  }
  if (!data) throw new ApiError(404, 'Product not found')
  return toCamel(data)
}

export const deleteProduct = async (id) => {
  const { data, error } = await supabase.from('products').delete().eq('id', id).select('id')
  if (error) throw new ApiError(500, 'Failed to delete product')
  if (!data || data.length === 0) throw new ApiError(404, 'Product not found')
  return { id }
}