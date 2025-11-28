<script setup lang="ts">
import { ref, watch, onUnmounted } from 'vue'

const props = defineProps<{
  seconds: number
}>()

const currentSeconds = ref(props.seconds)
let timer: ReturnType<typeof setInterval> | null = null

watch(() => props.seconds, (newVal) => {
  currentSeconds.value = newVal
  startTimer()
}, { immediate: true })

function startTimer() {
  if (timer) clearInterval(timer)
  
  timer = setInterval(() => {
    if (currentSeconds.value > 0) {
      currentSeconds.value--
    } else {
      if (timer) clearInterval(timer)
    }
  }, 1000)
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="card-container text-center py-8">
    <p class="text-white/60 text-sm mb-2">全員準備完成！遊戲即將開始</p>
    <div class="text-6xl font-bold text-bingo-accent animate-pulse">
      {{ currentSeconds }}
    </div>
    <p class="text-white/40 text-sm mt-2">取消準備可停止倒數</p>
  </div>
</template>
