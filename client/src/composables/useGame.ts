// client/src/composables/useGame.ts
// 遊戲操作 composable

import { useSocket } from './useSocket'
import { useGameStore } from '../stores/gameStore'
import type {
  CreateGameResponse,
  JoinGameResponse,
  SimpleResponse,
  SelectNumberResponse,
  SendMessageResponse
} from '../../../shared/types/events.js'

/**
 * 遊戲操作 composable
 * 封裝所有與遊戲相關的 Socket 操作
 */
export function useGame() {
  const { emit } = useSocket()
  const gameStore = useGameStore()

  /**
   * 創建新賽局
   */
  async function createGame(playerName: string): Promise<CreateGameResponse> {
    return new Promise((resolve) => {
      gameStore.setLoading(true)

      emit('game:create', { playerName }, (response) => {
        gameStore.setLoading(false)

        if (response.success) {
          gameStore.setPlayer(response.playerId, playerName)
          gameStore.setGameCode(response.gameCode)
          gameStore.navigateTo('lobby')
        } else {
          gameStore.setError(response.error)
        }

        resolve(response)
      })
    })
  }

  /**
   * 加入現有賽局
   */
  async function joinGame(gameCode: string, playerName: string): Promise<JoinGameResponse> {
    return new Promise((resolve) => {
      gameStore.setLoading(true)

      emit('game:join', { gameCode, playerName }, (response) => {
        gameStore.setLoading(false)

        if (response.success) {
          gameStore.setPlayer(response.playerId, playerName)
          gameStore.setGameCode(gameCode)
          gameStore.navigateTo('lobby')
        } else {
          const errorMessages: Record<string, string> = {
            'GAME_NOT_FOUND': '找不到此賽局',
            'GAME_ALREADY_STARTED': '賽局已開始，無法加入',
            'GAME_FULL': '賽局人數已滿',
            'INVALID_NAME': '名稱格式不正確'
          }
          gameStore.setError(errorMessages[response.error] || response.error)
        }

        resolve(response)
      })
    })
  }

  /**
   * 切換準備狀態
   */
  async function toggleReady(isReady: boolean): Promise<SimpleResponse> {
    return new Promise((resolve) => {
      emit('player:ready', { isReady }, (response) => {
        if (!response.success) {
          gameStore.setError(response.error)
        }
        resolve(response)
      })
    })
  }

  /**
   * 選擇號碼
   */
  async function selectNumber(number: number): Promise<SelectNumberResponse> {
    return new Promise((resolve) => {
      emit('game:select-number', { number }, (response) => {
        if (!response.success) {
          const errorMessages: Record<string, string> = {
            'NOT_YOUR_TURN': '還沒輪到你',
            'NUMBER_ALREADY_SELECTED': '這個號碼已被選過',
            'INVALID_NUMBER': '無效的號碼',
            'GAME_NOT_PLAYING': '遊戲尚未開始'
          }
          gameStore.setError(errorMessages[response.error] || response.error)
        }
        resolve(response)
      })
    })
  }

  /**
   * 發送彈幕訊息
   */
  async function sendMessage(content: string): Promise<SendMessageResponse> {
    return new Promise((resolve) => {
      emit('chat:send', { content }, (response) => {
        if (!response.success) {
          const errorMessages: Record<string, string> = {
            'NOT_IN_GAME': '你不在遊戲中',
            'CONTENT_TOO_LONG': '訊息太長',
            'RATE_LIMITED': '發送太頻繁'
          }
          gameStore.setError(errorMessages[response.error] || response.error)
        }
        resolve(response)
      })
    })
  }

  /**
   * 離開賽局
   */
  async function leaveGame(): Promise<SimpleResponse> {
    return new Promise((resolve) => {
      emit('game:leave', (response) => {
        gameStore.reset()
        resolve(response)
      })
    })
  }

  return {
    createGame,
    joinGame,
    toggleReady,
    selectNumber,
    sendMessage,
    leaveGame
  }
}
