// Basic test to validate setup
import { describe, it, expect, beforeEach } from 'vitest'
import { useGameStore } from '../../stores/gameStore'
import { createPinia, setActivePinia } from 'pinia'

describe('Game Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('initializes with default values', () => {
    const store = useGameStore()
    expect(store.currentView).toBe('home')
    expect(store.playerId).toBeNull()
    expect(store.gameCode).toBeNull()
    expect(store.players).toEqual([])
  })

  it('can set player information', () => {
    const store = useGameStore()
    store.setPlayer('test-id', 'Test Player')
    expect(store.playerId).toBe('test-id')
    expect(store.playerName).toBe('Test Player')
  })
})