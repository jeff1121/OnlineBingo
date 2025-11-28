# Data Model: 線上多人即時賓果遊戲

**Feature**: 001-online-bingo-game  
**Date**: 2025-11-28  
**Source**: [spec.md](./spec.md) Key Entities

---

## 實體概覽

```
┌─────────────────┐       1    ┌─────────────────┐
│   GameSession   │───────────*│     Player      │
│                 │            │                 │
│ - code          │            │ - id            │
│ - status        │            │ - name          │
│ - selectedNums  │            │ - isReady       │
│ - currentTurn   │            │ - isConnected   │
│ - createdAt     │            │ - lineCount     │
└─────────────────┘            └────────┬────────┘
                                        │ 1
                                        │
                                        * 1
                               ┌────────┴────────┐
                               │   BingoCard     │
                               │                 │
                               │ - grid[5][5]    │
                               │ - marked[5][5]  │
                               └─────────────────┘

┌─────────────────┐
│ DanmakuMessage  │
│                 │
│ - id            │
│ - gameCode      │
│ - senderId      │
│ - senderName    │
│ - content       │
│ - timestamp     │
└─────────────────┘
```

---

## 實體定義

### GameSession（賽局）

代表一場賓果遊戲的完整狀態。

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| code | string | ✓ | 6 位大寫字母賽局代碼（如 `ABC123`） |
| status | GameStatus | ✓ | 賽局狀態 |
| hostId | string | ✓ | 創建者的 Player ID |
| players | Player[] | ✓ | 賽局中的所有玩家 |
| selectedNumbers | number[] | ✓ | 已被選過的號碼（1-25） |
| currentTurnPlayerId | string \| null | - | 當前輪到選號的玩家 ID |
| winnerId | string \| null | - | 獲勝者的 Player ID |
| createdAt | number | ✓ | 創建時間戳（Unix ms） |
| startedAt | number \| null | - | 開始時間戳 |
| endedAt | number \| null | - | 結束時間戳 |

#### GameStatus 列舉
```typescript
enum GameStatus {
  WAITING = 'waiting',      // 等待室，等待玩家加入
  COUNTDOWN = 'countdown',  // 全員 Ready，倒數中
  PLAYING = 'playing',      // 遊戲進行中
  FINISHED = 'finished'     // 遊戲結束
}
```

#### 驗證規則
- `code`: 6 字元，僅允許大寫字母和數字
- `players`: 至少 2 人，最多 10 人
- `selectedNumbers`: 元素唯一，範圍 1-25

---

### Player（玩家）

代表參與遊戲的使用者。

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| id | string | ✓ | 唯一識別碼（Socket ID） |
| name | string | ✓ | 顯示名稱（1-20 字元） |
| isReady | boolean | ✓ | 是否已準備 |
| isConnected | boolean | ✓ | 是否在線 |
| card | BingoCard | ✓ | 玩家的賓果卡 |
| lineCount | number | ✓ | 已完成的連線數 |
| joinedAt | number | ✓ | 加入時間戳 |

#### 驗證規則
- `name`: 1-20 字元，不可為空白
- `name`: 若重複，自動加上編號後綴（如 `_2`）
- `lineCount`: >= 0，達到 5 即獲勝

---

### BingoCard（賓果卡）

代表玩家的 5x5 賓果卡片。

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| grid | number[][] | ✓ | 5x5 數字陣列，數字 1-25 隨機排列 |
| marked | boolean[][] | ✓ | 5x5 標記陣列，已選號碼為 true |

#### 驗證規則
- `grid`: 必須包含 1-25 所有數字各一次
- `marked`: 初始全為 false

#### 輔助方法（概念）
```typescript
// 產生隨機賓果卡
function generateBingoCard(): BingoCard

// 標記號碼
function markNumber(card: BingoCard, number: number): BingoCard

// 計算連線數
function calculateLines(card: BingoCard): number
```

---

### DanmakuMessage（彈幕訊息）

代表玩家發送的即時訊息。

| 欄位 | 類型 | 必填 | 說明 |
|------|------|------|------|
| id | string | ✓ | 訊息唯一識別碼（UUID） |
| gameCode | string | ✓ | 所屬賽局代碼 |
| senderId | string | ✓ | 發送者 Player ID |
| senderName | string | ✓ | 發送者顯示名稱 |
| content | string | ✓ | 訊息內容（1-50 字元） |
| timestamp | number | ✓ | 發送時間戳（Unix ms） |

