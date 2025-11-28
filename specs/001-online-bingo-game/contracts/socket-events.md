# Socket.io Events Contract: 線上多人即時賓果遊戲

**Feature**: 001-online-bingo-game  
**Date**: 2025-11-28  
**Protocol**: Socket.io v4

---

## 連線資訊

```
URL: ws://localhost:3000 (開發環境)
Namespace: / (預設)
Transport: WebSocket (優先), HTTP Long-polling (降級)
```

---

## 事件命名規範

- 使用 `entity:action` 格式（如 `game:create`, `player:ready`）
- Client → Server 事件：動作形式（如 `game:create`）
- Server → Client 事件：狀態/通知形式（如 `game:state`, `game:error`）

---

## Client → Server 事件

### `game:create`

創建新賽局。

**Request**
```typescript
{
  playerName: string  // 創建者名稱，1-20 字元
}
```

**Response (via callback)**
```typescript
{
  success: true
  gameCode: string    // 6 位賽局代碼
  playerId: string    // 分配的玩家 ID
}
// 或
{
  success: false
  error: string       // 錯誤訊息
}
```

---

### `game:join`

加入現有賽局。

**Request**
```typescript
{
  gameCode: string    // 6 位賽局代碼
  playerName: string  // 玩家名稱，1-20 字元
}
```

**Response (via callback)**
```typescript
{
  success: true
  playerId: string    // 分配的玩家 ID
}
// 或
{
  success: false
  error: 'GAME_NOT_FOUND' | 'GAME_ALREADY_STARTED' | 'GAME_FULL' | 'INVALID_NAME'
}
```

---

### `player:ready`

切換準備狀態。

**Request**
```typescript
{
  isReady: boolean    // true = 準備，false = 取消準備
}
```

**Response (via callback)**
```typescript
{
  success: true
}
// 或
{
  success: false
  error: 'NOT_IN_GAME' | 'GAME_ALREADY_STARTED'
}
```

---

### `game:select-number`

選擇號碼（雙點擊確認後發送）。

**Request**
```typescript
{
  number: number      // 選擇的號碼 1-25
}
```

**Response (via callback)**
```typescript
{
  success: true
}
// 或
{
  success: false
  error: 'NOT_YOUR_TURN' | 'NUMBER_ALREADY_SELECTED' | 'INVALID_NUMBER' | 'GAME_NOT_PLAYING'
}
```

---

### `chat:send`

發送彈幕訊息。

**Request**
```typescript
{
  content: string     // 訊息內容，1-50 字元
}
```

**Response (via callback)**
```typescript
{
  success: true
  messageId: string   // 訊息 ID
}
// 或
{
  success: false
  error: 'NOT_IN_GAME' | 'CONTENT_TOO_LONG' | 'RATE_LIMITED'
}
```

---

### `game:leave`

主動離開賽局。

**Request**
```typescript
// 無參數
```

**Response (via callback)**
```typescript
{
  success: true
}
```

---

## Server → Client 事件

### `game:state`

完整遊戲狀態更新（主要同步機制）。

**Payload**
```typescript
{
  code: string
  status: 'waiting' | 'countdown' | 'playing' | 'finished'
  hostId: string
  players: Array<{
    id: string
    name: string
    isReady: boolean
    isConnected: boolean
    lineCount: number
  }>
  selectedNumbers: number[]
  currentTurnPlayerId: string | null
  winnerId: string | null
  countdown: number | null        // 倒數秒數（僅 countdown 狀態）
  turnTimeRemaining: number | null // 選號剩餘秒數（僅 playing 狀態）
}
```

**觸發時機**
- 玩家加入/離開
- Ready 狀態變更
- 倒數開始/取消/結束
- 選號完成
- 遊戲結束

---

### `game:your-card`

發送給個別玩家的賓果卡（私人資料）。

**Payload**
```typescript
{
  grid: number[][]    // 5x5 數字陣列
  marked: boolean[][] // 5x5 標記陣列
}
```

**觸發時機**
- 遊戲開始時發送給每位玩家

---

### `game:number-selected`

號碼被選中通知（快速回饋）。

**Payload**
```typescript
{
  number: number
  selectedBy: string  // 選擇者的 playerId
  selectedByName: string
}
```

**觸發時機**
- 有玩家成功選號後立即廣播

---

### `game:your-turn`

輪到你選號通知。

**Payload**
```typescript
{
  timeLimit: number   // 選號時限（秒）
}
```

**觸發時機**
- 輪到該玩家選號時發送

---

### `game:turn-skipped`

玩家回合被跳過通知。

**Payload**
```typescript
{
  playerId: string
  playerName: string
  reason: 'timeout' | 'disconnected'
}
```

**觸發時機**
- 選號超時或玩家斷線時

---

### `game:winner`

遊戲結束，宣布獲勝者。

