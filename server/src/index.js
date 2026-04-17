/**
 * USMonteil Starter — Point d'entrée backend
 * Express + Prisma + JWT
 */

import express from 'express'
import cors from 'cors'
import rateLimit from 'express-rate-limit'
import authRoutes from './routes/auth.js'

const app = express()
const PORT = process.env.PORT || 3001

// ─── Middlewares ──────────────────────────────────────────────────────────────

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())

app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 100
}))

// ─── Routes ───────────────────────────────────────────────────────────────────

app.use('/api/auth', authRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok' }))

// ─── Démarrage ────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`[server] Démarré sur le port ${PORT}`)
})
