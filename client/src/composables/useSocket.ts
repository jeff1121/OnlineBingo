// client/src/composables/useSocket.ts
// Socket.io 連線管理 composable

import { ref, onMounted, readonly } from 'vue'
import { io, Socket } from 'socket.io-client'
import type {
  ClientToServerEvents,
  ServerToClientEvents
} from '../../../shared/types/events.js'

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000'

// 全域單例 Socket 實例
let socketInstance: TypedSocket | null = null
const isConnected = ref(false)
const connectionError = ref<string | null>(null)

/**
 * Socket.io 連線管理 composable
 */
export function useSocket() {
  /**
   * 初始化 Socket 連線
   */
  function connect(): TypedSocket {
    if (socketInstance?.connected) {
      return socketInstance
    }

    socketInstance = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000
    }) as TypedSocket

    socketInstance.on('connect', () => {
      console.log('🔗 Socket connected:', socketInstance?.id)
      isConnected.value = true
      connectionError.value = null
    })

    socketInstance.on('disconnect', (reason) => {
      console.log('🔌 Socket disconnected:', reason)
      isConnected.value = false
    })

    socketInstance.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message)
      connectionError.value = error.message
      isConnected.value = false
    })

    return socketInstance
  }

  /**
   * 取得 Socket 實例
   */
  function getSocket(): TypedSocket | null {
    return socketInstance
  }

  /**
   * 斷開連線
   */
  function disconnect(): void {
    if (socketInstance) {
      socketInstance.disconnect()
      socketInstance = null
      isConnected.value = false
    }
  }

  /**
   * 發送事件（帶類型）
   */
  function emit<K extends keyof ClientToServerEvents>(
    event: K,
    ...args: Parameters<ClientToServerEvents[K]>
  ): void {
    if (socketInstance) {
      socketInstance.emit(event, ...args)
    }
  }

  /**
   * 監聽事件（帶類型）
   */
  function on<K extends keyof ServerToClientEvents>(
    event: K,
    callback: ServerToClientEvents[K]
  ): void {
    if (socketInstance) {
      socketInstance.on(event, callback as any)
    }
  }

  /**
   * 移除事件監聽
   */
  function off<K extends keyof ServerToClientEvents>(
    event: K,
    callback?: ServerToClientEvents[K]
  ): void {
    if (socketInstance) {
      socketInstance.off(event, callback as any)
    }
  }

  // 元件掛載時自動連線
  onMounted(() => {
    connect()
  })

  // 元件卸載時不斷線（保持全域連線）

  return {
    socket: socketInstance,
    isConnected: readonly(isConnected),
    connectionError: readonly(connectionError),
    connect,
    disconnect,
    getSocket,
    emit,
    on,
    off
  }
}
