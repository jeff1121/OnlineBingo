# Quickstart: 線上多人即時賓果遊戲

**Feature**: 001-online-bingo-game  
**Date**: 2025-11-28

---

## 系統需求

- Node.js 20+ (LTS)
- npm 10+ 或 pnpm 8+
- 現代瀏覽器（Chrome 90+, Safari 15+, Firefox 90+）

---

## 專案初始化

### 1. 建立專案目錄結構

```bash
# 在專案根目錄執行
mkdir -p server/src/{models,services,socket}
mkdir -p server/tests/{unit,integration}
mkdir -p client/src/{components,composables,game/scenes,game/objects,stores,types}
mkdir -p client/tests/unit
mkdir -p shared/types
```

### 2. 初始化 Server

```bash
cd server

# 初始化 package.json
npm init -y

# 安裝依賴
npm install express socket.io cors uuid
npm install -D typescript @types/node @types/express @types/cors \
  ts-node-dev vitest @vitest/coverage-v8

# 建立 tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "paths": {
      "@shared/*": ["../shared/*"]
    }
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
EOF
```

更新 `server/package.json`:
```json
{
  "name": "bingo-server",
  "type": "module",
  "scripts": {
    "dev": "ts-node-dev --respawn src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js",
    "test": "vitest",
    "test:coverage": "vitest --coverage"
  }
}
```

### 3. 初始化 Client

```bash
cd ../client

# 使用 Vite 建立 Vue 專案
npm create vite@latest . -- --template vue-ts

# 安裝額外依賴
npm install phaser socket.io-client pinia
npm install -D tailwindcss postcss autoprefixer vitest @vue/test-utils happy-dom

# 初始化 Tailwind CSS
npx tailwindcss init -p
```

更新 `client/tailwind.config.js`:
```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

更新 `client/src/style.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### 4. 初始化 Shared

```bash
cd ../shared

npm init -y
```

更新 `shared/package.json`:
```json
{
  "name": "@bingo/shared",
  "type": "module",
  "main": "./types/index.ts",
  "types": "./types/index.ts"
}
```

---

## 基礎程式碼

### Server 入口 (`server/src/index.ts`)

```typescript
import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'

const app = express()
app.use(cors())

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
})

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

const PORT = process.env.PORT || 3000
httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
```

### Client 入口 (`client/src/main.ts`)

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import './style.css'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
```

### 共用類型 (`shared/types/index.ts`)

```typescript
export * from './game'
export * from './events'
```

---

## 啟動開發環境

### 終端機 1: Server

```bash
cd server
npm run dev
# Server running on http://localhost:3000
```

### 終端機 2: Client

```bash
cd client
npm run dev
# Local: http://localhost:5173
```

### 驗證連線

開啟瀏覽器 DevTools Console，應看到:
- Server: `Client connected: <socket-id>`
- Client: WebSocket 連線成功

---

## 開發工作流程

### 類型變更
1. 修改 `shared/types/`
2. Server 和 Client 自動獲得更新（透過路徑引用）

### Server 開發
1. 在 `server/src/services/` 實作業務邏輯
2. 在 `server/src/socket/` 處理 Socket 事件
3. `ts-node-dev` 自動重載

### Client 開發
1. 在 `client/src/composables/` 封裝 Socket 和遊戲邏輯
2. 在 `client/src/components/` 建立 Vue 元件
3. 在 `client/src/game/` 實作 Phaser 場景
4. Vite HMR 自動更新

---

## 測試指令

```bash
# Server 單元測試
cd server && npm test

# Client 單元測試
cd client && npm test

# 執行所有測試並產生覆蓋率報告
cd server && npm run test:coverage
cd client && npm run test:coverage
```

---

## 環境變數

### Server (`server/.env`)
```env
PORT=3000
NODE_ENV=development
```

### Client (`client/.env`)
```env
VITE_SOCKET_URL=http://localhost:3000
```

---

## 常見問題

### CORS 錯誤
確認 Server 的 Socket.io CORS 設定包含 Client 的 URL。

### TypeScript 路徑解析錯誤
確認 `tsconfig.json` 的 `paths` 設定正確，並使用對應的 resolve 插件。

### Phaser 在 Vue 中不渲染
確認在 `onMounted` 中初始化 Phaser，並傳入正確的 `parent` 容器。

---

## 下一步

完成基礎設置後，依照 `tasks.md` 開始實作各功能。
