// client/src/composables/usePhaser.ts
// Phaser.js 遊戲引擎整合 composable

import { ref, onMounted, onUnmounted, type Ref } from 'vue'
import Phaser from 'phaser'

/**
 * Phaser.js 整合 composable
 * 將 Phaser 遊戲實例嵌入 Vue 元件中
 */
export function usePhaser(config: Phaser.Types.Core.GameConfig) {
  const gameContainer: Ref<HTMLDivElement | null> = ref(null)
  const game: Ref<Phaser.Game | null> = ref(null)
  const isReady = ref(false)

  /**
   * 初始化 Phaser 遊戲
   */
  function initGame(): void {
    if (!gameContainer.value) {
      console.error('Phaser container not found')
      return
    }

    if (game.value) {
      console.warn('Phaser game already initialized')
      return
    }

    const fullConfig: Phaser.Types.Core.GameConfig = {
      ...config,
      parent: gameContainer.value,
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        ...config.scale
      }
    }

    game.value = new Phaser.Game(fullConfig)

    // 等待遊戲就緒
    game.value.events.once('ready', () => {
      isReady.value = true
      console.log('🎮 Phaser game ready')
    })
  }

  /**
   * 銷毀 Phaser 遊戲
   */
  function destroyGame(): void {
    if (game.value) {
      game.value.destroy(true)
      game.value = null
      isReady.value = false
      console.log('🎮 Phaser game destroyed')
    }
  }

  /**
   * 取得當前場景
   */
  function getScene<T extends Phaser.Scene>(key: string): T | null {
    if (!game.value) return null
    return game.value.scene.getScene(key) as T | null
  }

  /**
   * 切換場景
   */
  function startScene(key: string, data?: object): void {
    if (game.value) {
      game.value.scene.start(key, data)
    }
  }

  /**
   * 暫停遊戲
   */
  function pause(): void {
    if (game.value) {
      game.value.pause()
    }
  }

  /**
   * 恢復遊戲
   */
  function resume(): void {
    if (game.value) {
      game.value.resume()
    }
  }

  onMounted(() => {
    // 延遲初始化，確保 DOM 已渲染
    setTimeout(() => {
      initGame()
    }, 0)
  })

  onUnmounted(() => {
    destroyGame()
  })

  return {
    gameContainer,
    game,
    isReady,
    initGame,
    destroyGame,
    getScene,
    startScene,
    pause,
    resume
  }
}
