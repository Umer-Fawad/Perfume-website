import { asyncHandler } from '../utils/asyncHandler.js'
import * as quiz from '../services/quiz.service.js'

export const submit = asyncHandler(async (req, res) => {
  const result = await quiz.submitQuiz(req.user.id, req.body)
  res.status(201).json({ success: true, data: result })
})

export const myResults = asyncHandler(async (req, res) => {
  const results = await quiz.getMyResults(req.user.id)
  res.json({ success: true, data: { results } })
})