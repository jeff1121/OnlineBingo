<script setup lang="ts">
import { ref } from 'vue'
import { useGame } from '../composables/useGame'

const { sendMessage } = useGame()

const message = ref('')
const isSending = ref(false)

async function handleSend() {
  const content = message.value.trim()
  if (!content || isSending.value) return
  
  isSending.value = true
  await sendMessage(content)
  message.value = ''
  isSending.value = false
}
</script>

<template>
  <div class="bg-black/30 p-3 flex gap-2">
    <input
      v-model="message"
      type="text"
      placeholder="發送彈幕訊息..."
      class="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-bingo-primary"
      maxlength="50"
      :disabled="isSending"
      @keyup.enter="handleSend"
    />
    <button
      @click="handleSend"
      class="px-4 py-2 bg-bingo-primary hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
      :disabled="!message.trim() || isSending"
    >
      發送
    </button>
  </div>
</template>
