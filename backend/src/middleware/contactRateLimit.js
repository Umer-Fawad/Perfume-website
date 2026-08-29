import { contactLimiter } from '../middleware/rateLimit.js'

// Stricter limiter for the public contact form to prevent spam
export default contactLimiter