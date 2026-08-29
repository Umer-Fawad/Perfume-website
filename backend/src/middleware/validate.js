import { ZodError } from 'zod'
import { ApiError } from '../utils/ApiError.js'

const normalizeError = (err) => {
  if (err instanceof ZodError) {
    return new ApiError(400, 'Validation failed', {
      issues: err.errors.map((e) => ({ path: e.path.join('.') || 'body', message: e.message }))
    })
  }
  return err
}

export const validate = (schema) => (req, _res, next) => {
  try {
    req.body = schema.parse(req.body)
    return next()
  } catch (err) {
    return next(normalizeError(err))
  }
}

export const validateQuery = (schema) => (req, _res, next) => {
  try {
    req.query = schema.parse(req.query)
    return next()
  } catch (err) {
    return next(normalizeError(err))
  }
}