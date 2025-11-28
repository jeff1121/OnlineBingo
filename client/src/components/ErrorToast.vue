<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/gameStore'

const gameStore = useGameStore()

const error = computed(() => gameStore.errorMessage)
</script>

<template>
  <Transition name="toast">
    <div
      v-if="error"
      class="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
    >
      <div class="bg-red-500/90 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
        <span class="text-lg">⚠️</span>
        <span>{{ error }}</span>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 20px);
}
</style>
