<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useGame } from '../composables/useGame'

const gameStore = useGameStore()
const { leaveGame } = useGame()

const winner = computed(() => gameStore.winner)
const players = computed(() => {
  return [...gameStore.players].sort((a, b) => b.lineCount - a.lineCount)
})
const isWinner = computed(() => winner.value?.id === gameStore.playerId)

async function handlePlayAgain() {
  await leaveGame()
}
</script>

<template>
  <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
    <div class="card-container max-w-md w-full text-center">
      <!-- 勝利標題 -->
      <div class="mb-6">
        <div class="text-6xl mb-4">🎉</div>
        <h1 class="text-3xl font-bold text-white mb-2">
          <span v-if="isWinner" class="text-amber-400">你贏了！</span>
          <span v-else>遊戲結束</span>
        </h1>
        <p v-if="winner" class="text-white/60">
          獲勝者：
          <span class="text-emerald-500 font-semibold">{{ winner.name }}</span>
          （{{ winner.lineCount }} 連線）
        </p>
      </div>

      <!-- 排名列表 -->
      <div class="mb-6">
        <h2 class="text-sm font-semibold text-white/60 mb-3">最終排名</h2>
        <div class="space-y-2">
          <div
            v-for="(player, index) in players"
            :key="player.id"
            class="flex items-center justify-between p-3 rounded-lg"
            :class="[
              index === 0 ? 'bg-yellow-500/20 border border-yellow-500/50' :
              player.id === gameStore.playerId ? 'bg-indigo-600/20' : 'bg-white/5'
            ]"
          >
            <div class="flex items-center gap-3">
              <span class="text-xl">
                {{ index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.` }}
              </span>
              <span class="text-white">
                {{ player.name }}
                <span v-if="player.id === gameStore.playerId" class="text-amber-400 text-sm">(你)</span>
              </span>
            </div>
            <span class="text-amber-400 font-bold">{{ player.lineCount }} 線</span>
          </div>
        </div>
      </div>

      <!-- 操作按鈕 -->
      <button
        @click="handlePlayAgain"
        class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl w-full"
      >
        回到首頁
      </button>
    </div>
  </div>
</template>
