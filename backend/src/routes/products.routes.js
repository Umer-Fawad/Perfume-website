import { Router } from 'express'
import { productSchema, productUpdateSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { requireAdmin } from '../middleware/admin.js'
import { list, getById, getBySlug, create, update, remove } from '../controllers/product.controller.js'

const router = Router()

// Public (read)
router.get('/', list)
router.get('/:id', getById)
router.get('/slug/:slug', getBySlug)

// Admin-only (create / update / delete)
router.post('/', requireAdmin, validate(productSchema), create)
router.put('/:id', requireAdmin, validate(productUpdateSchema), update)
router.delete('/:id', requireAdmin, remove)

export default router