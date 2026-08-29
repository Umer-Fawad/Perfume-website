import { Router } from 'express'
import { registerSchema, loginSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { registerUser, loginUser, logoutUser, getMe } from '../controllers/auth.controller.js'

const router = Router()

router.post('/register', validate(registerSchema), registerUser)
router.post('/login', validate(loginSchema), loginUser)
router.post('/logout', logoutUser)
router.get('/me', getMe)

export default router