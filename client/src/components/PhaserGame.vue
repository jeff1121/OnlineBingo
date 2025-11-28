<script setup lang="ts">
import { usePhaser } from '../composables/usePhaser'
import { useGameStore } from '../stores/gameStore'
import { useGame } from '../composables/useGame'
import { watch, onMounted } from 'vue'
import GameScene from '../game/scenes/GameScene'

const gameStore = useGameStore()
const { selectNumber } = useGame()

// Phaser 配置
const { gameContainer, game, isReady } = usePhaser({
  type: Phaser.AUTO,
  width: 600,
  height: 600,
  backgroundColor: '#1a1a2e',
  scene: [GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
})

// 監聽卡片變化，更新 Phaser 場景
watch(() => gameStore.myCard, (card) => {
  if (!card || !game.value) return
  
  const scene = game.value.scene.getScene('GameScene') as GameScene
  if (scene) {
    scene.updateCard(card)
  }
}, { deep: true })

// 監聽選號事件
watch(() => gameStore.selectedNumbers, (numbers) => {
  if (!game.value) return
  
  const scene = game.value.scene.getScene('GameScene') as GameScene
  if (scene) {
    scene.updateSelectedNumbers(numbers)
  }
}, { deep: true })

// 監聽輪到我
watch(() => gameStore.isMyTurn, (isMyTurn) => {
  if (!game.value) return
  
  const scene = game.value.scene.getScene('GameScene') as GameScene
  if (scene) {
    scene.setMyTurn(isMyTurn)
  }
})

// 處理選號事件
onMounted(() => {
  // 使用自定義事件從 Phaser 接收選號
  window.addEventListener('bingo:select-number', ((event: CustomEvent<{ number: number }>) => {
    if (gameStore.isMyTurn) {
      selectNumber(event.detail.number)
    }
  }) as EventListener)
})
</script>

<template>
  <div class="w-full h-full flex items-center justify-center bg-slate-900/50">
    <div ref="gameContainer" class="phaser-container"></div>
    
    <div v-if="!isReady" class="absolute inset-0 flex items-center justify-center">
      <div class="text-white text-lg">載入遊戲中...</div>
    </div>
  </div>
</template>

<style scoped>
.phaser-container {
  width: 100%;
  height: 100%;
  max-width: 600px;
  max-height: 600px;
}
</style>
