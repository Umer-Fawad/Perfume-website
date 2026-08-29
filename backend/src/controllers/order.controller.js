import { asyncHandler } from '../utils/asyncHandler.js'
import * as orders from '../services/order.service.js'

export const create = asyncHandler(async (req, res) => {
  const order = await orders.createOrder(req.user.id, req.body)
  res.status(201).json({ success: true, data: { order } })
})

export const list = asyncHandler(async (req, res) => {
  const result = await orders.getOrders(req.user.id, req.query)
  res.json({ success: true, data: result })
})

export const getOne = asyncHandler(async (req, res) => {
  const order = await orders.getOrderById(req.user.id, req.params.id)
  res.json({ success: true, data: { order } })
})

export const cancel = asyncHandler(async (req, res) => {
  const order = await orders.cancelOrder(req.user.id, req.params.id)
  res.json({ success: true, data: { order } })
})