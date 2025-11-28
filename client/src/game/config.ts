// client/src/game/config.ts
// Phaser 遊戲配置

import Phaser from 'phaser'
import GameScene from './scenes/GameScene'

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 600,
  height: 600,
  backgroundColor: '#1a1a2e',
  parent: 'phaser-container',
  scene: [GameScene],
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    antialias: true,
    pixelArt: false
  }
}

// 遊戲常數
export const BINGO_CONFIG = {
  // 卡片設定
  CARD_SIZE: 500,
  CELL_SIZE: 90,
  CELL_GAP: 10,
  CARD_PADDING: 50,

  // 顏色
  COLORS: {
    CELL_BG: 0x2d2d44,
    CELL_HOVER: 0x3d3d5c,
    CELL_MARKED: 0x4F46E5,
    CELL_FIRST_TAP: 0x6366f1,
    TEXT_NORMAL: '#ffffff',
    TEXT_MARKED: '#ffffff',
    LINE_COMPLETE: 0x10B981
  },

  // 動畫
  DOUBLE_TAP_DELAY: 300, // 雙點擊間隔（毫秒）
  ANIMATION_DURATION: 200
}
