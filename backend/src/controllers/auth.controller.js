import { asyncHandler } from '../utils/asyncHandler.js'
import { register, login, logout, me } from '../services/auth.service.js'

export const registerUser = asyncHandler(async (req, res) => {
  const result = await register(req.body)
  res.status(201).json({ success: true, data: result })
})

export const loginUser = asyncHandler(async (req, res) => {
  const result = await login(req.body)
  res.json({ success: true, data: result })
})

export const logoutUser = asyncHandler(async (_req, res) => {
  const result = logout()
  res.json({ success: true, data: result })
})

export const getMe = asyncHandler(async (req, res) => {
  const user = me(req)
  res.json({ success: true, data: { user } })
})