import { Router } from 'express'
import { orderStatusSchema, roleUpdateSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { dashboard, listOrders, updateOrderStatus, listUsers, updateUser } from '../controllers/admin.controller.js'

const router = Router()

router.get('/dashboard', dashboard)
router.get('/orders', listOrders)
router.put('/orders/:id/status', validate(orderStatusSchema), updateOrderStatus)
router.get('/users', listUsers)
router.put('/users/:id/role', validate(roleUpdateSchema), updateUser)

export default router