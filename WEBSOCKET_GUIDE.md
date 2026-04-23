# Dự án Mẫu: Tổng quan Luồng giao tiếp Realtime với WebSocket và Next.js

Chào các bạn! Mục tiêu của dự án này là xây dựng một **môi trường mô phỏng (Demo)** giúp bạn có cái nhìn tổng quan và thực tế nhất về cách một Server và một Client "nói chuyện" với nhau thông qua WebSocket trong môi trường Next.js.

Thay vì chỉ nói về lý thuyết, chúng ta sẽ cùng nhau dựng lên một hệ thống hoàn chỉnh để quan sát trực tiếp luồng dữ liệu đi và về giữa hai bên.

---

## Tại sao chúng ta cần một mô hình riêng biệt?
Để hiểu rõ bản chất của WebSocket, bạn cần hình dung nó giống như một **trái tim luôn đập** để giữ sự sống cho kết nối. Trong khi các hàm Serverless thông thường chỉ chạy rồi chết ngay lập tức, WebSocket cần một thực thể luôn **thức** để:
1. **Kết nối bền bỉ**: Giữ cho đường dây liên lạc giữa Client và Server luôn ở trạng thái "mở" và sẵn sàng trao đổi dữ liệu ngay lập tức.
2. **Quan sát độc lập**: Hiểu rõ vai trò của Backend (xử lý sự kiện) và Frontend (hiển thị dữ liệu).
3. **Luồng dữ liệu sạch**: Thấy được cách tin nhắn được "bắn" từ Client lên Server và từ Server phát tán đi khắp nơi (Broadcasting) một cách trực quan nhất.

---

## 1. Kiến trúc tổng quan
Chúng ta sẽ có hai thực thể chạy song song:
- **Frontend (Next.js)**: Chạy tại `https://localhost:3000`.
- **Backend (Socket Server)**: Chạy tại `https://localhost:3001`.

---

## 2. Thiết lập môi trường (The Setup)
Đầu tiên, hãy cài đặt các "vũ khí" cần thiết. Chúng ta sẽ dùng **TypeScript** cho cả hai bên để code sạch và an toàn hơn.

```bash
# Cài đặt thư viện core
npm install socket.io socket.io-client

# Công cụ hỗ trợ phát triển
npm install -D tsx concurrently
```

---

## 3. Xây dựng "Trái tim" Realtime (Standalone Server)
Chúng ta tạo một thư mục riêng tên là `socket-server` để chứa logic backend. Server này sẽ dùng HTTPS để tương thích hoàn toàn với Next.js.

### File: `socket-server/index.ts`
```typescript
import { createServer } from 'node:https'
import { readFileSync } from 'node:fs'
import { Server, Socket } from 'socket.io'
import path from 'node:path'

const port = 3001
const __dirname = process.cwd()

// Đọc chứng chỉ SSL (Bắt buộc nếu Frontend dùng HTTPS)
const httpsOptions = {
  key: readFileSync(path.join(__dirname, 'certificates', 'localhost-key.pem')),
  cert: readFileSync(path.join(__dirname, 'certificates', 'localhost.pem')),
}

const httpServer = createServer(httpsOptions)

// Khởi tạo Socket.io với cấu hình CORS
const io = new Server(httpServer, {
  cors: {
    origin: "https://localhost:3000", // Cho phép Frontend truy cập
    methods: ["GET", "POST"]
  }
})

io.on('connection', (socket: Socket) => {
  console.log('🚀 Client connected:', socket.id)

  socket.on('send-message', (data) => {
    // Phát tán tin nhắn kèm timestamp cho tất cả client
    io.emit('receive-message', {
      ...data,
      time: new Date().toLocaleTimeString()
    })
  })

  socket.on('disconnect', () => {
    console.log('👋 Client disconnected')
  })
})

httpServer.listen(port, () => {
  console.log(`✅ Socket Server đang chạy tại: https://localhost:${port}`)
})
```

---

## 4. "Cây cầu" kết nối: Custom Hook `useSocket`
Để component React không bị rối bởi logic kết nối, chúng ta sẽ bọc mọi thứ vào một Hook. Nó sẽ tự động kết nối và dọn dẹp khi bạn đóng tab hoặc khi component chứa nó unmount.

### File: `hooks/use-socket.ts`
```typescript
'use client'
import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

const DEFAULT_URL = 'https://localhost:3001'

export type SocketStatus = 'connecting' | 'connected' | 'disconnected' | 'error'

