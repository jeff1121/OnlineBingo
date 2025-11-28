<script setup lang="ts">
import { computed, ref } from 'vue'
import { useGameStore } from '../stores/gameStore'
import PlayerSidebar from './PlayerSidebar.vue'
import PhaserGame from './PhaserGame.vue'
import DanmakuLayer from './DanmakuLayer.vue'
import DanmakuInput from './DanmakuInput.vue'

const gameStore = useGameStore()

const currentTurnPlayer = computed(() => gameStore.currentTurnPlayer)
const isMyTurn = computed(() => gameStore.isMyTurn)
const showSidebar = ref(false) // Mobile sidebar toggle
</script>

<template>
  <div class="min-h-screen flex flex-col lg:flex-row">
    <!-- 主遊戲區域 -->
    <div class="flex-1 flex flex-col relative order-2 lg:order-1">
      <!-- 頂部狀態欄 -->
      <div class="bg-black/30 p-3 sm:p-4 flex justify-between items-center">
        <div class="text-white text-sm sm:text-base">
          <span v-if="isMyTurn" class="text-bingo-accent font-bold animate-pulse">
            🎯 輪到你選號！
          </span>
          <span v-else-if="currentTurnPlayer">
            等待 <span class="text-bingo-secondary font-semibold">{{ currentTurnPlayer.name }}</span> 選號...
          </span>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-white/60 text-xs sm:text-sm">
            已選 {{ gameStore.selectedNumbers.length }}/25
          </span>
          <!-- Mobile sidebar toggle -->
          <button 
            class="lg:hidden p-2 text-white/60 hover:text-white"
            @click="showSidebar = !showSidebar"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Phaser 遊戲區域 -->
      <div class="flex-1 relative min-h-[300px] sm:min-h-[400px]">
        <PhaserGame />
        
        <!-- 彈幕層 -->
        <DanmakuLayer />
      </div>

      <!-- 彈幕輸入 -->
      <DanmakuInput />
    </div>

    <!-- 右側玩家列表 (Desktop) -->
    <div class="hidden lg:block order-3">
      <PlayerSidebar />
    </div>

    <!-- Mobile 玩家列表 (Slide-over) -->
    <div 
      v-if="showSidebar"
      class="lg:hidden fixed inset-0 z-40"
      @click="showSidebar = false"
    >
      <div class="absolute inset-0 bg-black/50" />
      <div 
        class="absolute right-0 top-0 h-full w-64 bg-slate-800"
        @click.stop
      >
        <div class="p-4 flex justify-between items-center border-b border-white/10">
          <span class="text-white font-bold">玩家列表</span>
          <button @click="showSidebar = false" class="text-white/60 hover:text-white">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <PlayerSidebar />
      </div>
    </div>

    <!-- Mobile: Player count indicator at top -->
    <div class="lg:hidden order-1 bg-slate-800/80 px-4 py-2 flex justify-between items-center text-sm">
      <span class="text-white/60">賽局代碼: <span class="text-bingo-secondary font-mono">{{ gameStore.gameCode }}</span></span>
      <button 
        @click="showSidebar = true"
        class="text-white/60 hover:text-white flex items-center gap-1"
      >
        <span>{{ gameStore.players.length }} 位玩家</span>
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>
