<script setup lang="ts">
import { ref } from 'vue'

defineProps<{
  submitLabel?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  submit: [name: string]
}>()

const playerName = ref('')
const error = ref('')

function validateName(): boolean {
  const name = playerName.value.trim()
  
  if (!name) {
    error.value = '請輸入你的名稱'
    return false
  }
  
  if (name.length > 20) {
    error.value = '名稱不能超過 20 個字元'
    return false
  }
  
  error.value = ''
  return true
}

function handleSubmit() {
  if (validateName()) {
    emit('submit', playerName.value.trim())
  }
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div>
      <label class="block text-white/80 text-sm mb-2">你的名稱</label>
      <input
        v-model="playerName"
        type="text"
        placeholder="輸入你的名稱"
        class="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        maxlength="20"
        :disabled="loading"
        @input="error = ''"
      />
      <p v-if="error" class="text-red-400 text-sm mt-1">{{ error }}</p>
      <p class="text-white/40 text-xs mt-1">{{ playerName.length }}/20 字元</p>
    </div>

    <button
      type="submit"
      class="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl w-full"
      :disabled="loading || !playerName.trim()"
    >
      <span v-if="loading" class="inline-flex items-center">
        <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
        </svg>
        處理中...
      </span>
      <span v-else>{{ submitLabel || '確認' }}</span>
    </button>
  </form>
</template>
