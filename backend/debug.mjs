import { createApp } from './app.js'
import { connectDB } from './config/db.js'
import { config } from './config/env.js'
import { writeFileSync } from 'node:fs'
;(async () => {
  try {
    await connectDB()
    const app = createApp()
    app.listen(config.port, () => {
      writeFileSync('startup.log', `OK port ${config.port}`)
      console.log(`[ok] Perfume API on port ${config.port}`)
    })
  } catch (e) {
    writeFileSync('startup-err.log', e.stack || String(e))
  }
})().catch((e) => {
  writeFileSync('startup-err.log', e.stack || String(e))
})