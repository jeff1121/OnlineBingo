<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useGame } from '../composables/useGame'
import ReadyButton from './ReadyButton.vue'
import Countdown from './Countdown.vue'

const gameStore = useGameStore()
const { leaveGame } = useGame()

const players = computed(() => gameStore.players)
const gameCode = computed(() => gameStore.gameCode)
const isCountdown = computed(() => gameStore.status === 'countdown')
const countdown = computed(() => gameStore.countdown)

async function handleLeave() {
  if (confirm('確定要離開賽局嗎？')) {
    await leaveGame()
  }
}

function copyGameCode() {
  if (gameCode.value) {
    navigator.clipboard.writeText(gameCode.value)
    gameStore.setError('已複製賽局代碼！')
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col p-4">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <button
        @click="handleLeave"
        class="text-white/60 hover:text-white transition-colors"
      >
        ← 離開
      </button>
      <h1 class="text-xl font-bold text-white">等待室</h1>
      <div class="w-16"></div>
    </div>

    <!-- 賽局代碼 -->
    <div class="card-container text-center mb-6">
      <p class="text-white/60 text-sm mb-2">賽局代碼</p>
      <button
        @click="copyGameCode"
        class="text-3xl font-mono font-bold text-bingo-accent tracking-widest hover:text-yellow-300 transition-colors"
        title="點擊複製"
      >
        {{ gameCode }}
      </button>
      <p class="text-white/40 text-xs mt-2">點擊複製代碼分享給朋友</p>
    </div>

    <!-- 倒數計時 -->
    <Countdown v-if="isCountdown" :seconds="countdown || 5" class="mb-6" />

    <!-- 玩家列表 -->
    <div class="card-container flex-1 mb-6">
      <h2 class="text-lg font-semibold text-white mb-4">
        玩家 ({{ players.length }}/10)
      </h2>

      <div class="space-y-3">
        <div
          v-for="player in players"
          :key="player.id"
          class="flex items-center justify-between p-3 rounded-lg"
          :class="[
            player.id === gameStore.playerId 
              ? 'bg-bingo-primary/30 border border-bingo-primary/50' 
              : 'bg-white/5'
          ]"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-3 h-3 rounded-full"
              :class="player.isConnected ? 'bg-green-500' : 'bg-gray-500'"
            ></div>
            <span class="text-white font-medium">
              {{ player.name }}
              <span v-if="player.id === gameStore.playerId" class="text-bingo-accent text-sm">
                (你)
              </span>
              <span v-if="player.id === gameStore.gameState?.hostId" class="text-yellow-400 text-sm">
                👑
              </span>
            </span>
          </div>

          <span
            v-if="player.isReady"
            class="text-bingo-secondary font-semibold text-sm"
          >
            ✓ Ready
          </span>
          <span v-else class="text-white/40 text-sm">等待中...</span>
        </div>
      </div>

      <p v-if="players.length < 2" class="text-center text-white/40 mt-4">
        需要至少 2 位玩家才能開始
      </p>
    </div>

    <!-- Ready 按鈕 -->
    <ReadyButton />
  </div>
</template>
