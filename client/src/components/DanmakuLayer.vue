<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const messages = computed(() => {
  return gameStore.danmakuMessages.map((msg, index) => ({
    ...msg,
    // 隨機垂直位置，避免重疊
    top: 10 + (index % 10) * 40
  }))
})
</script>

<template>
  <div class="absolute inset-0 pointer-events-none overflow-hidden">
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="danmaku text-white text-lg font-semibold"
      :style="{ top: msg.top + 'px' }"
    >
      <span class="text-bingo-accent">{{ msg.senderName }}:</span>
      {{ msg.content }}
    </div>
  </div>
</template>
