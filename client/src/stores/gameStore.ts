// client/src/stores/gameStore.ts
// Pinia 遊戲狀態管理

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  GameStatePayload,
  PublicPlayer,
  BingoCard,
  GameStatus,
  DanmakuMessage
} from '../../../shared/types/index.js'

export type GameView = 'home' | 'lobby' | 'game' | 'result'

export const useGameStore = defineStore('game', () => {
  // ========================================
  // State
  // ========================================

  /** 當前畫面 */
  const currentView = ref<GameView>('home')

  /** 玩家 ID */
  const playerId = ref<string | null>(null)

  /** 玩家名稱 */
  const playerName = ref<string>('')

  /** 賽局代碼 */
  const gameCode = ref<string | null>(null)

  /** 遊戲狀態 */
  const gameState = ref<GameStatePayload | null>(null)

  /** 我的賓果卡 */
  const myCard = ref<BingoCard | null>(null)

  /** 是否輪到我 */
  const isMyTurn = ref(false)

  /** 選號剩餘時間 */
  const turnTimeRemaining = ref<number | null>(null)

  /** 倒數秒數 */
  const countdown = ref<number | null>(null)

  /** 彈幕訊息列表 */
  const danmakuMessages = ref<DanmakuMessage[]>([])

  /** 錯誤訊息 */
  const errorMessage = ref<string | null>(null)

  /** 載入中 */
  const isLoading = ref(false)

  // ========================================
  // Getters
  // ========================================

  /** 當前玩家列表 */
  const players = computed<PublicPlayer[]>(() => {
    return gameState.value?.players ?? []
  })

  /** 我的玩家資訊 */
  const myPlayer = computed<PublicPlayer | undefined>(() => {
    return players.value.find(p => p.id === playerId.value)
  })

  /** 是否為房主 */
  const isHost = computed(() => {
    return gameState.value?.hostId === playerId.value
  })

  /** 遊戲狀態 */
  const status = computed<GameStatus | null>(() => {
    return gameState.value?.status ?? null
  })

  /** 已選號碼 */
  const selectedNumbers = computed<number[]>(() => {
    return gameState.value?.selectedNumbers ?? []
  })

  /** 當前輪到的玩家 */
  const currentTurnPlayer = computed<PublicPlayer | undefined>(() => {
    const turnId = gameState.value?.currentTurnPlayerId
    return turnId ? players.value.find(p => p.id === turnId) : undefined
  })

  /** 獲勝者 */
  const winner = computed<PublicPlayer | undefined>(() => {
    const winnerId = gameState.value?.winnerId
    return winnerId ? players.value.find(p => p.id === winnerId) : undefined
  })

  /** 是否所有人都準備好 */
  const allReady = computed(() => {
    if (players.value.length < 2) return false
    return players.value.every(p => p.isReady)
  })

  // ========================================
  // Actions
  // ========================================

  /** 設定玩家資訊 */
  function setPlayer(id: string, name: string) {
    playerId.value = id
    playerName.value = name
  }

  /** 設定賽局代碼 */
  function setGameCode(code: string) {
    gameCode.value = code
  }

  /** 更新遊戲狀態 */
  function updateGameState(state: GameStatePayload) {
    gameState.value = state
    countdown.value = state.countdown
    turnTimeRemaining.value = state.turnTimeRemaining

    // 更新是否輪到我
    isMyTurn.value = state.currentTurnPlayerId === playerId.value

    // 根據狀態切換畫面
    if (state.status === 'waiting' || state.status === 'countdown') {
      currentView.value = 'lobby'
    } else if (state.status === 'playing') {
      currentView.value = 'game'
    } else if (state.status === 'finished') {
      currentView.value = 'result'
    }
  }

  /** 設定我的賓果卡 */
  function setMyCard(card: BingoCard) {
    myCard.value = card
  }

  /** 標記號碼 */
  function markNumber(number: number) {
    if (!myCard.value) return

    for (let row = 0; row < 5; row++) {
      const gridRow = myCard.value.grid[row]
      const markedRow = myCard.value.marked[row]
      if (!gridRow || !markedRow) continue
      
      for (let col = 0; col < 5; col++) {
        if (gridRow[col] === number) {
          markedRow[col] = true
          return
        }
      }
    }
  }

  /** 新增彈幕訊息 */
  function addDanmaku(message: DanmakuMessage) {
    danmakuMessages.value.push(message)
    // 最多保留 50 則訊息
    if (danmakuMessages.value.length > 50) {
      danmakuMessages.value.shift()
    }
  }

  /** 移除彈幕訊息 */
  function removeDanmaku(messageId: string) {
    const index = danmakuMessages.value.findIndex(m => m.id === messageId)
    if (index !== -1) {
      danmakuMessages.value.splice(index, 1)
    }
  }

  /** 設定錯誤訊息 */
  function setError(message: string | null) {
    errorMessage.value = message
    if (message) {
      // 3 秒後自動清除
      setTimeout(() => {
        if (errorMessage.value === message) {
          errorMessage.value = null
        }
      }, 3000)
    }
  }

  /** 設定載入狀態 */
  function setLoading(loading: boolean) {
    isLoading.value = loading
  }

  /** 切換畫面 */
  function navigateTo(view: GameView) {
    currentView.value = view
  }

  /** 重設狀態（離開遊戲） */
  function reset() {
    currentView.value = 'home'
    playerId.value = null
    playerName.value = ''
    gameCode.value = null
    gameState.value = null
    myCard.value = null
    isMyTurn.value = false
    turnTimeRemaining.value = null
    countdown.value = null
    danmakuMessages.value = []
    errorMessage.value = null
    isLoading.value = false
  }

  return {
    // State
    currentView,
    playerId,
    playerName,
    gameCode,
    gameState,
    myCard,
    isMyTurn,
    turnTimeRemaining,
    countdown,
    danmakuMessages,
    errorMessage,
    isLoading,

    // Getters
    players,
    myPlayer,
    isHost,
    status,
    selectedNumbers,
    currentTurnPlayer,
    winner,
    allReady,

    // Actions
    setPlayer,
    setGameCode,
    updateGameState,
    setMyCard,
    markNumber,
    addDanmaku,
    removeDanmaku,
    setError,
    setLoading,
    navigateTo,
    reset
  }
})
