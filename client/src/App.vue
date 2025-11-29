<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useGameStore } from './stores/gameStore'
import { useSocket } from './composables/useSocket'
import HomePage from './components/HomePage.vue'
import Lobby from './components/Lobby.vue'
import GameView from './components/GameView.vue'
import WinnerModal from './components/WinnerModal.vue'
import ErrorToast from './components/ErrorToast.vue'
import ConnectionStatus from './components/ConnectionStatus.vue'
import type { GameStatePayload, BingoCard, NumberSelectedPayload, DanmakuMessage, GameError } from '../../shared/types/index.js'

const gameStore = useGameStore()
const { connect, on, off } = useSocket()

onMounted(() => {
  console.log('App mounted, connecting to server...')
  
  // 確保 Socket 連線
  connect()

  // 監聽遊戲狀態更新
  on('game:state', (state: GameStatePayload) => {
    gameStore.updateGameState(state)
  })

  // 監聽我的賓果卡
  on('game:your-card', (card: BingoCard) => {
    gameStore.setMyCard(card)
  })

  // 監聽號碼被選中
  on('game:number-selected', (data: NumberSelectedPayload) => {
    gameStore.markNumber(data.number)
  })

  // 監聽輪到我
  on('game:your-turn', () => {
    // 由 gameStore.updateGameState 處理
  })

  // 監聽彈幕訊息
  on('chat:message', (message: DanmakuMessage) => {
    gameStore.addDanmaku(message)
  })

  // 監聽錯誤
  on('game:error', (error: GameError) => {
    gameStore.setError(error.message)
  })
})

onUnmounted(() => {
  off('game:state')
  off('game:your-card')
  off('game:number-selected')
  off('game:your-turn')
  off('chat:message')
  off('game:error')
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
    <!-- 首頁 -->
    <HomePage v-if="gameStore.currentView === 'home'" />

    <!-- 等待室 -->
    <Lobby v-else-if="gameStore.currentView === 'lobby'" />

    <!-- 遊戲畫面 -->
    <GameView v-else-if="gameStore.currentView === 'game'" />

    <!-- 結果畫面（使用 Modal 覆蓋在 GameView 上） -->
    <template v-if="gameStore.currentView === 'result'">
      <GameView />
      <WinnerModal />
    </template>

    <!-- 錯誤提示 -->
    <ErrorToast />
    
    <!-- 連線狀態指示器 -->
    <ConnectionStatus />
  </div>
</template>

<style scoped>
/* App-level styles handled by Tailwind */
</style>
