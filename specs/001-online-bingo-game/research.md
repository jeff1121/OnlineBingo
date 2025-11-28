# Research: 線上多人即時賓果遊戲

**Feature**: 001-online-bingo-game  
**Date**: 2025-11-28  
**Purpose**: 解決 Technical Context 中的技術問題和整合最佳實踐

## 研究摘要

本研究針對 Vue 3 + Phaser.js + Socket.io 技術棧整合的關鍵問題進行調查，確認所有技術選型和整合方式。

---

## 1. Phaser.js 與 Vue 3 整合

### 決策
使用 Vue 3 的 `ref` 和 `onMounted` 生命週期將 Phaser 遊戲實例嵌入 Vue 元件中。Phaser 負責賓果卡渲染和遊戲動畫，Vue 負責 UI 外殼（側邊欄、輸入框、按鈕）。

### 理由
- Phaser 專注於 Canvas/WebGL 渲染，適合處理賓果卡動畫和互動效果
- Vue 3 Composition API 提供清晰的生命週期管理
- 兩者職責分離，符合單一職責原則

### 整合模式
```typescript
// composables/usePhaser.ts
import { ref, onMounted, onUnmounted } from 'vue'
import Phaser from 'phaser'

export function usePhaser(config: Phaser.Types.Core.GameConfig) {
  const gameContainer = ref<HTMLDivElement | null>(null)
  let game: Phaser.Game | null = null

  onMounted(() => {
    if (gameContainer.value) {
      game = new Phaser.Game({
        ...config,
        parent: gameContainer.value
      })
    }
  })

  onUnmounted(() => {
    game?.destroy(true)
  })

  return { gameContainer, game }
}
```

### 備選方案（已排除）
- **純 Vue Canvas**: 缺乏遊戲引擎的動畫和效能優化
- **Phaser 全螢幕**: 無法優雅整合 Vue UI 元件

---

## 2. Socket.io 房間機制

### 決策
使用 Socket.io 的 Room 機制管理賽局，每個賽局為一個房間，玩家加入/離開房間來參與遊戲。

### 理由
- Socket.io Room 是專為多人遊戲設計的原生功能
- 支援針對特定房間廣播，效能優於全域廣播
- 自動處理玩家斷線和房間清理

### 房間事件模式
```typescript
// Server: 房間管理
io.on('connection', (socket) => {
  socket.on('create-game', (playerName) => {
    const gameCode = generateCode()
    socket.join(gameCode)
    // 創建賽局狀態
  })

  socket.on('join-game', (gameCode, playerName) => {
    socket.join(gameCode)
    io.to(gameCode).emit('player-joined', { name: playerName })
  })

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room !== socket.id) {
        socket.to(room).emit('player-left', socket.id)
      }
    }
  })
})
```

### 事件設計原則
- 使用明確的事件名稱（`game:start`, `player:select-number`）
- 所有事件都包含完整的狀態更新，避免增量同步的複雜性
- 使用 acknowledgement 確認關鍵操作（選號、Ready）

---

## 3. Vue 3 Composables 設計

### 決策
將遊戲邏輯封裝為 Vue Composables，包括 `useSocket`、`useGame`、`useBingoCard`。

### 理由
- Composables 是 Vue 3 推薦的邏輯複用模式
- 可獨立測試每個 composable
- 狀態管理清晰，避免 prop drilling

### Composable 結構
```typescript
// composables/useSocket.ts
export function useSocket() {
  const socket = ref<Socket | null>(null)
  const isConnected = ref(false)

  onMounted(() => {
    socket.value = io(SOCKET_URL)
    socket.value.on('connect', () => {
      isConnected.value = true
    })
  })

  onUnmounted(() => {
    socket.value?.disconnect()
  })

  function emit(event: string, ...args: any[]) {
    socket.value?.emit(event, ...args)
  }

  function on(event: string, callback: (...args: any[]) => void) {
    socket.value?.on(event, callback)
  }

  return { socket, isConnected, emit, on }
}

// composables/useGame.ts
export function useGame() {
  const { emit, on } = useSocket()
  const gameState = ref<GameState | null>(null)
  const players = ref<Player[]>([])
  const currentTurn = ref<string | null>(null)

  on('game:state-update', (state) => {
    gameState.value = state
    players.value = state.players
    currentTurn.value = state.currentTurn
  })

  function createGame(playerName: string) {
    emit('game:create', { playerName })
  }

  function joinGame(gameCode: string, playerName: string) {
    emit('game:join', { gameCode, playerName })
  }

  function selectNumber(number: number) {
    emit('game:select-number', { number })
  }

  return { gameState, players, currentTurn, createGame, joinGame, selectNumber }
}
```

---

## 4. 賓果連線計算

### 決策
連線計算在後端執行，確保遊戲邏輯的權威性和一致性。

### 理由
- 後端計算防止作弊
- 所有玩家看到一致的結果
- 前端只負責顯示，不執行遊戲邏輯

