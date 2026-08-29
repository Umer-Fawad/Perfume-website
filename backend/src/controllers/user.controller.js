import { asyncHandler } from '../utils/asyncHandler.js'
import { updateProfile } from '../services/user.service.js'

export const getOwnProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } })
})

export const updateOwnProfile = asyncHandler(async (req, res) => {
  const user = await updateProfile(req.user.id, req.body)
  res.json({ success: true, data: { user } })
})