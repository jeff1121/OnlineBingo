// shared/types/game.ts
// 遊戲狀態和實體類型定義

/**
 * 遊戲狀態
 */
export const GameStatus = {
  WAITING: 'waiting',      // 等待室，等待玩家加入
  COUNTDOWN: 'countdown',  // 全員 Ready，倒數中
  PLAYING: 'playing',      // 遊戲進行中
  FINISHED: 'finished'     // 遊戲結束
} as const

export type GameStatus = typeof GameStatus[keyof typeof GameStatus]

/**
 * 賓果卡
 */
export interface BingoCard {
  /** 5x5 數字陣列，數字 1-25 隨機排列 */
  grid: number[][]
  /** 5x5 標記陣列，已選號碼為 true */
  marked: boolean[][]
}

/**
 * 玩家
 */
export interface Player {
  /** 唯一識別碼（Socket ID） */
  id: string
  /** 顯示名稱（1-20 字元） */
  name: string
  /** 是否已準備 */
  isReady: boolean
  /** 是否在線 */
  isConnected: boolean
  /** 玩家的賓果卡 */
  card: BingoCard
  /** 已完成的連線數 */
  lineCount: number
  /** 加入時間戳 */
  joinedAt: number
}

/**
 * 公開玩家資訊（不含私人賓果卡）
 */
export interface PublicPlayer {
  id: string
  name: string
  isReady: boolean
  isConnected: boolean
  lineCount: number
}

/**
 * 遊戲賽局
 */
export interface GameSession {
  /** 6 位大寫字母賽局代碼 */
  code: string
  /** 賽局狀態 */
  status: GameStatus
  /** 創建者的 Player ID */
  hostId: string
  /** 賽局中的所有玩家 */
  players: Player[]
  /** 已被選過的號碼（1-25） */
  selectedNumbers: number[]
  /** 當前輪到選號的玩家 ID */
  currentTurnPlayerId: string | null
  /** 獲勝者的 Player ID */
  winnerId: string | null
  /** 創建時間戳（Unix ms） */
  createdAt: number
  /** 開始時間戳 */
  startedAt: number | null
  /** 結束時間戳 */
  endedAt: number | null
}

/**
 * 彈幕訊息
 */
export interface DanmakuMessage {
  /** 訊息唯一識別碼（UUID） */
  id: string
  /** 所屬賽局代碼 */
  gameCode: string
  /** 發送者 Player ID */
  senderId: string
  /** 發送者顯示名稱 */
  senderName: string
  /** 訊息內容（1-50 字元） */
  content: string
  /** 發送時間戳（Unix ms） */
  timestamp: number
}

/**
 * 遊戲狀態廣播 Payload（公開資訊）
 */
export interface GameStatePayload {
  code: string
  status: GameStatus
  hostId: string
  players: PublicPlayer[]
  selectedNumbers: number[]
  currentTurnPlayerId: string | null
  winnerId: string | null
  /** 倒數秒數（僅 countdown 狀態） */
  countdown: number | null
  /** 選號剩餘秒數（僅 playing 狀態） */
  turnTimeRemaining: number | null
}

/**
 * 勝利資訊 Payload
 */
export interface WinnerPayload {
  winnerId: string
  winnerName: string
  lineCount: number
  finalScores: Array<{
    playerId: string
    playerName: string
    lineCount: number
  }>
}
