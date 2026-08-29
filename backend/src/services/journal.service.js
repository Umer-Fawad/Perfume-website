import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel, toSnake, paginate } from '../utils/format.js'

const COLUMNS = 'id,title,slug,content,category,image_url,author,published,published_at,created_at,updated_at'

const normalize = (input) => {
  const body = { ...input }
  if (body.published && !body.published_at) body.published_at = new Date().toISOString()
  return toSnake(body)
}

export const listArticles = async ({ category, search, page = 1, limit = 12 }, isAdmin = false) => {
  const p = Math.max(1, parseInt(page) || 1)
  const l = Math.min(100, Math.max(1, parseInt(limit) || 12))
  let q = supabase.from('journal_articles').select(COLUMNS, { count: 'exact' })
  if (!isAdmin) q = q.eq('published', true)
  if (category) q = q.eq('category', category)
  if (search) {
    const s = search.trim()
    if (s) q = q.or(`title.ilike.%${s}%,category.ilike.%${s}%`)
  }
  const from = (p - 1) * l
  const { data, error, count } = await q.order('created_at', { ascending: false }).range(from, from + l - 1)
  if (error) throw new ApiError(500, 'Failed to fetch articles')
  return { articles: (data || []).map(toCamel), pagination: paginate(count || 0, p, l) }
}

export const getArticleBySlug = async (slug, isAdmin = false) => {
  let q = supabase.from('journal_articles').select(COLUMNS).eq('slug', slug)
  if (!isAdmin) q = q.eq('published', true)
  const { data, error } = await q.maybeSingle()
  if (error) throw new ApiError(500, 'Failed to fetch article')
  if (!data) throw new ApiError(404, 'Article not found')
  return toCamel(data)
}

export const createArticle = async (input) => {
  const payload = normalize(input)
  const { data, error } = await supabase.from('journal_articles').insert(payload).select().single()
  if (error) {
    if (error.code === '23505') throw new ApiError(409, 'An article with this slug already exists')
    throw new ApiError(500, 'Failed to create article')
  }
  return toCamel(data)
}

export const updateArticle = async (id, input) => {
  const payload = normalize(input)
  const { data, error } = await supabase.from('journal_articles').update(payload).eq('id', id).select().single()
  if (error) throw new ApiError(500, 'Failed to update article')
  if (!data) throw new ApiError(404, 'Article not found')
  return toCamel(data)
}

export const deleteArticle = async (id) => {
  const { data, error } = await supabase.from('journal_articles').delete().eq('id', id).select('id')
  if (error) throw new ApiError(500, 'Failed to delete article')
  if (!data || data.length === 0) throw new ApiError(404, 'Article not found')
  return { id }
}