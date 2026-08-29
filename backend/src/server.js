import { config } from './config/env.js'
import { createApp } from './app.js'
import { connectDB } from './config/db.js'

connectDB()
const app = createApp()

app.listen(config.port, () => {
  console.log(`🚀 Perfume API listening on port ${config.port}`)
  console.log(`   Health: http://localhost:${config.port}/api/health`)
})