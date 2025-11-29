// client/src/game/objects/Cell.ts
// 賓果卡格子遊戲物件

import Phaser from 'phaser'
import { BINGO_CONFIG } from '../config'

export class Cell extends Phaser.GameObjects.Container {
  private background: Phaser.GameObjects.Rectangle
  private numberText: Phaser.GameObjects.Text
  private _number: number
  private _isMarked: boolean = false
  private _isFirstTap: boolean = false
  private _hasLineHighlight: boolean = false
  private lastTapTime: number = 0
  private canInteract: boolean = false

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    number: number
  ) {
    super(scene, x, y)

    this._number = number
    const { CELL_SIZE, COLORS } = BINGO_CONFIG

    // 背景
    this.background = scene.add.rectangle(0, 0, CELL_SIZE, CELL_SIZE, COLORS.CELL_BG)
    this.background.setStrokeStyle(2, 0x404060)
    this.add(this.background)

    // 數字文字
    this.numberText = scene.add.text(0, 0, String(number), {
      fontSize: '32px',
      fontFamily: 'Arial, sans-serif',
      color: COLORS.TEXT_NORMAL,
      fontStyle: 'bold'
    })
    this.numberText.setOrigin(0.5)
    this.add(this.numberText)

    // 設定互動
    this.setSize(CELL_SIZE, CELL_SIZE)
    this.setInteractive({ useHandCursor: true })

    // 事件監聽
    this.on('pointerover', this.onPointerOver, this)
    this.on('pointerout', this.onPointerOut, this)
    this.on('pointerdown', this.onPointerDown, this)

    scene.add.existing(this)
  }

  get number(): number {
    return this._number
  }

  get isMarked(): boolean {
    return this._isMarked
  }

  get hasLineHighlight(): boolean {
    return this._hasLineHighlight
  }

  /**
   * 設定是否可互動（只有輪到自己時才能點擊）
   */
  setCanInteract(canInteract: boolean): void {
    this.canInteract = canInteract
    if (canInteract && !this._isMarked) {
      this.background.setStrokeStyle(3, 0x4F46E5)
    } else if (!this._isMarked) {
      this.background.setStrokeStyle(2, 0x404060)
    }
  }

  /**
   * 標記此格子
   */
  mark(): void {
    if (this._isMarked) return

    this._isMarked = true
    this._isFirstTap = false

    // 動畫效果
    this.scene.tweens.add({
      targets: this.background,
      scaleX: 1.1,
      scaleY: 1.1,
      duration: 100,
      yoyo: true,
      onComplete: () => {
        this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_MARKED)
        this.background.setStrokeStyle(2, 0x6366f1)
      }
    })
  }

  /**
   * 高亮連線完成的格子
   */
  highlightLine(): void {
    if (this._hasLineHighlight) return
    
    this._hasLineHighlight = true
    this.background.setFillStyle(BINGO_CONFIG.COLORS.LINE_COMPLETE)
    this.background.setStrokeStyle(3, 0x34d399)
  }

  /**
   * 重設為第一次點擊狀態
   */
  private setFirstTap(): void {
    if (this._isMarked) return

    this._isFirstTap = true
    this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_FIRST_TAP)

    // 1 秒後重設
    this.scene.time.delayedCall(1000, () => {
      if (this._isFirstTap && !this._isMarked) {
        this._isFirstTap = false
        this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_BG)
      }
    })
  }

  private onPointerOver(): void {
    if (this._isMarked || !this.canInteract) return
    this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_HOVER)
  }

  private onPointerOut(): void {
    if (this._isMarked) return
    if (this._isFirstTap) {
      this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_FIRST_TAP)
    } else {
      this.background.setFillStyle(BINGO_CONFIG.COLORS.CELL_BG)
    }
  }

  private onPointerDown(): void {
    if (this._isMarked || !this.canInteract) return

    const now = Date.now()
    const timeDiff = now - this.lastTapTime

    if (timeDiff < BINGO_CONFIG.DOUBLE_TAP_DELAY && this._isFirstTap) {
      // 雙點擊確認選號
      this._isFirstTap = false
      this.emitSelectNumber()
    } else {
      // 第一次點擊
      this.setFirstTap()
    }

    this.lastTapTime = now
  }

  private emitSelectNumber(): void {
    // 發送自定義事件到 Vue
    window.dispatchEvent(new CustomEvent('bingo:select-number', {
      detail: { number: this._number }
    }))
  }
}
