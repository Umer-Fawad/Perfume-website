import { Router } from 'express'
import { journalSchema, journalUpdateSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { requireAdmin } from '../middleware/admin.js'
import { list, getBySlug, create, update, remove } from '../controllers/journal.controller.js'

const router = Router()

router.get('/', list)
router.get('/:slug', getBySlug)

// Admin-only write routes
router.post('/', requireAdmin, validate(journalSchema), create)
router.put('/:id', requireAdmin, validate(journalUpdateSchema), update)
router.delete('/:id', requireAdmin, remove)

export default router