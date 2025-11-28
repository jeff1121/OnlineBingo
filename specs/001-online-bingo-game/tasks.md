# Tasks: 線上多人即時賓果遊戲

**Input**: Design documents from `/specs/001-online-bingo-game/`
**Prerequisites**: plan.md ✓, spec.md ✓, research.md ✓, data-model.md ✓, contracts/socket-events.md ✓, quickstart.md ✓

**Tests**: 未明確要求測試，此版本不包含測試任務

**Organization**: 任務依 User Story 分組，確保每個故事可獨立實作與測試

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可平行執行（不同檔案、無相依性）
- **[Story]**: 所屬 User Story（US1, US2, US3, US4, US5）
- 描述包含確切檔案路徑

## Path Conventions

根據 plan.md 結構：
- **Server**: `server/src/`
- **Client**: `client/src/`
- **Shared**: `shared/types/`

---

## Phase 1: Setup (專案初始化)

**Purpose**: 建立專案基礎結構和依賴

- [x] T001 建立專案目錄結構 `server/`, `client/`, `shared/`
- [x] T002 [P] 初始化 Server 專案 `server/package.json` 並安裝 express, socket.io, cors, uuid, typescript
- [x] T003 [P] 初始化 Client 專案 `client/package.json` 使用 Vite + Vue 3 + TypeScript
- [x] T004 [P] 初始化 Shared 專案 `shared/package.json`
- [x] T005 [P] 配置 Server TypeScript `server/tsconfig.json`
- [x] T006 [P] 配置 Client Vite 和 Tailwind CSS `client/vite.config.ts`, `client/tailwind.config.js`
- [x] T007 [P] 配置 ESLint 和 Prettier `server/.eslintrc.json`, `client/.eslintrc.json`

---

## Phase 2: Foundational (基礎架構)

**Purpose**: 所有 User Story 共用的核心基礎設施

**⚠️ CRITICAL**: User Story 實作必須等此階段完成

### 共用類型定義

- [x] T008 [P] 建立遊戲狀態類型 `shared/types/game.ts` (GameStatus, BingoCard, Player, GameSession, DanmakuMessage)
- [x] T009 [P] 建立 Socket 事件類型 `shared/types/events.ts` (ClientToServerEvents, ServerToClientEvents)
- [x] T010 建立類型匯出 `shared/types/index.ts`

### Server 基礎架構

- [x] T011 建立 Express + Socket.io 入口 `server/src/index.ts`
- [x] T012 [P] 建立 GameStore 記憶體儲存服務 `server/src/services/GameStore.ts`
- [x] T013 [P] 建立 BingoService 連線計算服務 `server/src/services/BingoService.ts` (generateBingoCard, markNumber, calculateLines)
- [x] T014 建立 Socket 事件處理器基礎結構 `server/src/socket/handlers.ts`

### Client 基礎架構

- [x] T015 建立 Vue 應用入口 `client/src/main.ts` 配置 Pinia
- [x] T016 [P] 建立 Socket composable `client/src/composables/useSocket.ts`
- [x] T017 [P] 建立 Phaser composable `client/src/composables/usePhaser.ts`
- [x] T018 [P] 建立 Tailwind CSS 基礎樣式 `client/src/style.css`
- [x] T019 建立 App.vue 主元件路由結構 `client/src/App.vue`

**Checkpoint**: 基礎架構完成 - 可開始 User Story 實作

---

## Phase 3: User Story 1 - 建立並加入賽局 (Priority: P1) 🎯 MVP

**Goal**: 玩家可創建新賽局取得代碼，或輸入代碼加入現有賽局，需輸入顯示名稱

**Independent Test**: 開啟兩個瀏覽器視窗，一個創建賽局、另一個加入，成功時兩個視窗都能看到對方的名稱

### Server 實作

- [x] T020 [US1] 實作 `game:create` 事件處理 `server/src/socket/handlers.ts` (產生 6 位代碼、建立 GameSession、加入 Socket Room)
- [x] T021 [US1] 實作 `game:join` 事件處理 `server/src/socket/handlers.ts` (驗證代碼、驗證名稱、加入房間)
- [x] T022 [US1] 實作 `game:state` 廣播邏輯 `server/src/socket/handlers.ts` (玩家加入時廣播完整狀態)
- [x] T023 [US1] 實作玩家名稱重複處理邏輯 `server/src/services/GameStore.ts` (自動加上編號後綴)

### Client 實作

