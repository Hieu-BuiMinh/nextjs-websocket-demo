import { createServer } from 'node:https'
import { readFileSync } from 'node:fs'
import { Server, Socket } from 'socket.io'
import path from 'node:path'

// Định nghĩa interface cho dữ liệu tin nhắn
interface ChatMessage {
  user: string
  text: string
  socketId?: string
}

const port = 3001
const __dirname = process.cwd()

// Đọc chứng chỉ SSL
const httpsOptions = {
  key: readFileSync(path.join(__dirname, 'certificates', 'localhost-key.pem')),
  cert: readFileSync(path.join(__dirname, 'certificates', 'localhost.pem')),
}

const httpServer = createServer(httpsOptions)

const io = new Server(httpServer, {
  cors: {
    origin: "https://localhost:3000",
    methods: ["GET", "POST"]
  }
})

io.on('connection', (socket: Socket) => {
  console.log('🚀 TS Socket Server: Client connected:', socket.id)

  socket.on('send-message', (data: ChatMessage) => {
    console.log(`📩 [${data.user}]: ${data.text}`)
    // Phát lại cho tất cả client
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
  console.log(`\n==========================================`)
  console.log(`🚀 TS SOCKET SERVER IS RUNNING ON PORT ${port}`)
  console.log(`🔗 https://localhost:${port}`)
  console.log(`==========================================\n`)
})
