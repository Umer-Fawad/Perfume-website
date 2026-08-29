import { asyncHandler } from '../utils/asyncHandler.js'
import * as contact from '../services/contact.service.js'

export const submit = asyncHandler(async (req, res) => {
  const result = await contact.submitMessage(req.body)
  res.status(201).json({ success: true, data: { message: result, notice: 'We will reply within 48 hours.' } })
})

export const list = asyncHandler(async (req, res) => {
  const result = await contact.listMessages(req.query)
  res.json({ success: true, data: result })
})

export const markRead = asyncHandler(async (req, res) => {
  const result = await contact.markAsRead(req.params.id)
  res.json({ success: true, data: { message: result } })
})