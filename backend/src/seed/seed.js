import { supabase } from '../config/db.js'
import { PRODUCTS } from './products.js'
import { EXTRA_PRODUCTS } from './extra-products.js'

async function main() {
  const all = [...PRODUCTS, ...EXTRA_PRODUCTS]
  console.log(`🔄 Seeding ${all.length} products...`)
  for (const p of all) {
    const { error } = await supabase.from('products').upsert(p, { onConflict: 'slug' })
    if (error) console.error(`  ✗ ${p.slug}: ${error.message}`)
    else console.log(`  ✓ ${p.slug}`)
  }
  console.log('✅ Seed complete')
}

main().catch((e) => {
  console.error('Seed failed:', e.message)
  process.exitCode = 1
})