- [x] T024 [P] [US1] 建立首頁元件 `client/src/components/HomePage.vue` (創建/加入賽局按鈕)
- [x] T025 [P] [US1] 建立名稱輸入元件 `client/src/components/NameInput.vue` (1-20 字元驗證)
- [x] T026 [US1] 建立 gameStore `client/src/stores/gameStore.ts` (管理 gameCode, playerId, gameState)
- [x] T027 [US1] 建立 useGame composable `client/src/composables/useGame.ts` (createGame, joinGame 方法)
- [x] T028 [US1] 建立等待室元件 `client/src/components/Lobby.vue` (顯示賽局代碼、玩家列表)
- [x] T029 [US1] 整合首頁流程 `client/src/App.vue` (HomePage → NameInput → Lobby)

**Checkpoint**: User Story 1 完成 - 可創建和加入賽局

---

## Phase 4: User Story 2 - 準備與開始賽局 (Priority: P1)

**Goal**: 玩家點擊 Ready 表示準備，全員準備後倒數 5 秒開始，開始後不可加入

**Independent Test**: 多個視窗加入同一賽局，全部點擊 Ready 後觀察倒數是否開始

### Server 實作

- [x] T030 [US2] 實作 `player:ready` 事件處理 `server/src/socket/handlers.ts` (更新 isReady 狀態)
- [x] T031 [US2] 實作全員準備檢測邏輯 `server/src/services/GameStore.ts` (checkAllReady)
- [x] T032 [US2] 實作倒數計時邏輯 `server/src/socket/handlers.ts` (5 秒倒數、取消邏輯)
- [x] T033 [US2] 實作遊戲開始邏輯 `server/src/socket/handlers.ts` (狀態轉 PLAYING、產生賓果卡、分配起始玩家)
- [x] T034 [US2] 實作 `game:your-card` 私人事件發送 `server/src/socket/handlers.ts`
- [x] T035 [US2] 修改 `game:join` 拒絕已開始賽局 `server/src/socket/handlers.ts`

### Client 實作

- [x] T036 [P] [US2] 建立 Ready 按鈕元件 `client/src/components/ReadyButton.vue` (切換準備狀態)
- [x] T037 [US2] 更新等待室顯示準備狀態 `client/src/components/Lobby.vue` (玩家名稱旁顯示 Ready 標記)
- [x] T038 [US2] 建立倒數顯示元件 `client/src/components/Countdown.vue` (5 秒倒數動畫)
- [x] T039 [US2] 更新 gameStore 處理 countdown 狀態 `client/src/stores/gameStore.ts`
- [x] T040 [US2] 建立遊戲畫面容器 `client/src/components/GameView.vue` (進入遊戲後的主畫面)

**Checkpoint**: User Story 2 完成 - 可準備和開始遊戲

---

## Phase 5: User Story 3 - 輪流選號遊玩 (Priority: P1)

**Goal**: 每位玩家有 5x5 賓果卡，輪流選號（雙點擊），選中數字同步標記在所有卡片

**Independent Test**: 3 人賽局驗證輪流機制、雙點擊選號、所有人卡片同步標記

### Server 實作

- [x] T041 [US3] 實作 `game:select-number` 事件處理 `server/src/socket/handlers.ts` (驗證輪次、驗證號碼)
- [x] T042 [US3] 實作選號同步邏輯 `server/src/services/GameStore.ts` (更新 selectedNumbers、標記所有卡片)
- [x] T043 [US3] 實作 `game:number-selected` 廣播 `server/src/socket/handlers.ts`
- [x] T044 [US3] 實作 `game:your-turn` 通知 `server/src/socket/handlers.ts`
- [x] T045 [US3] 實作輪流機制 `server/src/services/GameStore.ts` (getNextPlayer、updateCurrentTurn)
- [x] T046 [US3] 實作選號超時邏輯 (30秒) `server/src/socket/handlers.ts` (自動跳過、發送 game:turn-skipped)

### Client 實作 - Phaser 遊戲場景

- [x] T047 [US3] 建立 Phaser 遊戲配置 `client/src/game/config.ts`
- [x] T048 [US3] 建立遊戲場景 `client/src/game/scenes/GameScene.ts` (載入、初始化)
- [x] T049 [US3] 建立 Cell 遊戲物件 `client/src/game/objects/Cell.ts` (數字格子、標記狀態、雙點擊處理)
- [x] T050 [US3] 建立 BingoCardObject 遊戲物件 `client/src/game/objects/BingoCardObject.ts` (5x5 格子排列)
- [x] T051 [US3] 實作雙點擊選號互動 `client/src/game/objects/Cell.ts` (300ms 間隔偵測、第一次點擊高亮)
- [x] T052 [US3] 建立選號提示特效 `client/src/game/scenes/GameScene.ts` (輪到你時的視覺效果)

### Client 實作 - Vue 整合

