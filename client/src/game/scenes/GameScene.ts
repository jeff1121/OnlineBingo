// client/src/game/scenes/GameScene.ts
// 主遊戲場景

import Phaser from 'phaser'
import { BingoCardObject } from '../objects/BingoCardObject'
import type { BingoCard } from '../../../../shared/types/game.js'

export default class GameScene extends Phaser.Scene {
  private bingoCard: BingoCardObject | null = null
  private turnIndicator: Phaser.GameObjects.Text | null = null
  private _isMyTurn: boolean = false
  private soundsLoaded: boolean = false

  constructor() {
    super({ key: 'GameScene' })
  }

  preload(): void {
    // Load sound effects (placeholder implementation)
    // Note: Add actual sound files to client/src/assets/sounds/
    try {
      // Web Audio API placeholder sounds
      this.load.audio('select', [])
      this.load.audio('line', [])
      this.load.audio('win', [])
      this.soundsLoaded = true
    } catch (error) {
      console.warn('Sound loading failed, continuing without audio:', error)
      this.soundsLoaded = false
    }
  }

  create(): void {
    const { width, height } = this.cameras.main

    // 建立賓果卡容器（置中）
    this.bingoCard = new BingoCardObject(this, width / 2, height / 2)

    // 輪到你的提示（初始隱藏）
    this.turnIndicator = this.add.text(width / 2, 30, '🎯 輪到你選號！', {
      fontSize: '24px',
      fontFamily: 'Arial, sans-serif',
      color: '#F59E0B',
      fontStyle: 'bold'
    })
    this.turnIndicator.setOrigin(0.5)
    this.turnIndicator.setVisible(false)

    // 添加閃爍動畫
    this.tweens.add({
      targets: this.turnIndicator,
      alpha: { from: 1, to: 0.5 },
      duration: 500,
      yoyo: true,
      repeat: -1
    })
  }

  /**
   * 更新賓果卡（從 Vue 調用）
   */
  updateCard(card: BingoCard): void {
    if (!this.bingoCard) {
      // 如果還沒有卡片，建立新卡片
      const { width, height } = this.cameras.main
      this.bingoCard = new BingoCardObject(this, width / 2, height / 2)
    }

    // 檢查是否為空卡片（遊戲開始前）
    if (card.grid.length === 0) {
      return
    }

    // 檢查卡片是否已建立
    if (this.bingoCard['cells']?.length === 0) {
      this.bingoCard.createCard(card)
    } else {
      this.bingoCard.updateCard(card)
    }
  }

  /**
   * 更新已選號碼（從 Vue 調用）
   */
  updateSelectedNumbers(numbers: number[]): void {
    this.bingoCard?.updateSelectedNumbers(numbers)
    
    // 播放選號音效
    this.playSound('select')
  }

  /**
   * 設定是否輪到我（從 Vue 調用）
   */
  setMyTurn(isMyTurn: boolean): void {
    this._isMyTurn = isMyTurn
    this.bingoCard?.setMyTurn(isMyTurn)
    this.turnIndicator?.setVisible(isMyTurn)

    // 輪到我時的視覺效果
    if (isMyTurn) {
      this.cameras.main.flash(500, 79, 70, 229, false) // 紫色閃爍
    }
  }

  /**
   * 播放連線完成音效
   */
  playLineCompleteSound(): void {
    this.playSound('line')
  }

  /**
   * 播放獲勝音效
   */
  playWinSound(): void {
    this.playSound('win')
  }

  /**
   * 播放音效（安全播放，處理錯誤）
   */
  private playSound(key: string): void {
    if (!this.soundsLoaded) return
    
    try {
      // 檢查音效是否存在
      if (this.sound.get(key)) {
        this.sound.play(key, { volume: 0.5 })
      } else {
        // 創建簡單的 beep 音效作為 fallback
        this.createBeepSound(key)
      }
    } catch (error) {
      console.warn(`Failed to play sound ${key}:`, error)
    }
  }

  /**
   * 創建簡單的 beep 音效（Web Audio API）
   */
  private createBeepSound(type: string): void {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      // 不同音效使用不同頻率
      switch (type) {
        case 'select':
          oscillator.frequency.value = 440 // A4
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
          break
        case 'line':
          oscillator.frequency.value = 660 // E5
          gainNode.gain.setValueAtTime(0.2, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3)
          break
        case 'win':
          oscillator.frequency.value = 880 // A5
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
          break
        default:
          oscillator.frequency.value = 220 // A3
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime)
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1)
      }

      oscillator.type = 'sine'
      oscillator.start()
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.warn('Web Audio API not available:', error)
    }
  }

  get isMyTurn(): boolean {
    return this._isMyTurn
  }
}
