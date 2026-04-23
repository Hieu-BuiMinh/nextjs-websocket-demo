'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

const DEFAULT_URL = 'https://localhost:3001'

interface UseSocketOptions {
  url?: string
}

export type SocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export const useSocket = (options?: UseSocketOptions) => {
  const [status, setStatus] = useState<SocketStatus>('connecting')
  const socketRef = useRef<Socket | null>(null)

  const socketUrl = options?.url || DEFAULT_URL

  useEffect(() => {
    setStatus('connecting')
    
    // Connect to Standalone Server (3001)
    const socket = io(socketUrl, {
      transports: ['websocket'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    })

    socket.on('connect', () => {
      console.log('✅ Connected:', socket.id)
      setStatus('connected')
    })

    socket.on('connect_error', (err) => {
      console.error('❌ Connection error:', err.message)
      setStatus('error')
    })

    socket.on('disconnect', () => {
      setStatus('disconnected')
    })

    socketRef.current = socket

    // Cleanup: Disconnect when component unmounts or tab closes
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [socketUrl])

  // Function to listen for an event (returns a cleanup function)
  const on = useCallback((event: string, callback: (...args: any[]) => void) => {
    if (!socketRef.current) return
    socketRef.current.on(event, callback)
    
    return () => {
      socketRef.current?.off(event, callback)
    }
  }, [])

  // Function to emit an event
  const emit = useCallback((event: string, data: any) => {
    if (!socketRef.current) return
    socketRef.current.emit(event, data)
  }, [])

  return {
    socket: socketRef.current,
    status,
    isConnected: status === 'connected',
    on,
    emit
  }
}
