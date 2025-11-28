// server/src/services/GameStore.ts
// 遊戲狀態記憶體儲存服務

import type { GameSession, Player, BingoCard, GameStatus } from '../../../shared/types/game.js'
import { generateBingoCard } from './BingoService.js'

/**
 * 遊戲狀態儲存服務
 * MVP 使用記憶體儲存，無需持久化
 */
class GameStore {
  /** 所有進行中的賽局 Map<gameCode, GameSession> */
  private games: Map<string, GameSession> = new Map()
  /** 玩家到賽局的映射 Map<playerId, gameCode> */
  private playerToGame: Map<string, string> = new Map()
  /** 倒數計時器 Map<gameCode, NodeJS.Timeout> */
  private countdownTimers: Map<string, NodeJS.Timeout> = new Map()
  /** 選號計時器 Map<gameCode, NodeJS.Timeout> */
  private turnTimers: Map<string, NodeJS.Timeout> = new Map()

  /**
   * 產生 6 位隨機賽局代碼
   */
  generateGameCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // 排除容易混淆的字元
    let code: string
    do {
      code = Array.from({ length: 6 }, () =>
        chars[Math.floor(Math.random() * chars.length)]
      ).join('')
    } while (this.games.has(code))
    return code
  }

  /**
   * 創建新賽局
   */
  createGame(hostId: string, hostName: string): GameSession {
    const code = this.generateGameCode()
    const now = Date.now()

    const host: Player = {
      id: hostId,
      name: this.ensureUniqueName(code, hostName),
      isReady: false,
      isConnected: true,
      card: { grid: [], marked: [] }, // 遊戲開始時才產生
      lineCount: 0,
      joinedAt: now
    }

    const game: GameSession = {
      code,
      status: 'waiting' as GameStatus,
      hostId,
      players: [host],
      selectedNumbers: [],
      currentTurnPlayerId: null,
      winnerId: null,
      createdAt: now,
      startedAt: null,
      endedAt: null
    }

    this.games.set(code, game)
    this.playerToGame.set(hostId, code)

    return game
  }

  /**
   * 取得賽局
   */
  getGame(code: string): GameSession | undefined {
    return this.games.get(code)
  }

  /**
   * 根據玩家 ID 取得其所在賽局
   */
  getGameByPlayerId(playerId: string): GameSession | undefined {
    const code = this.playerToGame.get(playerId)
    return code ? this.games.get(code) : undefined
  }

  /**
   * 確保玩家名稱在賽局內唯一
   */
  ensureUniqueName(gameCode: string, name: string): string {
    const game = this.games.get(gameCode)
    if (!game) return name

    const existingNames = new Set(game.players.map(p => p.name))
    if (!existingNames.has(name)) return name

    let counter = 2
    let uniqueName = `${name}_${counter}`
    while (existingNames.has(uniqueName)) {
      counter++
      uniqueName = `${name}_${counter}`
    }
    return uniqueName
  }

  /**
   * 加入賽局
   */
  addPlayer(code: string, playerId: string, playerName: string): Player | null {
    const game = this.games.get(code)
    if (!game) return null
    if (game.status !== 'waiting') return null
    if (game.players.length >= 10) return null

    const uniqueName = this.ensureUniqueName(code, playerName)
    const player: Player = {
      id: playerId,
      name: uniqueName,
      isReady: false,
      isConnected: true,
      card: { grid: [], marked: [] },
      lineCount: 0,
      joinedAt: Date.now()
    }

    game.players.push(player)
    this.playerToGame.set(playerId, code)

    return player
  }

  /**
   * 移除玩家
   */
  removePlayer(code: string, playerId: string): boolean {
    const game = this.games.get(code)
    if (!game) return false

    const index = game.players.findIndex(p => p.id === playerId)
    if (index === -1) return false

    game.players.splice(index, 1)
    this.playerToGame.delete(playerId)

    // 如果沒有玩家了，刪除賽局
    if (game.players.length === 0) {
      this.deleteGame(code)
    }

    return true
  }

  /**
   * 更新玩家狀態
   */
  updatePlayer(code: string, playerId: string, updates: Partial<Player>): Player | null {
    const game = this.games.get(code)
    if (!game) return null

    const player = game.players.find(p => p.id === playerId)
    if (!player) return null

    Object.assign(player, updates)
    return player
  }

  /**
   * 取得賽局中的玩家
   */
  getPlayer(code: string, playerId: string): Player | undefined {
    const game = this.games.get(code)
    return game?.players.find(p => p.id === playerId)
  }

  /**
   * 檢查是否所有玩家都準備好
   */
  checkAllReady(code: string): boolean {
    const game = this.games.get(code)
    if (!game) return false
    if (game.players.length < 2) return false
    return game.players.every(p => p.isReady && p.isConnected)
  }

  /**
   * 開始倒數計時
   */
  startCountdown(code: string, callback: () => void): void {
    this.clearCountdown(code)
    const game = this.games.get(code)
    if (!game) return

    game.status = 'countdown' as GameStatus

    const timer = setTimeout(() => {
      this.countdownTimers.delete(code)
      callback()
    }, 5000)

    this.countdownTimers.set(code, timer)
  }

  /**
   * 取消倒數計時
   */
  clearCountdown(code: string): void {
    const timer = this.countdownTimers.get(code)
    if (timer) {
      clearTimeout(timer)
      this.countdownTimers.delete(code)
    }

    const game = this.games.get(code)
    if (game && game.status === 'countdown') {
      game.status = 'waiting' as GameStatus
    }
  }

  /**
   * 開始遊戲
   */
  startGame(code: string): GameSession | null {
    const game = this.games.get(code)
    if (!game) return null

    game.status = 'playing' as GameStatus
    game.startedAt = Date.now()

    // 為每位玩家產生賓果卡
    for (const player of game.players) {
      player.card = generateBingoCard()
    }

    // 隨機選擇起始玩家
    const randomIndex = Math.floor(Math.random() * game.players.length)
    game.currentTurnPlayerId = game.players[randomIndex].id

    return game
  }

  /**
   * 取得下一位玩家
   */
  getNextPlayer(code: string): Player | null {
    const game = this.games.get(code)
    if (!game || !game.currentTurnPlayerId) return null

    const connectedPlayers = game.players.filter(p => p.isConnected)
    if (connectedPlayers.length === 0) return null

    const currentIndex = connectedPlayers.findIndex(p => p.id === game.currentTurnPlayerId)
    const nextIndex = (currentIndex + 1) % connectedPlayers.length
    return connectedPlayers[nextIndex]
  }

  /**
   * 更新當前回合玩家
   */
  updateCurrentTurn(code: string, playerId: string): void {
    const game = this.games.get(code)
    if (game) {
      game.currentTurnPlayerId = playerId
    }
  }

  /**
   * 新增已選號碼
   */
  addSelectedNumber(code: string, number: number): boolean {
    const game = this.games.get(code)
    if (!game) return false
    if (game.selectedNumbers.includes(number)) return false

    game.selectedNumbers.push(number)
    return true
  }

  /**
   * 標記所有玩家卡片上的號碼
   */
  markNumberOnAllCards(code: string, number: number): void {
    const game = this.games.get(code)
    if (!game) return

    for (const player of game.players) {
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 5; col++) {
          if (player.card.grid[row]?.[col] === number) {
            player.card.marked[row][col] = true
          }
        }
      }
    }
  }

  /**
   * 設定選號計時器
   */
  setTurnTimer(code: string, callback: () => void, timeout: number = 30000): void {
    this.clearTurnTimer(code)
    const timer = setTimeout(() => {
      this.turnTimers.delete(code)
      callback()
    }, timeout)
    this.turnTimers.set(code, timer)
  }

  /**
   * 清除選號計時器
   */
  clearTurnTimer(code: string): void {
    const timer = this.turnTimers.get(code)
    if (timer) {
      clearTimeout(timer)
      this.turnTimers.delete(code)
    }
  }

  /**
   * 設定獲勝者
   */
  setWinner(code: string, winnerId: string): void {
    const game = this.games.get(code)
    if (game) {
      game.winnerId = winnerId
      game.status = 'finished' as GameStatus
      game.endedAt = Date.now()
      this.clearTurnTimer(code)

      // 5 分鐘後自動刪除賽局
      setTimeout(() => {
        this.deleteGame(code)
      }, 5 * 60 * 1000)
    }
  }

  /**
   * 刪除賽局
   */
  deleteGame(code: string): void {
    const game = this.games.get(code)
    if (game) {
      // 清除所有玩家映射
      for (const player of game.players) {
        this.playerToGame.delete(player.id)
      }
      // 清除計時器
      this.clearCountdown(code)
      this.clearTurnTimer(code)
      // 刪除賽局
      this.games.delete(code)
    }
  }

  /**
   * 取得線上玩家數量
   */
  getConnectedPlayerCount(code: string): number {
    const game = this.games.get(code)
    return game?.players.filter(p => p.isConnected).length ?? 0
  }
}

// 單例模式
export const gameStore = new GameStore()
