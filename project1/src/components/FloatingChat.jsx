import React from 'react'
import { MessageCircle } from 'lucide-react'

export default function FloatingChat() {
  return (
    <div className="fixed right-6 bottom-6 z-40">
      <button className="bg-amber-500 text-white p-4 rounded-full shadow-lg flex items-center gap-2">
        <MessageCircle /> Chat
      </button>
    </div>
  )
}
