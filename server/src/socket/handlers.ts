// server/src/socket/handlers.ts
// Socket.io 事件處理器

import type { Server, Socket } from 'socket.io'
import type {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData,
  CreateGameData,
  JoinGameData,
  ReadyData,
  SelectNumberData,
  SendMessageData,
  GameStatePayload
} from '../../../shared/types/events.js'
import type { PublicPlayer, GameSession, Player } from '../../../shared/types/game.js'
import { gameStore } from '../services/GameStore.js'
import { calculateLines, isValidNumber } from '../services/BingoService.js'
import { v4 as uuidv4 } from 'uuid'

type TypedServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>

const TURN_TIMEOUT = 30000 // 30 秒選號超時

/**
 * 轉換為公開玩家資訊（不含私人賓果卡）
 */
function toPublicPlayer(player: Player): PublicPlayer {
  return {
    id: player.id,
    name: player.name,
    isReady: player.isReady,
    isConnected: player.isConnected,
    lineCount: player.lineCount
  }
}

/**
 * 建立遊戲狀態廣播 Payload
 */
function buildGameStatePayload(game: GameSession, countdown: number | null = null, turnTimeRemaining: number | null = null): GameStatePayload {
  return {
    code: game.code,
    status: game.status,
    hostId: game.hostId,
    players: game.players.map(toPublicPlayer),
    selectedNumbers: game.selectedNumbers,
    currentTurnPlayerId: game.currentTurnPlayerId,
    winnerId: game.winnerId,
    countdown,
    turnTimeRemaining
  }
}

/**
 * 廣播遊戲狀態到房間所有玩家
 */
function broadcastGameState(io: TypedServer, gameCode: string, countdown: number | null = null): void {
  const game = gameStore.getGame(gameCode)
  if (!game) return

  const payload = buildGameStatePayload(game, countdown)
  io.to(gameCode).emit('game:state', payload)
}

/**
 * 更新所有玩家的連線數
 */
function updateAllLineCounts(gameCode: string): void {
  const game = gameStore.getGame(gameCode)
  if (!game) return

  for (const player of game.players) {
    player.lineCount = calculateLines(player.card)
  }
}

/**
 * 檢查是否有玩家獲勝
 */
function checkWinner(gameCode: string): Player | null {
  const game = gameStore.getGame(gameCode)
  if (!game) return null

  // 5 條連線即獲勝
  const winner = game.players.find(p => p.lineCount >= 5)
  return winner ?? null
}

/**
 * 開始選號計時器
 */
function startTurnTimer(io: TypedServer, gameCode: string): void {
  gameStore.setTurnTimer(gameCode, () => {
    const game = gameStore.getGame(gameCode)
    if (!game || game.status !== 'playing') return

    const currentPlayer = game.players.find(p => p.id === game.currentTurnPlayerId)
    if (currentPlayer) {
      // 通知回合被跳過
      io.to(gameCode).emit('game:turn-skipped', {
        playerId: currentPlayer.id,
        playerName: currentPlayer.name,
        reason: 'timeout'
      })
    }

    // 換下一位玩家
    advanceToNextTurn(io, gameCode)
  }, TURN_TIMEOUT)
}

/**
 * 換到下一位玩家
 */
function advanceToNextTurn(io: TypedServer, gameCode: string): void {
  const nextPlayer = gameStore.getNextPlayer(gameCode)
  if (!nextPlayer) return

  gameStore.updateCurrentTurn(gameCode, nextPlayer.id)
  broadcastGameState(io, gameCode)

  // 通知下一位玩家
  const socket = findSocketByPlayerId(io, nextPlayer.id)
  if (socket) {
    socket.emit('game:your-turn', { timeLimit: TURN_TIMEOUT / 1000 })
  }

  // 重設計時器
  startTurnTimer(io, gameCode)
}

/**
 * 根據玩家 ID 找到對應的 Socket
 */
function findSocketByPlayerId(io: TypedServer, playerId: string): TypedSocket | undefined {
  const sockets = io.sockets.sockets
  for (const [, socket] of sockets) {
    if (socket.data.playerId === playerId) {
      return socket
    }
  }
  return undefined
}

/**
 * 註冊所有 Socket 事件處理器
 */
