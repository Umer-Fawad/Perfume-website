import { asyncHandler } from '../utils/asyncHandler.js'
import * as journal from '../services/journal.service.js'
import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

const isAdmin = (req) => req.user && req.user.role === 'admin'

export const list = asyncHandler(async (req, res) => {
  const result = await journal.listArticles(req.query, isAdmin(req))
  res.json({ success: true, data: result })
})

export const getBySlug = asyncHandler(async (req, res) => {
  const article = await journal.getArticleBySlug(req.params.slug, isAdmin(req))
  res.json({ success: true, data: { article } })
})

export const create = asyncHandler(async (req, res) => {
  const article = await journal.createArticle(req.body)
  res.status(201).json({ success: true, data: { article } })
})

export const update = asyncHandler(async (req, res) => {
  const article = await journal.updateArticle(req.params.id, req.body)
  res.json({ success: true, data: { article } })
})

export const remove = asyncHandler(async (req, res) => {
  const result = await journal.deleteArticle(req.params.id)
  res.json({ success: true, data: result })
})