import { Router } from 'express'
import { cartAddSchema, cartUpdateSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { get, add, updateItem, removeItem, clear } from '../controllers/cart.controller.js'

const router = Router()

router.get('/', get)
router.post('/', validate(cartAddSchema), add)
router.put('/:itemId', validate(cartUpdateSchema), updateItem)
router.delete('/:itemId', removeItem)
router.delete('/', clear)

export default router