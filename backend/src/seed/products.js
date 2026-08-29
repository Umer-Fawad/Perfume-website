import bcrypt from 'bcryptjs'
import { supabase } from '../config/db.js'
import { config } from '../config/env.js'

// 12 fictional luxury perfumes
export const PRODUCTS = [
  {
    slug: 'noir-07', name: 'NOIR 07',
    description: 'A seductive oriental-woody composition where smoky oud embraces amber and leather, finished with a whisper of vanilla.',
    price: 129, category: 'Oriental', gender: 'unisex', fragrance_family: 'Oriental',
    top_notes: ['Bergamot', 'Pink Pepper', 'Cardamom'],
    heart_notes: ['Rose', 'Jasmine', 'Lavender'],
    base_notes: ['Oud', 'Amber', 'Vanilla', 'Musk'],
    longevity: '8–10 Hours', sillage: 'Strong', season: 'Autumn / Winter', occasion: 'Evening',
    rating: 4.9, stock: 30, image_url: '/images/perfume-01.jpg', is_featured: true
  },
  {
    slug: 'aurelia', name: 'AURELIA',
    description: 'A radiant bouquet of Bulgarian rose and jasmine, brightened by citrus and wrapped in creamy sandalwood.',
    price: 98, category: 'Floral', gender: 'women', fragrance_family: 'Floral',
    top_notes: ['Bergamot', 'Lemon', 'Neroli'],
    heart_notes: ['Bulgarian Rose', 'Jasmine', 'Peony'],
    base_notes: ['Sandalwood', 'Musk', 'White Amber'],
    longevity: '6–8 Hours', sillage: 'Moderate', season: 'Spring / Summer', occasion: 'Day',
    rating: 4.7, stock: 40, image_url: '/images/perfume-02.jpg', is_featured: true
  },
  {
    slug: 'velvet-oud', name: 'VELVET OUD',
    description: 'An opulent oud-led symphony with notes of leather, birch tar, and dark labdanum.',
    price: 245, category: 'Woody', gender: 'men', fragrance_family: 'Woody',
    top_notes: ['Bergamot', 'Cardamom', 'Saffron'],
    heart_notes: ['Oud', 'Leather', 'Patchouli'],
    base_notes: ['Vetiver', 'Amber', 'Musk'],
    longevity: '10+ Hours', sillage: 'Strong', season: 'Autumn / Winter', occasion: 'Evening / Formal',
    rating: 4.8, stock: 20, image_url: '/images/perfume-03.jpg', is_featured: true
  },
  {
    slug: 'eclat', name: 'ÉCLAT',
    description: 'A dazzling burst of bergamot, pink pepper and crystallized sugar — pure joy in a bottle.',
    price: 85, category: 'Fresh', gender: 'unisex', fragrance_family: 'Fresh',
    top_notes: ['Bergamot', 'Pink Pepper', 'Lemon'],
    heart_notes: ['Orange Blossom', 'Jasmine'],
    base_notes: ['White Musk', 'Vanilla'],
    longevity: '4–6 Hours', sillage: 'Moderate', season: 'Spring / Summer', occasion: 'Day',
    rating: 4.6, stock: 50, image_url: '/images/perfume-04.jpg', is_featured: false
  },
  {
    slug: 'midnight', name: 'MIDNIGHT',
    description: 'Dark, intoxicating, and utterly unforgettable — night-blooming jasmine under a veil of smoky incense.',
    price: 156, category: 'Floral', gender: 'women', fragrance_family: 'Floral Oriental',
    top_notes: ['Bergamot', 'Mandarin'],
    heart_notes: ['Night-blooming Jasmine', 'Tuberose'],
    base_notes: ['Incense', 'Labdanum', 'Vanilla'],
    longevity: '8–10 Hours', sillage: 'Strong', season: 'All', occasion: 'Evening',
    rating: 4.9, stock: 25, image_url: '/images/perfume-05.jpg', is_featured: false
  },
  {
    slug: 'amber-veil', name: 'AMBER VEIL',
    description: 'Warm amber, creamy vanilla, and soft benzoin swirl together in an embrace of comfort.',
    price: 115, category: 'Oriental', gender: 'unisex', fragrance_family: 'Oriental',
    top_notes: ['Bergamot', 'Cinnamon'],
    heart_notes: ['Rose', 'Geranium'],
    base_notes: ['Amber', 'Vanilla', 'Benzoin', 'Tonka'],
    longevity: '10+ Hours', sillage: 'Strong', season: 'Autumn / Winter', occasion: 'Evening',
    rating: 4.8, stock: 8, image_url: '/images/perfume-06.jpg', is_featured: false
  }
]