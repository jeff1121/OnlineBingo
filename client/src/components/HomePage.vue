<script setup lang="ts">
import { ref } from 'vue'
import { useGame } from '../composables/useGame'
import { useGameStore } from '../stores/gameStore'
import NameInput from './NameInput.vue'

const gameStore = useGameStore()
const { createGame, joinGame } = useGame()

type Mode = 'select' | 'create' | 'join'

const mode = ref<Mode>('select')
const gameCodeInput = ref('')

function handleModeSelect(selectedMode: Mode) {
  mode.value = selectedMode
}

async function handleCreateGame(playerName: string) {
  await createGame(playerName)
}

async function handleJoinGame(playerName: string) {
  if (!gameCodeInput.value.trim()) {
    gameStore.setError('請輸入賽局代碼')
    return
  }
  await joinGame(gameCodeInput.value.trim().toUpperCase(), playerName)
}

function goBack() {
  mode.value = 'select'
  gameCodeInput.value = ''
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="card-container max-w-md w-full">
      <!-- 標題 -->
      <div class="text-center mb-8">
        <h1 class="text-4xl font-bold text-white mb-2">🎯 賓果遊戲</h1>
        <p class="text-white/60">線上多人即時互動</p>
      </div>

      <!-- 選擇模式 -->
      <div v-if="mode === 'select'" class="space-y-4">
        <button
          @click="handleModeSelect('create')"
          class="btn-primary w-full text-lg"
          :disabled="gameStore.isLoading"
        >
          🎮 創建新賽局
        </button>

        <button
          @click="handleModeSelect('join')"
          class="btn-secondary w-full text-lg"
          :disabled="gameStore.isLoading"
        >
          🚀 加入賽局
        </button>
      </div>

      <!-- 創建賽局 -->
      <div v-else-if="mode === 'create'" class="space-y-4">
        <h2 class="text-xl font-semibold text-white text-center mb-4">創建新賽局</h2>
        
        <NameInput
          @submit="handleCreateGame"
          submitLabel="創建賽局"
          :loading="gameStore.isLoading"
        />

        <button
          @click="goBack"
          class="w-full text-white/60 hover:text-white py-2 transition-colors"
        >
          ← 返回
        </button>
      </div>

      <!-- 加入賽局 -->
      <div v-else-if="mode === 'join'" class="space-y-4">
        <h2 class="text-xl font-semibold text-white text-center mb-4">加入賽局</h2>

        <div>
          <label class="block text-white/80 text-sm mb-2">賽局代碼</label>
          <input
            v-model="gameCodeInput"
            type="text"
            placeholder="輸入 6 位代碼"
            class="input-field uppercase tracking-widest text-center text-xl"
            maxlength="6"
            @input="gameCodeInput = gameCodeInput.toUpperCase()"
          />
        </div>

        <NameInput
          @submit="handleJoinGame"
          submitLabel="加入賽局"
          :loading="gameStore.isLoading"
        />

        <button
          @click="goBack"
          class="w-full text-white/60 hover:text-white py-2 transition-colors"
        >
          ← 返回
        </button>
      </div>
    </div>
  </div>
</template>
