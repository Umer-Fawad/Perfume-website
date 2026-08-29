import { asyncHandler } from '../utils/asyncHandler.js'
import { dashboardStats } from '../services/admin.service.js'
import * as orderAdmin from '../services/order.service.js'
import * as userAdmin from '../services/admin.service.js'

export const dashboard = asyncHandler(async (req, res) => {
  const stats = await dashboardStats()
  res.json({ success: true, data: stats })
})

export const listOrders = asyncHandler(async (req, res) => {
  const result = await orderAdmin.adminListOrders(req.query)
  res.json({ success: true, data: result })
})

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const result = await orderAdmin.adminUpdateOrderStatus(req.params.id, req.body.status)
  res.json({ success: true, data: { order: result } })
})

export const listUsers = asyncHandler(async (req, res) => {
  const result = await userAdmin.listUsers(req.query)
  res.json({ success: true, data: result })
})

export const updateUser = asyncHandler(async (req, res) => {
  const user = await userAdmin.updateUserRole(req.params.id, req.body.role)
  res.json({ success: true, data: { user } })
})