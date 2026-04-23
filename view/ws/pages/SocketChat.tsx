'use client'

import { useEffect, useState } from 'react'
import { useSocket } from '@/hooks/use-socket'

export default function SocketChat() {
	const [input, setInput] = useState('')
	const [messages, setMessages] = useState<{ user: string; text: string; time: string }[]>([])

	// Connect to standalone server on port 3001
	const { status, isConnected, on, emit } = useSocket({ url: 'https://localhost:3001' })

	useEffect(() => {
		// Listen for incoming messages from server
		const cleanup = on('receive-message', (data: any) => {
			setMessages((prev) => [
				...prev,
				{
					user: data.user,
					text: data.text,
					time: data.time, // Received from server
				},
			])
		})
		return cleanup
	}, [on])

	const sendMessage = () => {
		if (input.trim()) {
			emit('send-message', { user: 'User', text: input })
			setInput('')
		}
	}

	return (
		<div className="p-5 border mx-auto rounded shadow-sm max-w-md bg-white">
			<div className="mb-4 font-bold border-b pb-2 flex justify-between items-center text-black">
				<span>Chat Demo</span>
				<div className="flex items-center gap-2">
					<span
						className={`w-2 h-2 rounded-full ${
							status === 'connected'
								? 'bg-green-500'
								: status === 'connecting'
									? 'bg-yellow-500 animate-pulse'
									: 'bg-red-500'
						}`}
					></span>
					<span
						className={`text-[10px] font-medium ${
							status === 'connected'
								? 'text-green-600'
								: status === 'connecting'
									? 'text-yellow-600'
									: 'text-red-600'
						}`}
					>
						{status.toUpperCase()}
					</span>
				</div>
			</div>

			<div className="h-64 overflow-y-auto mb-4 border p-2 bg-gray-50 text-black rounded text-sm">
				{messages.map((msg, i) => (
					<div key={i} className="mb-2 border-b border-gray-100 last:border-0 pb-1">
						<div className="flex justify-between items-start">
							<span className="font-bold text-blue-700">{msg.user}</span>
							<span className="text-[10px] text-gray-400">{msg.time}</span>
						</div>
						<p className="mt-1">{msg.text}</p>
					</div>
				))}
			</div>

			<div className="flex gap-2">
				<input
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
					className="border p-2 flex-1 text-black rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
					placeholder="Type a message..."
				/>
				<button
					onClick={sendMessage}
					disabled={!isConnected}
					className="bg-blue-600 text-white px-4 rounded text-sm font-medium hover:bg-blue-700 disabled:bg-gray-300 transition-colors"
				>
					Send
				</button>
			</div>
		</div>
	)
}