- [x] T053 [US3] 建立 PhaserGame 元件 `client/src/components/PhaserGame.vue` (使用 usePhaser composable)
- [x] T054 [US3] 更新 useGame 處理選號事件 `client/src/composables/useGame.ts` (selectNumber、onNumberSelected)
- [x] T055 [US3] 建立 Phaser 與 Vue 狀態橋接 `client/src/game/scenes/GameScene.ts` (接收 Socket 事件更新遊戲畫面)
- [x] T056 [US3] 顯示輪到誰選號提示 `client/src/components/GameView.vue` (文字提示 + 計時器)

**Checkpoint**: User Story 3 完成 - 可輪流選號遊玩

---

## Phase 6: User Story 4 - 連線計數與勝負判定 (Priority: P1)

**Goal**: 右側邊欄即時顯示連線數，達 5 條連線時遊戲結束

**Independent Test**: 模擬選號使某玩家達成連線，驗證連線數更新和勝利判定

### Server 實作

- [x] T057 [US4] 完善 BingoService.calculateLines `server/src/services/BingoService.ts` (橫、直、斜線計算)
- [x] T058 [US4] 實作連線數更新邏輯 `server/src/services/GameStore.ts` (每次選號後重新計算所有玩家)
- [x] T059 [US4] 實作勝利判定邏輯 `server/src/services/GameStore.ts` (lineCount >= 5)
- [x] T060 [US4] 實作 `game:winner` 事件發送 `server/src/socket/handlers.ts` (包含最終排名)
- [x] T061 [US4] 實作遊戲結束清理 `server/src/services/GameStore.ts` (狀態轉 FINISHED、5 分鐘後刪除)

### Client 實作

- [x] T062 [P] [US4] 建立玩家側邊欄元件 `client/src/components/PlayerSidebar.vue` (顯示所有玩家連線數排行)
- [x] T063 [US4] 更新 gameStore 處理 lineCount `client/src/stores/gameStore.ts`
- [x] T064 [US4] 建立勝利畫面元件 `client/src/components/WinnerModal.vue` (顯示獲勝者、最終排名)
- [x] T065 [US4] 整合側邊欄到遊戲畫面 `client/src/components/GameView.vue`
- [x] T066 [US4] 賓果卡連線高亮效果 `client/src/game/objects/BingoCardObject.ts` (完成的連線視覺標記)

**Checkpoint**: User Story 4 完成 - MVP 功能完整 🎯

---

## Phase 7: User Story 5 - 彈幕訊息互動 (Priority: P2)

**Goal**: 玩家可發送短訊息，以彈幕形式飄過所有玩家畫面

**Independent Test**: 單一玩家發送訊息，驗證彈幕在所有玩家畫面上顯示

### Server 實作

- [x] T067 [US5] 實作 `chat:send` 事件處理 `server/src/socket/handlers.ts` (驗證長度、建立訊息)
- [x] T068 [US5] 實作 `chat:message` 廣播 `server/src/socket/handlers.ts`
- [x] T069 [US5] 實作訊息頻率限制 `server/src/services/GameStore.ts` (防止洗版)

### Client 實作

- [x] T070 [P] [US5] 建立彈幕輸入元件 `client/src/components/DanmakuInput.vue` (50 字元限制、發送按鈕)
- [x] T071 [P] [US5] 建立彈幕顯示層 `client/src/components/DanmakuLayer.vue` (CSS 動畫、不同高度)
- [x] T072 [US5] 更新 useGame 處理訊息事件 `client/src/composables/useGame.ts` (sendMessage、onChatMessage)
- [x] T073 [US5] 整合彈幕層到遊戲畫面 `client/src/components/GameView.vue`

**Checkpoint**: User Story 5 完成 - 彈幕功能可用

---

## Phase 8: Edge Cases & 斷線處理

**Purpose**: 處理邊界情況和異常狀況

- [x] T074 實作玩家斷線處理 `server/src/socket/handlers.ts` (disconnect 事件、標記 isConnected、跳過回合)
- [x] T075 實作 `player:left` 通知廣播 `server/src/socket/handlers.ts`
- [x] T076 實作只剩一人時自動獲勝 `server/src/services/GameStore.ts`
- [x] T077 實作 `game:leave` 事件處理 `server/src/socket/handlers.ts` (主動離開)
- [x] T078 [P] 建立斷線提示 UI `client/src/components/ConnectionStatus.vue`
- [x] T079 [P] 建立錯誤訊息顯示 `client/src/components/ErrorToast.vue`
- [x] T080 實作 Socket 重連邏輯 `client/src/composables/useSocket.ts`

---

## Phase 9: Polish & 優化

**Purpose**: 改善整體體驗和程式碼品質

