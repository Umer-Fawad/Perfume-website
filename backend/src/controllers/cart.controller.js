import { asyncHandler } from '../utils/asyncHandler.js'
import * as cart from '../services/cart.service.js'

export const get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await cart.getCart(req.user.id) })
})

export const add = asyncHandler(async (req, res) => {
  const result = await cart.addToCart(req.user.id, req.body)
  res.status(201).json({ success: true, data: result })
})

export const updateItem = asyncHandler(async (req, res) => {
  const result = await cart.updateCartItem(req.user.id, req.params.itemId, req.body)
  res.json({ success: true, data: result })
})

export const removeItem = asyncHandler(async (req, res) => {
  const result = await cart.removeCartItem(req.user.id, req.params.itemId)
  res.json({ success: true, data: result })
})

export const clear = asyncHandler(async (req, res) => {
  const result = await cart.clearCart(req.user.id)
  res.json({ success: true, data: result })
})