# Next.js WebSocket Demo (Standalone Architecture)

This project is a clean demonstration of how to implement stable WebSockets in Next.js 15 using a standalone Node.js server.

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run both servers (Frontend + Socket)**:
   ```bash
   npm run dev:socket
   ```

3. **Open the app**:
   Go to [https://localhost:3000](https://localhost:3000) (Ensure you accept the self-signed certificate for the socket server on port 3001 if needed).

## 🏗️ Architecture

- **Next.js Frontend**: Located in `app/` and `view/`.
- **Standalone Socket Server**: Located in `socket-server/`. Runs on port 3001.
- **Custom Hook**: `hooks/use-socket.ts` manages the connection lifecycle automatically.

## 📄 Documentation

For a deep dive into how this works, check out the guides:
- [Tiếng Việt: WEBSOCKET_GUIDE.md](./WEBSOCKET_GUIDE.md)
- [English: WEBSOCKET_GUIDE_EN.md](./WEBSOCKET_GUIDE_EN.md)

## 🛠️ Scripts

- `npm run dev`: Start Next.js development server.
- `npm run socket:server`: Start the standalone WebSocket server.
- `npm run dev:socket`: Start both simultaneously using `concurrently`.
"# nextjs-websocket-demo" 