- [x] T081 [P] 響應式佈局優化 `client/src/components/*.vue` (行動裝置適配)
- [x] T082 [P] 載入狀態指示器 `client/src/components/LoadingSpinner.vue`
- [ ] T083 [P] 音效整合 `client/src/game/scenes/GameScene.ts` (選號、連線、獲勝音效)
- [x] T084 完善錯誤處理和日誌 `server/src/socket/handlers.ts`
- [x] T085 程式碼清理和註解 (全專案)
- [ ] T086 執行 quickstart.md 驗證流程

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: 無相依 - 立即開始
- **Phase 2 (Foundational)**: 依賴 Phase 1 完成 - **阻擋所有 User Story**
- **Phase 3-7 (User Stories)**: 全部依賴 Phase 2 完成
  - P1 User Stories (US1-4) 為 MVP 核心
  - P2 User Story (US5) 為增強功能
- **Phase 8 (Edge Cases)**: 依賴 Phase 3-6 (核心流程完成)
- **Phase 9 (Polish)**: 依賴所有功能完成

### User Story Dependencies

- **US1 (建立/加入)**: Phase 2 完成後可開始 - 無其他 Story 相依
- **US2 (準備/開始)**: 依賴 US1 (需要賽局和玩家存在)
- **US3 (輪流選號)**: 依賴 US2 (需要遊戲已開始)
- **US4 (連線/獲勝)**: 依賴 US3 (需要選號機制)
- **US5 (彈幕)**: 依賴 US1 (需要玩家在賽局中)，可與 US2-4 平行開發

### Within Each User Story

- Server 端先於 Client 端
- 模型/服務先於事件處理器
- 核心功能先於整合

### Parallel Opportunities

```text
Phase 1: T002, T003, T004, T005, T006, T007 可平行
Phase 2: T008, T009 可平行 → T012, T013 可平行 → T016, T017, T018 可平行
US1: T024, T025 可平行
US5: T070, T071 可平行 (且整個 US5 可與 US2-4 平行開發)
```

---

## Parallel Example: Phase 2 Foundational

```bash
# 類型定義可平行：
Task: T008 建立遊戲狀態類型 shared/types/game.ts
Task: T009 建立 Socket 事件類型 shared/types/events.ts

# 服務層可平行：
Task: T012 建立 GameStore 服務
Task: T013 建立 BingoService 服務

# Client 基礎可平行：
Task: T016 建立 useSocket composable
Task: T017 建立 usePhaser composable
Task: T018 建立 Tailwind CSS 基礎樣式
```

---

## Implementation Strategy

### MVP First (User Story 1-4 Only)

1. ✅ Complete Phase 1: Setup
2. ✅ Complete Phase 2: Foundational
3. Complete Phase 3: US1 - 建立/加入賽局
4. Complete Phase 4: US2 - 準備/開始
5. Complete Phase 5: US3 - 輪流選號
6. Complete Phase 6: US4 - 連線/獲勝
7. **STOP and VALIDATE**: 測試完整遊戲流程
8. Deploy/Demo MVP 🎯

### Incremental Delivery

1. Setup + Foundational → 專案框架就緒
2. US1 → 可創建/加入賽局 → 可 Demo 基礎流程
3. US2 → 可準備/開始遊戲
4. US3 → 可實際遊玩
5. US4 → 完整遊戲循環 (**MVP 完成**)
6. US5 → 增加彈幕互動 (P2 增強)
7. Edge Cases + Polish → 生產就緒

### Parallel Team Strategy

若有多位開發者：
1. 全員完成 Phase 1-2
2. Phase 2 完成後：
   - 開發者 A: US1 → US2 (核心流程)
   - 開發者 B: US3 → US4 (遊戲邏輯)
   - 開發者 C: US5 (彈幕功能，可獨立開發)
3. 整合測試

---

## Summary

| 指標 | 數值 |
|------|------|
| **總任務數** | 86 |
| **Phase 1 (Setup)** | 7 |
| **Phase 2 (Foundational)** | 12 |
| **US1 任務數** | 10 |
| **US2 任務數** | 10 |
| **US3 任務數** | 16 |
| **US4 任務數** | 10 |
| **US5 任務數** | 7 |
| **Edge Cases** | 7 |
| **Polish** | 6 |
| **可平行任務** | 32 (37%) |
| **MVP 範圍** | US1-4 (Phase 1-6, 65 任務) |
| **P2 增強** | US5 (Phase 7, 7 任務) |

---

## Notes

- [P] 任務 = 不同檔案、無相依性，可平行執行
- [USx] 標籤對應 spec.md 中的 User Story
- 每個 User Story 完成後應可獨立測試
- 每個任務或邏輯群組完成後提交 commit
- 在 Checkpoint 處驗證功能完整性
- MVP 完成後 (Phase 6) 可先部署，US5 為後續增強