export const useSocket = (options?: { url?: string }) => {
  const [status, setStatus] = useState<SocketStatus>('connecting')
  const socketRef = useRef<Socket | null>(null)
  const socketUrl = options?.url || DEFAULT_URL

  useEffect(() => {
    setStatus('connecting')
    const socket = io(socketUrl, { transports: ['websocket'] })

    socket.on('connect', () => {
      setStatus('connected')
    })

    socket.on('disconnect', () => {
      setStatus('disconnected')
    })

    socket.on('connect_error', () => {
      setStatus('error')
    })

    socketRef.current = socket

    // Cleanup: Ngắt kết nối khi component unmount hoặc đóng tab
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [socketUrl])

  // Hàm để lắng nghe một sự kiện (trả về hàm cleanup)
  const on = useCallback((event: string, callback: (...args: any[]) => void) => {
    if (!socketRef.current) return
    socketRef.current.on(event, callback)
    
    return () => {
      socketRef.current?.off(event, callback)
    }
  }, [])

  // Hàm để gửi một sự kiện
  const emit = useCallback((event: string, data: any) => {
    if (!socketRef.current) return
    socketRef.current.emit(event, data)
  }, [])

  return { 
    status, 
    isConnected: status === 'connected', 
    on, 
    emit, 
    socket: socketRef.current 
  }
}
```

---

## 5. Xây dựng giao diện Chat tối giản
Bây giờ, chúng ta chỉ cần gọi Hook và hiển thị dữ liệu dựa trên `status`.

### File: `components/SocketChat.tsx`
```tsx
'use client'
import { useEffect, useState } from 'react'
import { useSocket } from '@/hooks/use-socket'

export default function SocketChat() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<any[]>([])
  const { status, isConnected, on, emit } = useSocket({ url: 'https://localhost:3001' })

  useEffect(() => {
    return on('receive-message', (data: any) => {
      setMessages((prev) => [...prev, data])
    })
  }, [on])

  const sendMessage = () => {
    if (input.trim()) {
      emit('send-message', { user: 'User', text: input })
      setInput('')
    }
  }

  return (
    <div className="p-5 border rounded max-w-md bg-white text-black shadow-lg">
      <div className="flex justify-between border-b pb-2 mb-4 font-bold items-center">
        <span>Realtime Chat</span>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${
            status === 'connected' ? 'bg-green-500' : 
            status === 'connecting' ? 'bg-yellow-500 animate-pulse' : 'bg-red-500'
          }`}></span>
          <span className="text-[10px] uppercase">{status}</span>
        </div>
      </div>
      <div className="h-64 overflow-y-auto mb-4 p-2 bg-gray-50 border rounded text-sm">
        {messages.map((msg, i) => (
          <div key={i} className="mb-2 border-b border-gray-100 last:border-0 pb-1">
            <div className="flex justify-between">
              <span className="font-bold text-blue-700">{msg.user}</span>
              <span className="text-[10px] text-gray-400">{msg.time}</span>
            </div>
            <p className="mt-1">{msg.text}</p>
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} className="border p-2 flex-1 rounded text-sm" placeholder="Type a message..." />
        <button onClick={sendMessage} disabled={!isConnected} className="bg-blue-600 text-white px-4 rounded text-sm">Send</button>
      </div>
    </div>
  )
}
```

---

## 6. Vận hành hệ thống
Để chạy cả hai server cùng lúc, hãy cập nhật `package.json`:

```json
"scripts": {
  "socket:server": "tsx socket-server/index.ts",
  "dev:socket": "concurrently \"npm run dev\" \"npm run socket:server\""
}
```

**Lệnh chạy duy nhất:** `npm run dev:socket`

---

## 💡 Tổng kết & Lưu ý quan trọng
1. **SSL là chìa khóa**: Nếu frontend dùng HTTPS, backend cũng phải dùng HTTPS.
2. **CORS**: Đừng quên khai báo URL frontend trong backend.
3. **Thực tế dự án**: Thư mục `socket-server` trong dự án này chỉ dùng để demo. Trong thực tế, team Backend sẽ đưa cho bạn 1 URL, bạn chỉ cần dùng Hook `useSocket` trỏ tới đó là xong.
4. **Deployment**: Tuyệt đối không deploy server socket này lên Vercel. Hãy dùng VPS (Render, Railway, DigitalOcean).

Hy vọng bài hướng dẫn này giúp bạn chinh phục được WebSocket trong Next.js! 

**Giờ thì hãy chạy câu lệnh trên và tận hưởng thành quả của mình nhé! Chúc các bạn thành công! 🚀**
