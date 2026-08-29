import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { apiLimiter, authLimiter } from './middleware/rateLimit.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/users.routes.js'
import productRoutes from './routes/products.routes.js'
import cartRoutes from './routes/cart.routes.js'
import orderRoutes from './routes/orders.routes.js'
import quizRoutes from './routes/quiz.routes.js'
import journalRoutes from './routes/journal.routes.js'
import contactRoutes from './routes/contact.routes.js'
import adminRoutes from './routes/admin.routes.js'
import { requireAuth as authenticate } from './middleware/auth.js'
import { requireAdmin } from './middleware/admin.js'
import { notFound, errorHandler } from './middleware/errors.js'
import { config } from './config/env.js'

const createApp = () => {
  const app = express()

  app.use(helmet())
  app.use(cors({ origin: config.frontendUrl, credentials: true }))
  app.use(express.json({ limit: '2mb' }))
  app.use(morgan(config.nodeEnv === 'production' ? 'combined' : 'dev'))
  app.use('/api/', apiLimiter)

  app.get('/api/health', (_req, res) => res.json({ success: true, message: 'Perfume API is running' }))

  app.use('/api/auth', authLimiter, authRoutes)
  app.use('/api/users', authenticate, userRoutes)
  app.use('/api/products', productRoutes)
  app.use('/api/cart', authenticate, cartRoutes)
  app.use('/api/orders', authenticate, orderRoutes)
  app.use('/api/quiz', authenticate, quizRoutes)
  app.use('/api/journal', journalRoutes)
  app.use('/api/contact', contactRoutes)
  app.use('/api/admin', authenticate, requireAdmin, adminRoutes)

  app.use(notFound)
  app.use(errorHandler)

  return app
}

export { createApp }