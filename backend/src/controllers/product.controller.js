import { asyncHandler } from '../utils/asyncHandler.js'
import * as service from '../services/product.service.js'

export const list = asyncHandler(async (req, res) => {
  const result = await service.listProducts(req.query)
  res.json({ success: true, data: result })
})

export const getById = asyncHandler(async (req, res) => {
  const product = await service.getProductById(req.params.id)
  res.json({ success: true, data: { product } })
})

export const getBySlug = asyncHandler(async (req, res) => {
  const product = await service.getProductBySlug(req.params.slug)
  res.json({ success: true, data: { product } })
})

export const create = asyncHandler(async (req, res) => {
  const product = await service.createProduct(req.body)
  res.status(201).json({ success: true, data: { product } })
})

export const update = asyncHandler(async (req, res) => {
  const product = await service.updateProduct(req.params.id, req.body)
  res.json({ success: true, data: { product } })
})

export const remove = asyncHandler(async (req, res) => {
  const result = await service.deleteProduct(req.params.id)
  res.json({ success: true, data: result })
})