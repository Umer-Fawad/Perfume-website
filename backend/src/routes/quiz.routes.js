import { Router } from 'express'
import { quizSchema } from '../validations.js'
import { validate } from '../middleware/validate.js'
import { submit, myResults } from '../controllers/quiz.controller.js'

const router = Router()

router.post('/', validate(quizSchema), submit)
router.get('/my-results', myResults)

export default router