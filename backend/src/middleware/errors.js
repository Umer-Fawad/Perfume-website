import { ApiError } from '../utils/ApiError.js'

export const notFound = (req, res, next) => next(new ApiError(404, 'Route not found'))

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { message: err.message, ...(err.details ? { details: err.details } : {}) }
    })
  }

  // Zod validation error
  if (err && (err.name === 'ZodError')) {
    const details = (err.issues || err.errors || []).map((i) => ({
      path: i.path.join('.'),
      message: i.message
    }))
    return res.status(400).json({ success: false, error: { message: 'Validation failed', details } })
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, error: { message: 'Invalid JSON body' } })
  }

  // Log unexpected errors without leaking internals to the client
  console.error('[error]', err)
  return res.status(500).json({ success: false, error: { message: 'Something went wrong' } })
}