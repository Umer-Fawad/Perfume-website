import { Router } from 'express'
import { orderSchema, orderStatusSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { create, list, getOne, cancel } from '../controllers/order.controller.js'

const router = Router()

router.post('/', validate(orderSchema), create)
router.get('/', list)
router.get('/:id', getOne)
router.post('/:id/cancel', cancel)

export default router