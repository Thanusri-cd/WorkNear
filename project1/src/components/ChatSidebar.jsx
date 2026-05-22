import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, MessageSquare, Clock } from 'lucide-react'

export default function ChatSidebar({
  rooms = [],
  participantNames = {},
  currentRoomId = null,
  onNavigateHome = () => {}
}) {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft h-fit lg:sticky lg:top-32">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Messages</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">Your chats</h2>
        </div>
        <button
          onClick={onNavigateHome}
          className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 transition flex items-center gap-2"
        >
          <ArrowLeft size={16} /> Home
        </button>
      </div>

      <div className="mt-6 space-y-3 max-h-[70vh] overflow-y-auto">
        {rooms.length === 0 ? (
          <div className="rounded-3xl bg-slate-50 p-6 text-sm text-slate-500">
            <div className="flex flex-col items-center gap-2">
              <MessageSquare size={20} className="text-slate-400" />
              No conversations yet. Start by chatting with a worker from the service search results.
            </div>
          </div>
        ) : (
          rooms.map((room) => {
            const otherId = room.participants?.find((id) => id !== user.uid)
            const otherName = otherId ? participantNames[otherId] : null
            const isActive = currentRoomId === room.id

            return (
              <button
                key={room.id}
                onClick={() => navigate(`/chat/${room.id}`)}
                className={`w-full rounded-3xl border transition p-4 text-left ${
                  isActive
                    ? 'border-brand-400 bg-brand-50 shadow-soft'
                    : 'border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {otherName ? `Chat with ${otherName}` : room.workerId === user.uid ? 'Customer chat' : 'Worker chat'}
                    </div>
                    <p className="mt-1 text-xs text-slate-500 truncate">{room.lastMessage || 'No messages yet'}</p>
                  </div>
                  <div className="text-xs font-medium uppercase text-slate-400 whitespace-nowrap">
                    {room.lastUpdated?.toDate
                      ? room.lastUpdated.toDate().toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric'
                        })
                      : 'Recent'}
                  </div>
                </div>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
