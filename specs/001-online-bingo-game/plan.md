# Implementation Plan: 線上多人即時賓果遊戲

**Branch**: `001-online-bingo-game` | **Date**: 2025-11-28 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-online-bingo-game/spec.md`

## Summary

建立一個線上多人即時互動的賓果遊戲，支援 2-10 位玩家透過賽局代碼加入同一房間。核心功能包含：輪流選號機制（雙點擊）、即時同步標記、連線計數顯示、Ready 準備機制、彈幕訊息互動。技術架構採用 Vue 3 + Phaser.js + Socket.io + Node.js/Express 的 Web 全端方案。

## Technical Context

**Language/Version**: TypeScript 5.x (前後端共用)  
**Primary Dependencies**:  
- 前端: Vue 3, Phaser.js 3.x, Socket.io-client, Tailwind CSS  
- 後端: Node.js 20+, Express, Socket.io  
**Storage**: 記憶體內 (In-memory) - 賽局為短期即時制，無需持久化  
**Testing**: Vitest (前端), Jest/Vitest (後端)  
**Target Platform**: 現代瀏覽器 (Mobile-first, 支援觸控)  
**Project Type**: Web application (frontend + backend)  
**Performance Goals**:  
- 選號同步延遲 < 1 秒  
- 彈幕延遲 < 500ms  
- 頁面載入 < 3 秒  
- Phaser 遊戲場景 60fps  
**Constraints**:  
- 單一賽局支援 2-10 位玩家  
- 選號超時 30 秒  
- 訊息長度限制 50 字元  
**Scale/Scope**: MVP 階段，預計同時 10 個活躍賽局

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### I. 程式碼品質優先
- ✅ 使用 TypeScript 確保類型定義
- ✅ 前後端共用類型定義減少重複
- ✅ ESLint + Prettier 配置確保 lint/format
- ✅ 單一職責：Phaser 處理遊戲渲染、Vue 處理 UI、Socket.io 處理通訊

### II. 測試標準
- ✅ Vitest 覆蓋核心業務邏輯（賓果連線計算、選號驗證）
- ✅ Socket.io 整合測試覆蓋關鍵路徑
- ✅ 測試可獨立運行

### III. 用戶體驗一致性
- ✅ Tailwind CSS 統一設計系統
- ✅ 載入狀態、錯誤訊息有明確回饋
- ✅ 雙點擊選號有視覺確認回饋
- ✅ 輪到選號有明顯提示特效

### IV. 效能要求
- ✅ Phaser.js 確保 60fps 遊戲渲染
- ✅ Socket.io 即時同步 < 1 秒
- ✅ 頁面載入目標 < 3 秒

### MVP 優先原則
- ✅ 技術選型為成熟穩定方案
- ✅ 記憶體儲存避免過度設計
- ✅ 無不必要的抽象層

**GATE STATUS**: ✅ PASSED - 可進入 Phase 0

### Post-Design 重新評估 (Phase 1 完成後)

**Date**: 2025-11-28

#### 設計文件審查
- ✅ `research.md`: 8 項技術決策已記錄，無 NEEDS CLARIFICATION
- ✅ `data-model.md`: 4 個實體完整定義，包含驗證規則和狀態機
- ✅ `contracts/socket-events.md`: 完整的 Socket.io 事件合約
- ✅ `quickstart.md`: 開發環境設置指南

#### 憲章合規性確認
- ✅ **I. 程式碼品質**: TypeScript 類型定義完整，shared 目錄確保一致性
- ✅ **II. 測試標準**: 測試策略已規劃（Vitest 單元測試 + 整合測試）
- ✅ **III. 用戶體驗**: 事件合約包含錯誤處理和狀態回饋
- ✅ **IV. 效能**: 完整狀態廣播策略簡單可靠，符合延遲要求

#### MVP 複雜度檢查
- ✅ 無過度抽象（直接記憶體儲存，無 Repository pattern）
- ✅ 無冗餘服務（單一 GameStore 管理所有狀態）
- ✅ 事件設計簡潔（完整狀態廣播，避免增量同步複雜性）

**POST-DESIGN STATUS**: ✅ PASSED - 可進入 Phase 2 任務規劃

## Project Structure

### Documentation (this feature)

```text
specs/001-online-bingo-game/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── socket-events.md # Socket.io 事件合約
└── tasks.md             # Phase 2 output (by /speckit.tasks)
```

### Source Code (repository root)

```text
server/
├── src/
│   ├── models/          # GameSession, Player, BingoCard 類型定義
│   ├── services/        # GameService, BingoService 業務邏輯
│   ├── socket/          # Socket.io 事件處理器
│   └── index.ts         # Express + Socket.io 入口
├── tests/
│   ├── unit/            # 業務邏輯單元測試
│   └── integration/     # Socket.io 整合測試
├── package.json
└── tsconfig.json

client/
├── src/
│   ├── components/      # Vue 元件 (Lobby, Sidebar, DanmakuInput)
│   ├── composables/     # Vue Composables (useSocket, useGame)
│   ├── game/            # Phaser 遊戲場景和物件
│   │   ├── scenes/      # GameScene, LobbyScene
│   │   └── objects/     # BingoCard, Cell 遊戲物件
│   ├── stores/          # Pinia 狀態管理 (gameStore)
│   ├── types/           # 共用 TypeScript 類型
│   ├── App.vue
│   └── main.ts
├── tests/
│   └── unit/            # Vue 元件和 Composables 測試
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.ts
└── tsconfig.json

shared/
├── types/               # 前後端共用類型定義
│   ├── game.ts          # GameSession, Player, BingoCard
│   └── events.ts        # Socket.io 事件類型
└── package.json
```

**Structure Decision**: 採用 Web application 結構（frontend + backend），並新增 shared 目錄存放前後端共用的 TypeScript 類型定義，確保類型一致性。

## Complexity Tracking

> **無違規項目，設計符合 MVP 原則**

| 項目 | 評估 | 說明 |
|------|------|------|
| 3 個子專案 (server/client/shared) | ✅ 合理 | shared 僅為類型定義，非獨立服務 |
| Phaser.js + Vue 3 | ✅ 合理 | Phaser 專注遊戲渲染，Vue 專注 UI，職責分離 |
| 記憶體儲存 | ✅ MVP | 短期賽局無需持久化，避免過度設計 |
