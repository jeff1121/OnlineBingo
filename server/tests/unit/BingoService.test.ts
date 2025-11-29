// Basic test to validate server setup
import { describe, it, expect } from 'vitest'
import { generateBingoCard, calculateLines } from '../../src/services/BingoService.js'
import type { BingoCard } from '../../../shared/types/game'

describe('BingoService', () => {
  it('generates a valid bingo card', () => {
    const card = generateBingoCard()
    
    // Check grid structure
    expect(card.grid).toHaveLength(5)
    expect(card.marked).toHaveLength(5)
    
    // Check all rows have 5 columns
    for (let i = 0; i < 5; i++) {
      expect(card.grid[i]).toHaveLength(5)
      expect(card.marked[i]).toHaveLength(5)
    }
    
    // Check numbers are in range 1-25 and unique
    const allNumbers = card.grid.flat()
    expect(allNumbers).toHaveLength(25)
    expect(new Set(allNumbers)).toHaveLength(25)
    expect(Math.min(...allNumbers)).toBe(1)
    expect(Math.max(...allNumbers)).toBe(25)
    
    // Check marked is all false initially
    expect(card.marked.flat().every(marked => !marked)).toBe(true)
  })

  it('calculates lines correctly', () => {
    const card: BingoCard = {
      grid: [
        [1, 2, 3, 4, 5],
        [6, 7, 8, 9, 10],
        [11, 12, 13, 14, 15],
        [16, 17, 18, 19, 20],
        [21, 22, 23, 24, 25]
      ],
      marked: [
        [true, true, true, true, true], // Complete row
        [false, false, false, false, false],
        [false, false, false, false, false],
        [false, false, false, false, false],
        [false, false, false, false, false]
      ]
    }
    
    const lines = calculateLines(card)
    expect(lines).toBe(1) // One complete row
  })
})