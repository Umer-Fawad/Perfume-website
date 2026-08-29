import { ApiError } from '../utils/ApiError.js'

// Admin check — role comes from req.user which was loaded from the database
export const requireAdmin = (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Authentication required'))
  if (req.user.role !== 'admin') return next(new ApiError(403, 'Admin access required'))
  return next()
}