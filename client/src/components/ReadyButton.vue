<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'
import { useGame } from '../composables/useGame'

const gameStore = useGameStore()
const { toggleReady } = useGame()

const myPlayer = computed(() => gameStore.myPlayer)
const isReady = computed(() => myPlayer.value?.isReady ?? false)
const canReady = computed(() => gameStore.players.length >= 2)

async function handleToggleReady() {
  await toggleReady(!isReady.value)
}
</script>

<template>
  <button
    @click="handleToggleReady"
    class="w-full py-4 rounded-xl font-bold text-lg transition-all duration-300"
    :class="[
      isReady
        ? 'bg-gray-600 hover:bg-gray-700 text-white'
        : 'bg-bingo-secondary hover:bg-emerald-600 text-white animate-pulse-slow',
      !canReady && 'opacity-50 cursor-not-allowed'
    ]"
    :disabled="!canReady"
  >
    <span v-if="isReady">✗ 取消準備</span>
    <span v-else>✓ 我準備好了</span>
  </button>

  <p v-if="!canReady" class="text-center text-white/40 text-sm mt-2">
    等待更多玩家加入...
  </p>
</template>
