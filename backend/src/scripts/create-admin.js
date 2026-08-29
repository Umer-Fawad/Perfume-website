// Create the initial admin account using values from .env
import bcrypt from 'bcryptjs'
import { supabase } from '../config/db.js'
import { config } from '../config/env.js'

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@maisonaurelie.com').toLowerCase().trim()
  const password = process.env.ADMIN_PASSWORD || 'ChangeMe123!'
  const name = 'Admin'

  const password_hash = await bcrypt.hash(password, config.bcryptRounds)

  const { data, error } = await supabase
    .from('users')
    .upsert({ name, email, password_hash, role: 'admin' }, { onConflict: 'email' })
    .select('id, name, email, role, created_at')
    .single()

  if (error) {
    console.error('Failed to create admin:', error.message)
    process.exitCode = 1
    return
  }

  console.log('✅ Admin account ready')
  console.log('   Email:', data.email)
  console.log('   Role :', data.role)
  console.log('   (Password set via ADMIN_PASSWORD in .env — never displayed in production logs).')
}

main()