import { supabase } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'
import { toCamel } from '../utils/format.js'

// Scent identity profiles
const IDENTITIES = {
  'MIDNIGHT EXPLORER': {
    description: 'Mysterious, confident, calm, and unforgettable.',
    family: 'Woody Oriental',
    notes: ['Oud', 'Amber', 'Vanilla', 'Bergamot'],
    tags: { environment: ['night', 'city'], mood: ['mysterious', 'bold'], time: ['night', 'both'], notes: ['oud', 'amber', 'musk'] }
  },
  'FRESH NOMAD': {
    description: 'Free, bright, energetic, and endlessly curious.',
    family: 'Fresh',
    notes: ['Bergamot', 'Citrus', 'Sea Air', 'Mint'],
    tags: { environment: ['ocean', 'forest'], mood: ['energetic', 'calm'], time: ['day'], notes: ['citrus', 'sandalwood'] }
  },
  'VELVET ROMANTIC': {
    description: 'Soft, floral, emotional, and quietly magnetic.',
    family: 'Floral',
    notes: ['Rose', 'Jasmine', 'Lavender'],
    tags: { environment: ['garden'], mood: ['romantic', 'elegant'], time: ['both', 'day'], notes: ['rose', 'jasmine', 'vanilla'] }
  },
  'GOLDEN CLASSIC': {
    description: 'Refined, timeless, radiant, and composed.',
    family: 'Oriental',
    notes: ['Amber', 'Saffron', 'Vanilla'],
    tags: { environment: ['city', 'garden'], mood: ['elegant', 'calm'], time: ['both'], notes: ['amber', 'vanilla'] }
  },
  'DARK ICON': {
    description: 'Bold, powerful, warm, and unapologetic.',
    family: 'Woody Oriental',
    notes: ['Oud', 'Leather', 'Saffron', 'Spice'],
    tags: { environment: ['night', 'desert'], mood: ['bold', 'mysterious'], time: ['night'], notes: ['oud', 'amber'] }
  },
  'OCEAN SOUL': {
    description: 'Wild, fresh, clean, and adventurous.',
    family: 'Fresh',
    notes: ['Sea Salt', 'Citrus', 'Musk'],
    tags: { environment: ['ocean', 'forest'], mood: ['energetic', 'calm'], time: ['day'], notes: ['citrus', 'sandalwood', 'musk'] }
  }
}

const scoreIdentity = (input) => {
  const envArr = Array.isArray(input.environment) ? input.environment : [input.environment]
  const moodArr = Array.isArray(input.mood) ? input.mood : [input.mood]
  const notes = (input.preferredNotes || []).map((n) => n.toLowerCase())
  let best = null
  let bestScore = -1
  for (const [name, profile] of Object.entries(IDENTITIES)) {
    let score = 0
    if (profile.tags.environment.some((e) => envArr.includes(e))) score += 3
    if (profile.tags.mood.some((m) => moodArr.includes(m))) score += 3
    if (profile.tags.time.includes(input.preferredTime)) score += 2
    score += notes.filter((n) => profile.tags.notes.includes(n)).length * 2
    if (score > bestScore) {
      bestScore = score
      best = { name, ...profile }
    }
  }
  return best
}

export const submitQuiz = async (userId, input) => {
  const identity = scoreIdentity(input)

  const { data, error } = await supabase.from('scent_quiz_results').insert({
    user_id: userId,
    environment: input.environment,
    mood: input.mood,
    preferred_time: input.preferredTime,
    preferred_notes: input.preferredNotes,
    personality: input.personality || null,
    scent_identity: identity.name
  }).select('id, scent_identity, created_at').single()
  if (error) throw new ApiError(500, 'Could not store quiz result')

  // Recommend 3 products matching the identity family (or top notes)
  const identityFamily = identity.family.toLowerCase()
  const notePool = identity.notes.map((n) => n.toLowerCase())

  const { data: products, error: pErr } = await supabase
    .from('products')
    .select('id, name, slug, price, image_url, fragrance_family, rating')
    .gte('stock', 1)
    .limit(12)
  if (pErr) throw new ApiError(500, 'Could not load recommendations')

  const familyMatches = (products || []).filter(
    (p) => (p.fragrance_family || '').toLowerCase() === identityFamily
  )
  const noteMatches = (products || []).filter((p) =>
    p.top_notes && p.top_notes.some((n) => notePool.includes(n.toLowerCase()))
  )
  const merged = [...familyMatches, ...noteMatches]
  const unique = [...new Map(merged.map((p) => [p.id, p])).values()]
  const recommendations = (unique.length >= 3 ? unique : products || []).slice(0, 3).map(toCamel)

  return {
    identity: {
      name: identity.name,
      description: identity.description,
      family: identity.family,
      notes: identity.notes
    },
    recommendations
  }
}

export const getMyResults = async (userId) => {
  const { data, error } = await supabase
    .from('scent_quiz_results')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw new ApiError(500, 'Could not fetch quiz results')
  return (data || []).map(toCamel)
}