// client/src/game/objects/BingoCardObject.ts
// 賓果卡遊戲物件

import Phaser from 'phaser'
import { Cell } from './Cell'
import { BINGO_CONFIG } from '../config'
import type { BingoCard } from '../../../../shared/types/game.js'

export class BingoCardObject extends Phaser.GameObjects.Container {
  private cells: Cell[][] = []

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y)
    scene.add.existing(this)
  }

  /**
   * 根據賓果卡資料建立格子
   */
  createCard(card: BingoCard): void {
    this.clearCells()

    const { CELL_SIZE, CELL_GAP } = BINGO_CONFIG
    const startX = -(CELL_SIZE * 2.5 + CELL_GAP * 2)
    const startY = -(CELL_SIZE * 2.5 + CELL_GAP * 2)

    for (let row = 0; row < 5; row++) {
      this.cells[row] = []
      const gridRow = card.grid[row]
      const markedRow = card.marked[row]
      
      if (!gridRow || !markedRow) continue
      
      for (let col = 0; col < 5; col++) {
        const number = gridRow[col]
        if (number === undefined) continue
        
        const cellX = startX + col * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2
        const cellY = startY + row * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2

        const cell = new Cell(this.scene, cellX, cellY, number)
        this.cells[row]![col] = cell
        this.add(cell)

        // 如果已標記，顯示標記狀態
        if (markedRow[col]) {
          cell.mark()
        }
      }
    }
  }

  /**
   * 更新卡片標記狀態
   */
  updateCard(card: BingoCard): void {
    for (let row = 0; row < 5; row++) {
      const markedRow = card.marked[row]
      if (!markedRow) continue
      
      for (let col = 0; col < 5; col++) {
        const cell = this.cells[row]?.[col]
        if (cell && markedRow[col] && !cell.isMarked) {
          cell.mark()
        }
      }
    }

    // 檢查並高亮完成的連線
    this.highlightCompletedLines(card)
  }

  /**
   * 更新已選號碼（標記對應格子）
   */
  updateSelectedNumbers(selectedNumbers: number[]): void {
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const cell = this.cells[row]?.[col]
        if (cell && selectedNumbers.includes(cell.number) && !cell.isMarked) {
          cell.mark()
        }
      }
    }
  }

  /**
   * 設定是否輪到我（控制互動性）
   */
  setMyTurn(isMyTurn: boolean): void {
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const cell = this.cells[row]?.[col]
        if (cell) {
          cell.setCanInteract(isMyTurn)
        }
      }
    }
  }

  /**
   * 高亮完成的連線
   */
  private highlightCompletedLines(card: BingoCard): void {
    const { marked } = card
    let hasNewLines = false

    // 檢查橫列
    for (let row = 0; row < 5; row++) {
      const markedRow = marked[row]
      if (markedRow && markedRow.every(cell => cell)) {
        for (let col = 0; col < 5; col++) {
          const cell = this.cells[row]?.[col]
          if (cell && !cell.hasLineHighlight) {
            cell.highlightLine()
            hasNewLines = true
          }
        }
      }
    }

    // 檢查直行
    for (let col = 0; col < 5; col++) {
      if (marked.every(row => row?.[col])) {
        for (let row = 0; row < 5; row++) {
          const cell = this.cells[row]?.[col]
          if (cell && !cell.hasLineHighlight) {
            cell.highlightLine()
            hasNewLines = true
          }
        }
      }
    }

    // 檢查主對角線
    if ([0, 1, 2, 3, 4].every(i => marked[i]?.[i])) {
      for (let i = 0; i < 5; i++) {
        const cell = this.cells[i]?.[i]
        if (cell && !cell.hasLineHighlight) {
          cell.highlightLine()
          hasNewLines = true
        }
      }
    }

    // 檢查副對角線
    if ([0, 1, 2, 3, 4].every(i => marked[i]?.[4 - i])) {
      for (let i = 0; i < 5; i++) {
        const cell = this.cells[i]?.[4 - i]
        if (cell && !cell.hasLineHighlight) {
          cell.highlightLine()
          hasNewLines = true
        }
      }
    }

    // 如果有新連線，播放音效
    if (hasNewLines && this.scene instanceof Phaser.Scene) {
      // 通知場景播放連線音效
      (this.scene as any).playLineCompleteSound?.()
    }
  }

  /**
   * 清除所有格子
   */
  private clearCells(): void {
    for (const row of this.cells) {
      for (const cell of row) {
        cell?.destroy()
      }
    }
    this.cells = []
  }

  destroy(fromScene?: boolean): void {
    this.clearCells()
    super.destroy(fromScene)
  }
}
