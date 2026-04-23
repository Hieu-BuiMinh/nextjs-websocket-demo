import React from 'react'
import SocketChat from '@/view/ws/pages/SocketChat'

function WSPageView() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4">
			<div className="max-w-4xl mx-auto text-center mb-10">
				<h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
					Next.js Real-time <span className="text-blue-600">Chat Demo</span>
				</h1>
				<p className="text-lg text-gray-600 max-w-2xl mx-auto">
					Experience seamless real-time communication built with Socket.io and Next.js. Open this page in
					multiple tabs to test the chat.
				</p>
			</div>
			<SocketChat />
		</div>
	)
}

export default WSPageView
