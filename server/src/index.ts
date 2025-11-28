// server/src/index.ts
// Express + Socket.io 入口

import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
} from '../../shared/types/events.js'
import { registerSocketHandlers } from './socket/handlers.js'

const app = express()

// CORS 設定
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))

app.use(express.json())

// 健康檢查端點
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

const httpServer = createServer(app)

// 建立類型化的 Socket.io Server
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  },
  pingTimeout: 60000,
  pingInterval: 25000
})

// 註冊 Socket 事件處理器
registerSocketHandlers(io)

const PORT = process.env.PORT || 3000

httpServer.listen(PORT, () => {
  console.log(`🎯 Bingo Server running on http://localhost:${PORT}`)
  console.log(`📡 WebSocket ready for connections`)
})
