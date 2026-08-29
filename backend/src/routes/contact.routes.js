import { Router } from 'express'
import { contactSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { submit, list, markRead } from '../controllers/contact.controller.js'
import { requireAdmin } from '../middleware/admin.js'
import contactRateLimit from '../middleware/contactRateLimit.js'

const router = Router()

router.post('/', contactRateLimit, validate(contactSchema), submit)
router.get('/', requireAdmin, list)
router.post('/:id/read', requireAdmin, markRead)

export default router