### 演算法
```typescript
// server/services/BingoService.ts
export function calculateLines(card: number[][], selected: Set<number>): number {
  let lines = 0
  const size = 5

  // 檢查橫列
  for (let row = 0; row < size; row++) {
    if (card[row].every(num => selected.has(num))) lines++
  }

  // 檢查直行
  for (let col = 0; col < size; col++) {
    if (card.every(row => selected.has(row[col]))) lines++
  }

  // 檢查對角線
  if ([0,1,2,3,4].every(i => selected.has(card[i][i]))) lines++
  if ([0,1,2,3,4].every(i => selected.has(card[i][4-i]))) lines++

  return lines
}
```

---

## 5. 雙點擊選號實作

### 決策
使用 Phaser 的 `pointerdown` 事件配合時間間隔檢測實現雙點擊。

### 理由
- 行動裝置觸控操作需要雙點擊防止誤觸
- Phaser 原生事件處理效能較好
- 可加入視覺回饋（第一次點擊高亮）

### 實作模式
```typescript
// game/objects/Cell.ts
export class Cell extends Phaser.GameObjects.Container {
  private lastTapTime = 0
  private readonly DOUBLE_TAP_DELAY = 300

  constructor(scene: Phaser.Scene, x: number, y: number, number: number) {
    super(scene, x, y)
    
    this.setInteractive()
    this.on('pointerdown', this.handleTap, this)
  }

  private handleTap() {
    const now = Date.now()
    if (now - this.lastTapTime < this.DOUBLE_TAP_DELAY) {
      this.emit('double-tap', this.number)
      this.lastTapTime = 0
    } else {
      this.lastTapTime = now
      this.showTapHint() // 第一次點擊的視覺提示
    }
  }
}
```

---

## 6. 彈幕系統

### 決策
使用 CSS 動畫（非 Phaser）實現彈幕，彈幕層疊加在遊戲畫布上方。

### 理由
- CSS 動畫 GPU 加速，效能優異
- 文字渲染使用 DOM 比 Canvas 更清晰
- 獨立於遊戲邏輯，易於維護

### 實作模式
```vue
<!-- components/DanmakuLayer.vue -->
<template>
  <div class="danmaku-layer">
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="danmaku"
      :style="{ top: msg.y + 'px', animationDuration: msg.duration + 's' }"
    >
      {{ msg.sender }}: {{ msg.content }}
    </div>
  </div>
</template>

<style scoped>
.danmaku-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.danmaku {
  position: absolute;
  right: -100%;
  white-space: nowrap;
  animation: slide linear forwards;
}

@keyframes slide {
  from { transform: translateX(0); }
  to { transform: translateX(calc(-100vw - 100%)); }
}
</style>
```

---

## 7. 狀態同步策略

### 決策
採用「完整狀態廣播」而非「增量更新」模式。

### 理由
- MVP 階段優先簡單可靠
- 避免狀態不一致的複雜 debug
- 賓果遊戲狀態量小（< 1KB），完整傳輸無效能問題

### 同步流程
1. 玩家執行操作 → 發送事件到 Server
2. Server 驗證操作合法性
3. Server 更新遊戲狀態
4. Server 廣播完整狀態到房間所有玩家
5. 所有客戶端用新狀態覆蓋本地狀態

---

## 8. 專案目錄結構

### 決策
採用 monorepo 結構，`server/`、`client/`、`shared/` 三個子專案。

### 理由
- 共用類型定義確保前後端一致
- 獨立的 package.json 管理各自依賴
- 可獨立部署前後端

### 備選方案（已排除）
- **單一專案**: 前後端耦合，不利於獨立部署
- **完全分離 repo**: 類型同步困難，增加維護成本

---

## 依賴版本確認

| 套件 | 版本 | 用途 |
|------|------|------|
| Vue | 3.4+ | 前端框架 |
| Phaser | 3.80+ | 遊戲引擎 |
| Socket.io | 4.7+ | 即時通訊 |
| Socket.io-client | 4.7+ | 前端 Socket |
| Express | 4.18+ | 後端框架 |
| Tailwind CSS | 3.4+ | UI 樣式 |
| TypeScript | 5.3+ | 類型系統 |
| Vite | 5.0+ | 前端建置 |
| Vitest | 1.0+ | 測試框架 |
| Pinia | 2.1+ | 狀態管理（可選） |

---

## 風險與緩解

| 風險 | 影響 | 緩解措施 |
|------|------|---------|
| Phaser 與 Vue 整合複雜度 | 中 | 建立 usePhaser composable 封裝整合邏輯 |
| Socket.io 斷線處理 | 中 | 實作重連機制和狀態恢復 |
| 行動裝置觸控體驗 | 中 | 充分測試雙點擊閾值，提供視覺回饋 |
| 多人同步延遲 | 低 | 採用完整狀態廣播，避免增量同步問題 |

---

## 結論

所有技術問題已研究完成，無 NEEDS CLARIFICATION 項目。可進入 Phase 1 設計階段。
