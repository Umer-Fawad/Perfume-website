import { Router } from 'express'
import { updateProfileSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { getOwnProfile, updateOwnProfile } from '../controllers/user.controller.js'

const router = Router()

router.get('/me', getOwnProfile)
router.put('/me', validate(updateProfileSchema), updateOwnProfile)

export default router