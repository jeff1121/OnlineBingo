// shared/types/events.ts
// Socket.io 事件類型定義

import type { BingoCard, DanmakuMessage, GameStatePayload, WinnerPayload } from './game.js'

// Re-export game types for consumers
export type { GameStatePayload, WinnerPayload, BingoCard, DanmakuMessage }

// ============================================
// Client → Server 事件
// ============================================

export interface CreateGameData {
  playerName: string
}

export type CreateGameResponse = {
  success: true
  gameCode: string
  playerId: string
} | {
  success: false
  error: string
}

export interface JoinGameData {
  gameCode: string
  playerName: string
}

export type JoinGameResponse = {
  success: true
  playerId: string
} | {
  success: false
  error: 'GAME_NOT_FOUND' | 'GAME_ALREADY_STARTED' | 'GAME_FULL' | 'INVALID_NAME'
}

export interface ReadyData {
  isReady: boolean
}

export type SimpleResponse = {
  success: true
} | {
  success: false
  error: string
}

export interface SelectNumberData {
  number: number
}

export type SelectNumberResponse = {
  success: true
} | {
  success: false
  error: 'NOT_YOUR_TURN' | 'NUMBER_ALREADY_SELECTED' | 'INVALID_NUMBER' | 'GAME_NOT_PLAYING' | 'NOT_IN_GAME' | 'GAME_NOT_FOUND' | 'PLAYER_NOT_FOUND'
}

export interface SendMessageData {
  content: string
}

export type SendMessageResponse = {
  success: true
  messageId: string
} | {
  success: false
  error: 'NOT_IN_GAME' | 'CONTENT_TOO_LONG' | 'RATE_LIMITED'
}

// ============================================
// Server → Client 事件 Payload
// ============================================

export interface NumberSelectedPayload {
  number: number
  selectedBy: string
  selectedByName: string
}

export interface YourTurnPayload {
  timeLimit: number
}

export interface TurnSkippedPayload {
  playerId: string
  playerName: string
  reason: 'timeout' | 'disconnected'
}

export interface PlayerJoinedPayload {
  playerId: string
  playerName: string
}

export interface PlayerLeftPayload {
  playerId: string
  playerName: string
  reason: 'left' | 'disconnected'
}

export interface GameError {
  code: string
  message: string
}

// ============================================
// 類型化 Socket.io 介面
// ============================================

export interface ClientToServerEvents {
  'game:create': (
    data: CreateGameData,
    callback: (response: CreateGameResponse) => void
  ) => void

  'game:join': (
    data: JoinGameData,
    callback: (response: JoinGameResponse) => void
  ) => void

  'player:ready': (
    data: ReadyData,
    callback: (response: SimpleResponse) => void
  ) => void

  'game:select-number': (
    data: SelectNumberData,
    callback: (response: SelectNumberResponse) => void
  ) => void

  'chat:send': (
    data: SendMessageData,
    callback: (response: SendMessageResponse) => void
  ) => void

  'game:leave': (
    callback: (response: SimpleResponse) => void
  ) => void
}

export interface ServerToClientEvents {
  'game:state': (state: GameStatePayload) => void
  'game:your-card': (card: BingoCard) => void
  'game:number-selected': (data: NumberSelectedPayload) => void
  'game:your-turn': (data: YourTurnPayload) => void
  'game:turn-skipped': (data: TurnSkippedPayload) => void
  'game:winner': (data: WinnerPayload) => void
  'chat:message': (message: DanmakuMessage) => void
  'player:joined': (data: PlayerJoinedPayload) => void
  'player:left': (data: PlayerLeftPayload) => void
  'game:error': (error: GameError) => void
}

export interface InterServerEvents {
  // 預留給伺服器間通訊
}

export interface SocketData {
  playerId: string
  gameCode: string | null
}
