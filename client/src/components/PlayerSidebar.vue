<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const players = computed(() => {
  return [...gameStore.players].sort((a, b) => b.lineCount - a.lineCount)
})
</script>

<template>
  <div class="w-64 bg-black/40 p-4 overflow-y-auto">
    <h2 class="text-lg font-bold text-white mb-4">🏆 連線排行</h2>

    <div class="space-y-2">
      <div
        v-for="(player, index) in players"
        :key="player.id"
        class="flex items-center justify-between p-3 rounded-lg"
        :class="[
          player.id === gameStore.playerId
            ? 'bg-bingo-primary/30 border border-bingo-primary/50'
            : 'bg-white/5'
        ]"
      >
        <div class="flex items-center gap-2">
          <span class="text-white/60 text-sm w-5">
            {{ index + 1 }}.
          </span>
          <div
            class="w-2 h-2 rounded-full"
            :class="player.isConnected ? 'bg-green-500' : 'bg-gray-500'"
          ></div>
          <span
            class="text-white text-sm truncate max-w-[100px]"
            :title="player.name"
          >
            {{ player.name }}
          </span>
        </div>

        <div class="flex items-center gap-1">
          <span class="text-bingo-accent font-bold text-lg">
            {{ player.lineCount }}
          </span>
          <span class="text-white/40 text-xs">線</span>
        </div>
      </div>
    </div>

    <!-- 已選號碼 -->
    <div class="mt-6">
      <h3 class="text-sm font-semibold text-white/60 mb-2">已選號碼</h3>
      <div class="flex flex-wrap gap-1">
        <span
          v-for="num in gameStore.selectedNumbers"
          :key="num"
          class="w-7 h-7 bg-white/10 rounded text-white text-xs flex items-center justify-center"
        >
          {{ num }}
        </span>
      </div>
    </div>
  </div>
</template>
