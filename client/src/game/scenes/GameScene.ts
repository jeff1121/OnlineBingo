// client/src/game/scenes/GameScene.ts
// 主遊戲場景

import Phaser from 'phaser'
import { BingoCardObject } from '../objects/BingoCardObject'
import type { BingoCard } from '@shared/types/game'

export default class GameScene extends Phaser.Scene {
  private bingoCard: BingoCardObject | null = null
  private turnIndicator: Phaser.GameObjects.Text | null = null
  private _isMyTurn: boolean = false

  constructor() {
    super({ key: 'GameScene' })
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

  get isMyTurn(): boolean {
    return this._isMyTurn
  }
}
