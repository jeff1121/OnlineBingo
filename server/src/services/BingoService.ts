// server/src/services/BingoService.ts
// 賓果遊戲業務邏輯服務

import type { BingoCard } from '../../../shared/types/game.js'

/**
 * 產生隨機賓果卡
 * 5x5 格子，數字 1-25 隨機排列
 */
export function generateBingoCard(): BingoCard {
  // 產生 1-25 的數字陣列並洗牌
  const numbers = Array.from({ length: 25 }, (_, i) => i + 1)
  shuffleArray(numbers)

  // 轉換成 5x5 格子
  const grid: number[][] = []
  const marked: boolean[][] = []

  for (let row = 0; row < 5; row++) {
    grid.push(numbers.slice(row * 5, (row + 1) * 5))
    marked.push([false, false, false, false, false])
  }

  return { grid, marked }
}

/**
 * Fisher-Yates 洗牌演算法
 */
function shuffleArray<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

/**
 * 標記賓果卡上的號碼
 */
export function markNumber(card: BingoCard, number: number): BingoCard {
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      if (card.grid[row][col] === number) {
        card.marked[row][col] = true
        return card
      }
    }
  }
  return card
}

/**
 * 計算賓果卡的連線數
 * 包含：5 橫列 + 5 直行 + 2 對角線 = 最多 12 條線
 */
export function calculateLines(card: BingoCard): number {
  let lines = 0
  const { marked } = card

  // 檢查 5 條橫列
  for (let row = 0; row < 5; row++) {
    if (marked[row].every(cell => cell)) {
      lines++
    }
  }

  // 檢查 5 條直行
  for (let col = 0; col < 5; col++) {
    if (marked.every(row => row[col])) {
      lines++
    }
  }

  // 檢查主對角線 (左上到右下)
  if ([0, 1, 2, 3, 4].every(i => marked[i][i])) {
    lines++
  }

  // 檢查副對角線 (右上到左下)
  if ([0, 1, 2, 3, 4].every(i => marked[i][4 - i])) {
    lines++
  }

  return lines
}

/**
 * 取得已完成的連線位置（用於視覺化高亮）
 */
export function getCompletedLines(card: BingoCard): Array<{
  type: 'row' | 'col' | 'diagonal'
  index: number
}> {
  const lines: Array<{ type: 'row' | 'col' | 'diagonal'; index: number }> = []
  const { marked } = card

  // 檢查橫列
  for (let row = 0; row < 5; row++) {
    if (marked[row].every(cell => cell)) {
      lines.push({ type: 'row', index: row })
    }
  }

  // 檢查直行
  for (let col = 0; col < 5; col++) {
    if (marked.every(row => row[col])) {
      lines.push({ type: 'col', index: col })
    }
  }

  // 檢查主對角線
  if ([0, 1, 2, 3, 4].every(i => marked[i][i])) {
    lines.push({ type: 'diagonal', index: 0 })
  }

  // 檢查副對角線
  if ([0, 1, 2, 3, 4].every(i => marked[i][4 - i])) {
    lines.push({ type: 'diagonal', index: 1 })
  }

  return lines
}

/**
 * 驗證號碼是否有效（1-25）
 */
export function isValidNumber(number: number): boolean {
  return Number.isInteger(number) && number >= 1 && number <= 25
}