#### 驗證規則
- `content`: 1-50 字元，不可為空白
- `content`: 過濾不當用語（可選，MVP 不實作）

---

## 狀態轉換

### GameSession 狀態機

```
                    ┌─────────────┐
                    │   WAITING   │ ◄─── 創建賽局
                    └──────┬──────┘
                           │ 全員 Ready
                           ▼
                    ┌─────────────┐
       取消 Ready   │  COUNTDOWN  │
      ┌───────────► └──────┬──────┘
      │                    │ 5 秒倒數結束
      │                    ▼
      │            ┌─────────────┐
      └────────────│   PLAYING   │
                   └──────┬──────┘
                          │ 有玩家達成 5 連線
                          │ 或只剩 1 人在線
                          ▼
                   ┌─────────────┐
                   │  FINISHED   │
                   └─────────────┘
```

### 選號回合流程

```
┌─────────────────────────────────────────────────────┐
│                    選號回合                          │
├─────────────────────────────────────────────────────┤
│  1. 系統指定當前玩家                                  │
│  2. 廣播「輪到 XXX 選號」                            │
│  3. 等待玩家雙點擊選號 (30 秒超時)                    │
│  4. 驗證選號合法性                                   │
│     - 是否為當前玩家？                               │
│     - 號碼是否已被選過？                             │
│  5. 更新 selectedNumbers                            │
│  6. 標記所有玩家卡片上該號碼                          │
│  7. 重新計算所有玩家 lineCount                       │
│  8. 檢查是否有玩家達成 5 連線                        │
│  9. 若無獲勝者，輪到下一位玩家                        │
└─────────────────────────────────────────────────────┘
```

---

## TypeScript 類型定義

```typescript
// shared/types/game.ts

export enum GameStatus {
  WAITING = 'waiting',
  COUNTDOWN = 'countdown',
  PLAYING = 'playing',
  FINISHED = 'finished'
}

export interface BingoCard {
  grid: number[][]    // 5x5
  marked: boolean[][] // 5x5
}

export interface Player {
  id: string
  name: string
  isReady: boolean
  isConnected: boolean
  card: BingoCard
  lineCount: number
  joinedAt: number
}

export interface GameSession {
  code: string
  status: GameStatus
  hostId: string
  players: Player[]
  selectedNumbers: number[]
  currentTurnPlayerId: string | null
  winnerId: string | null
  createdAt: number
  startedAt: number | null
  endedAt: number | null
}

export interface DanmakuMessage {
  id: string
  gameCode: string
  senderId: string
  senderName: string
  content: string
  timestamp: number
}
```

---

## 記憶體儲存結構

MVP 階段使用記憶體儲存，無需資料庫。

```typescript
// server/src/services/GameStore.ts

class GameStore {
  private games: Map<string, GameSession> = new Map()
  
  createGame(hostId: string, hostName: string): GameSession
  getGame(code: string): GameSession | undefined
  updateGame(code: string, updates: Partial<GameSession>): void
  deleteGame(code: string): void
  
  // 玩家管理
  addPlayer(code: string, player: Player): void
  removePlayer(code: string, playerId: string): void
  updatePlayer(code: string, playerId: string, updates: Partial<Player>): void
}
```

---

## 索引與查詢

| 查詢需求 | 索引鍵 | 說明 |
|----------|--------|------|
| 根據代碼查詢賽局 | `code` | 主要查詢方式 |
| 根據 Socket ID 查詢玩家所在賽局 | `playerId → code` | 斷線重連用 |

```typescript
// 輔助索引
private playerToGame: Map<string, string> = new Map() // playerId → gameCode
```

---

## 資料生命週期

| 實體 | 創建時機 | 刪除時機 |
|------|----------|----------|
| GameSession | 創建賽局 | 遊戲結束後 5 分鐘 |
| Player | 加入賽局 | 離開賽局或斷線 |
| BingoCard | 遊戲開始時產生 | 隨 Player 刪除 |
| DanmakuMessage | 發送訊息 | 僅保留最近 100 則 |