**Payload**
```typescript
{
  winnerId: string
  winnerName: string
  lineCount: number
  finalScores: Array<{
    playerId: string
    playerName: string
    lineCount: number
  }>
}
```

**觸發時機**
- 有玩家達成 5 連線
- 只剩一位玩家在線

---

### `chat:message`

彈幕訊息廣播。

**Payload**
```typescript
{
  id: string
  senderId: string
  senderName: string
  content: string
  timestamp: number
}
```

**觸發時機**
- 有玩家發送訊息

---

### `player:joined`

玩家加入通知。

**Payload**
```typescript
{
  playerId: string
  playerName: string
}
```

---

### `player:left`

玩家離開通知。

**Payload**
```typescript
{
  playerId: string
  playerName: string
  reason: 'left' | 'disconnected'
}
```

---

### `game:error`

錯誤通知。

**Payload**
```typescript
{
  code: string        // 錯誤代碼
  message: string     // 人類可讀訊息
}
```

---

## 連線生命週期事件

### `connect`
Socket.io 內建事件，連線成功。

### `disconnect`
Socket.io 內建事件，連線斷開。

**Server 處理**
- 標記玩家 `isConnected = false`
- 若在遊戲中且輪到該玩家，跳過回合
- 廣播 `player:left` (reason: disconnected)

### `reconnect`
客戶端自動重連後，需重新加入房間。

---

## 錯誤代碼表

| 代碼 | 說明 |
|------|------|
| `GAME_NOT_FOUND` | 賽局代碼不存在 |
| `GAME_ALREADY_STARTED` | 賽局已開始，無法加入 |
| `GAME_FULL` | 賽局人數已滿（10人） |
| `INVALID_NAME` | 名稱格式不正確 |
| `NOT_IN_GAME` | 玩家不在任何賽局中 |
| `NOT_YOUR_TURN` | 不是你的回合 |
| `NUMBER_ALREADY_SELECTED` | 號碼已被選過 |
| `INVALID_NUMBER` | 號碼超出範圍 |
| `GAME_NOT_PLAYING` | 遊戲不在進行中 |
| `CONTENT_TOO_LONG` | 訊息超過 50 字元 |
| `RATE_LIMITED` | 發送訊息過於頻繁 |

---

## TypeScript 類型定義

```typescript
// shared/types/events.ts

// Client → Server
export interface ClientToServerEvents {
  'game:create': (
    data: { playerName: string },
    callback: (response: CreateGameResponse) => void
  ) => void
  
  'game:join': (
    data: { gameCode: string; playerName: string },
    callback: (response: JoinGameResponse) => void
  ) => void
  
  'player:ready': (
    data: { isReady: boolean },
    callback: (response: SimpleResponse) => void
  ) => void
  
  'game:select-number': (
    data: { number: number },
    callback: (response: SimpleResponse) => void
  ) => void
  
  'chat:send': (
    data: { content: string },
    callback: (response: SendMessageResponse) => void
  ) => void
  
  'game:leave': (
    callback: (response: SimpleResponse) => void
  ) => void
}

// Server → Client
export interface ServerToClientEvents {
  'game:state': (state: GameStatePayload) => void
  'game:your-card': (card: BingoCard) => void
  'game:number-selected': (data: NumberSelectedPayload) => void
  'game:your-turn': (data: YourTurnPayload) => void
  'game:turn-skipped': (data: TurnSkippedPayload) => void
  'game:winner': (data: WinnerPayload) => void
  'chat:message': (message: DanmakuMessage) => void
  'player:joined': (data: PlayerJoinedPayload) => void
  'player:left': (data: PlayerLeftPayload) => void
  'game:error': (error: GameError) => void
}
```

---

## 時序圖

### 創建並開始遊戲

```
Host                Server              Player2
  |                   |                   |
  |--game:create----->|                   |
  |<--callback--------|                   |
  |<--game:state------|                   |
  |                   |                   |
  |                   |<--game:join-------|
  |                   |---callback------->|
  |<--player:joined---|---player:joined-->|
  |<--game:state------|---game:state----->|
  |                   |                   |
  |--player:ready---->|                   |
  |<--game:state------|---game:state----->|
  |                   |                   |
  |                   |<--player:ready----|
  |<--game:state------|---game:state----->| (countdown starts)
  |                   |                   |
  | (5秒後)            |                   |
  |<--game:state------|---game:state----->| (status: playing)
  |<--game:your-card--|                   |
  |                   |---game:your-card->|
  |<--game:your-turn--|                   | (Host 先選)
```

### 選號流程

```
CurrentPlayer       Server              OtherPlayers
      |               |                     |
      |--select(7)--->|                     |
      |<--callback----|                     |
      |<--num-selected|---num-selected----->|
      |<--game:state--|---game:state------->|
      |               |---game:your-turn--->| (輪到下一位)
```
