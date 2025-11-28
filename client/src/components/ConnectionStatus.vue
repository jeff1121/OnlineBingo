<script setup lang="ts">
import { useSocket } from '../composables/useSocket'

const { isConnected, connectionError } = useSocket()
</script>

<template>
  <div 
    v-if="!isConnected"
    class="fixed bottom-4 left-4 z-50 flex items-center gap-2 px-4 py-2 rounded-lg bg-yellow-500/90 text-yellow-900 font-medium shadow-lg"
  >
    <div class="relative">
      <div class="w-2 h-2 bg-yellow-900 rounded-full animate-pulse" />
    </div>
    <span>{{ connectionError || '連線中斷，正在重新連線...' }}</span>
  </div>

  <div 
    v-else
    class="hidden"
  >
    <!-- 連線正常時隱藏 -->
  </div>
</template>
