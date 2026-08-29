import { z } from 'zod'

// ── Auth ────────────────────────────────────────────────────
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().email('A valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(72)
})

export const loginSchema = z.object({
  email: z.string().email('A valid email is required'),
  password: z.string().min(1, 'Password is required')
})

export const updateProfileSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  email: z.string().email().optional(),
  password: z.string().min(8).max(72).optional()
}).refine((d) => d.name || d.email || d.password, { message: 'Nothing to update' })

// ── Product ─────────────────────────────────────────────────
const noteArray = z.array(z.string().min(1)).min(1).max(12)

export const productSchema = z.object({
  name: z.string().min(1).max(120),
  slug: z.string().min(1).max(140).optional(),
  description: z.string().min(1).max(4000),
  price: z.number().positive('Price must be greater than 0'),
  category: z.string().min(1).max(60),
  gender: z.enum(['men', 'women', 'unisex']).optional(),
  fragranceFamily: z.string().min(1).max(60),
  topNotes: noteArray,
  heartNotes: noteArray,
  baseNotes: noteArray,
  longevity: z.string().max(60).optional(),
  sillage: z.string().max(60).optional(),
  season: z.string().max(60).optional(),
  occasion: z.string().max(120).optional(),
  rating: z.number().min(0).max(5).optional(),
  stock: z.number().int().min(0).optional(),
  imageUrl: z.string().url().optional().or(z.literal('')),
  isFeatured: z.boolean().optional()
})

export const productUpdateSchema = productSchema.partial()

// ── Cart ────────────────────────────────────────────────────
export const cartAddSchema = z.object({
  productId: z.string().uuid('A valid product id is required'),
  quantity: z.number().int().min(1).max(99)
})

export const cartUpdateSchema = z.object({
  quantity: z.number().int().min(1).max(99)
})

// ── Order ───────────────────────────────────────────────────
export const orderSchema = z.object({
  shippingAddress: z.object({
    fullName: z.string().min(2).max(120),
    address: z.string().min(2).max(240),
    city: z.string().min(1).max(120),
    postalCode: z.string().max(24).optional(),
    country: z.string().min(1).max(80),
    phone: z.string().max(30).optional()
  })
})

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'])
})

// ── Quiz ────────────────────────────────────────────────────
export const quizSchema = z.object({
  environment: z.enum(['forest', 'ocean', 'city', 'garden', 'desert', 'night']),
  mood: z.enum(['calm', 'bold', 'romantic', 'mysterious', 'energetic', 'elegant']),
  preferredTime: z.enum(['day', 'night', 'both']),
  preferredNotes: z.array(z.string().min(1)).min(1).max(10),
  personality: z.string().max(120).optional()
})

// ── Journal ─────────────────────────────────────────────────
export const journalSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(220).optional(),
  content: z.string().min(1),
  category: z.string().min(1).max(60),
  imageUrl: z.string().url().optional().or(z.literal('')),
  author: z.string().min(1).max(120),
  published: z.boolean().optional()
})

export const journalUpdateSchema = journalSchema.partial()

// ── Contact ─────────────────────────────────────────────────
export const contactSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(5).max(4000)
})

// ── Admin user role update ──────────────────────────────────
export const roleUpdateSchema = z.object({
  role: z.enum(['customer', 'admin'])
})