export function registerSocketHandlers(io: TypedServer): void {
  io.on('connection', (socket: TypedSocket) => {
    console.log(`Client connected: ${socket.id}`)

    // 初始化 socket data
    socket.data.playerId = socket.id
    socket.data.gameCode = null

    // ========================================
    // game:create - 創建新賽局
    // ========================================
    socket.on('game:create', (data: CreateGameData, callback) => {
      const { playerName } = data

      // 驗證名稱
      if (!playerName || playerName.trim().length === 0 || playerName.length > 20) {
        callback({ success: false, error: 'INVALID_NAME' })
        return
      }

      const game = gameStore.createGame(socket.id, playerName.trim())
      socket.join(game.code)
      socket.data.gameCode = game.code

      callback({
        success: true,
        gameCode: game.code,
        playerId: socket.id
      })

      broadcastGameState(io, game.code)
    })

    // ========================================
    // game:join - 加入現有賽局
    // ========================================
    socket.on('game:join', (data: JoinGameData, callback) => {
      const { gameCode, playerName } = data

      // 驗證名稱
      if (!playerName || playerName.trim().length === 0 || playerName.length > 20) {
        callback({ success: false, error: 'INVALID_NAME' })
        return
      }

      const game = gameStore.getGame(gameCode)
      if (!game) {
        callback({ success: false, error: 'GAME_NOT_FOUND' })
        return
      }

      if (game.status !== 'waiting') {
        callback({ success: false, error: 'GAME_ALREADY_STARTED' })
        return
      }

      if (game.players.length >= 10) {
        callback({ success: false, error: 'GAME_FULL' })
        return
      }

      const player = gameStore.addPlayer(gameCode, socket.id, playerName.trim())
      if (!player) {
        callback({ success: false, error: 'GAME_NOT_FOUND' })
        return
      }

      socket.join(gameCode)
      socket.data.gameCode = gameCode

      // 通知其他玩家有人加入
      socket.to(gameCode).emit('player:joined', {
        playerId: player.id,
        playerName: player.name
      })

      callback({
        success: true,
        playerId: socket.id
      })

      broadcastGameState(io, gameCode)
    })

    // ========================================
    // player:ready - 切換準備狀態
    // ========================================
    socket.on('player:ready', (data: ReadyData, callback) => {
      const gameCode = socket.data.gameCode
      if (!gameCode) {
        callback({ success: false, error: 'NOT_IN_GAME' })
        return
      }

      const game = gameStore.getGame(gameCode)
      if (!game) {
        callback({ success: false, error: 'GAME_NOT_FOUND' })
        return
      }

      if (game.status !== 'waiting' && game.status !== 'countdown') {
        callback({ success: false, error: 'GAME_ALREADY_STARTED' })
        return
      }

      gameStore.updatePlayer(gameCode, socket.id, { isReady: data.isReady })

      // 如果取消準備，停止倒數
      if (!data.isReady && game.status === 'countdown') {
        gameStore.clearCountdown(gameCode)
      }

      callback({ success: true })

      // 檢查是否所有人都準備好了
      if (gameStore.checkAllReady(gameCode)) {
        // 開始 5 秒倒數
        gameStore.startCountdown(gameCode, () => {
          // 倒數結束，開始遊戲
          const startedGame = gameStore.startGame(gameCode)
          if (!startedGame) return

          // 發送每位玩家的私人賓果卡
          for (const player of startedGame.players) {
            const playerSocket = findSocketByPlayerId(io, player.id)
            if (playerSocket) {
              playerSocket.emit('game:your-card', player.card)
            }
          }

          // 廣播遊戲狀態
          broadcastGameState(io, gameCode)

          // 通知第一位玩家輪到他
          const currentPlayer = startedGame.players.find(p => p.id === startedGame.currentTurnPlayerId)
          if (currentPlayer) {
            const currentSocket = findSocketByPlayerId(io, currentPlayer.id)
            if (currentSocket) {
              currentSocket.emit('game:your-turn', { timeLimit: TURN_TIMEOUT / 1000 })
            }
          }

          // 開始選號計時器
          startTurnTimer(io, gameCode)
        })

        // 立即廣播 countdown 狀態
        broadcastGameState(io, gameCode, 5)
      } else {
        broadcastGameState(io, gameCode)
      }
    })

    // ========================================
    // game:select-number - 選擇號碼
    // ========================================
    socket.on('game:select-number', (data: SelectNumberData, callback) => {
      const gameCode = socket.data.gameCode
      if (!gameCode) {
        callback({ success: false, error: 'NOT_IN_GAME' })
        return
      }

      const game = gameStore.getGame(gameCode)
      if (!game) {
        callback({ success: false, error: 'GAME_NOT_FOUND' })
        return
      }

      if (game.status !== 'playing') {
        callback({ success: false, error: 'GAME_NOT_PLAYING' })
        return
      }

      if (game.currentTurnPlayerId !== socket.id) {
        callback({ success: false, error: 'NOT_YOUR_TURN' })
        return
      }

      if (!isValidNumber(data.number)) {
        callback({ success: false, error: 'INVALID_NUMBER' })
        return
      }

      if (game.selectedNumbers.includes(data.number)) {
        callback({ success: false, error: 'NUMBER_ALREADY_SELECTED' })
        return
      }

      // 清除計時器
      gameStore.clearTurnTimer(gameCode)

      // 新增已選號碼
      gameStore.addSelectedNumber(gameCode, data.number)

      // 標記所有玩家卡片
      gameStore.markNumberOnAllCards(gameCode, data.number)

      // 更新連線數
      updateAllLineCounts(gameCode)

      const player = gameStore.getPlayer(gameCode, socket.id)
      if (!player) {
        callback({ success: false, error: 'PLAYER_NOT_FOUND' })
        return
      }

      callback({ success: true })

      // 廣播號碼被選中
      io.to(gameCode).emit('game:number-selected', {
        number: data.number,
        selectedBy: socket.id,
        selectedByName: player.name
      })

      // 檢查是否有獲勝者
      const winner = checkWinner(gameCode)
      if (winner) {
        gameStore.setWinner(gameCode, winner.id)

        // 廣播獲勝訊息
        const updatedGame = gameStore.getGame(gameCode)
        if (updatedGame) {
          io.to(gameCode).emit('game:winner', {
            winnerId: winner.id,
            winnerName: winner.name,
            lineCount: winner.lineCount,
            finalScores: updatedGame.players
              .map(p => ({
                playerId: p.id,
                playerName: p.name,
                lineCount: p.lineCount
              }))
              .sort((a, b) => b.lineCount - a.lineCount)
          })
        }

        broadcastGameState(io, gameCode)
        return
      }

      // 換下一位玩家
      advanceToNextTurn(io, gameCode)
    })

    // ========================================
    // chat:send - 發送彈幕訊息
    // ========================================
    socket.on('chat:send', (data: SendMessageData, callback) => {
      const gameCode = socket.data.gameCode
      if (!gameCode) {
        callback({ success: false, error: 'NOT_IN_GAME' })
        return
      }

      if (!data.content || data.content.length === 0 || data.content.length > 50) {
        callback({ success: false, error: 'CONTENT_TOO_LONG' })
        return
      }

      const player = gameStore.getPlayer(gameCode, socket.id)
      if (!player) {
        callback({ success: false, error: 'NOT_IN_GAME' })
        return
      }

      const messageId = uuidv4()

      // 廣播彈幕訊息
      io.to(gameCode).emit('chat:message', {
        id: messageId,
        gameCode,
        senderId: socket.id,
        senderName: player.name,
        content: data.content,
        timestamp: Date.now()
      })

      callback({ success: true, messageId })
    })

    // ========================================
    // game:leave - 主動離開賽局
    // ========================================
    socket.on('game:leave', (callback) => {
      const gameCode = socket.data.gameCode
      if (!gameCode) {
        callback({ success: true })
        return
      }

      handlePlayerLeave(io, socket, 'left')
      callback({ success: true })
    })

    // ========================================
    // disconnect - 斷線處理
    // ========================================
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`)
      handlePlayerLeave(io, socket, 'disconnected')
    })
  })
}

/**
 * 處理玩家離開（主動或斷線）
 */
function handlePlayerLeave(io: TypedServer, socket: TypedSocket, reason: 'left' | 'disconnected'): void {
  const gameCode = socket.data.gameCode
  if (!gameCode) return

  const game = gameStore.getGame(gameCode)
  if (!game) return

  const player = gameStore.getPlayer(gameCode, socket.id)
  if (!player) return

  // 通知其他玩家
  socket.to(gameCode).emit('player:left', {
    playerId: socket.id,
    playerName: player.name,
    reason
  })

  socket.leave(gameCode)
  socket.data.gameCode = null

  if (game.status === 'waiting' || game.status === 'countdown') {
    // 等待室：直接移除玩家
    gameStore.removePlayer(gameCode, socket.id)
    gameStore.clearCountdown(gameCode)
  } else if (game.status === 'playing') {
    // 遊戲中：標記為斷線
    gameStore.updatePlayer(gameCode, socket.id, { isConnected: false })

    // 如果輪到這位玩家，跳過回合
    if (game.currentTurnPlayerId === socket.id) {
      io.to(gameCode).emit('game:turn-skipped', {
        playerId: socket.id,
        playerName: player.name,
        reason: 'disconnected'
      })
      advanceToNextTurn(io, gameCode)
    }

    // 檢查是否只剩一人
    const connectedCount = gameStore.getConnectedPlayerCount(gameCode)
    if (connectedCount <= 1) {
      const remainingPlayer = game.players.find(p => p.isConnected)
      if (remainingPlayer) {
        gameStore.setWinner(gameCode, remainingPlayer.id)
        io.to(gameCode).emit('game:winner', {
          winnerId: remainingPlayer.id,
          winnerName: remainingPlayer.name,
          lineCount: remainingPlayer.lineCount,
          finalScores: game.players
            .map(p => ({
              playerId: p.id,
              playerName: p.name,
              lineCount: p.lineCount
            }))
            .sort((a, b) => b.lineCount - a.lineCount)
        })
      }
    }
  }

  broadcastGameState(io, gameCode)
}
