import React from 'react'
import { Check, CheckCheck } from 'lucide-react'

export default function MessageBubble({
  message,
  isOwn = false,
  showSender = true
}) {
  const formatTime = (timestamp) => {
    if (!timestamp?.toDate) return ''
    return timestamp.toDate().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div
      className={`flex w-full gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}
    >
      <div className={`flex max-w-xs flex-col gap-1 lg:max-w-md xl:max-w-lg`}>
        {showSender && !isOwn && (
          <div className="px-4 text-xs font-semibold uppercase text-slate-500">
            {message.senderName || 'User'}
          </div>
        )}

        <div
          className={`rounded-3xl px-4 py-3 ${
            isOwn
              ? 'bg-brand-600 text-white rounded-br-none'
              : 'bg-slate-100 text-slate-900 rounded-bl-none'
          }`}
        >
          <p className="break-words text-sm leading-relaxed whitespace-pre-wrap">
            {message.text}
          </p>
        </div>

        <div
          className={`flex items-center gap-1 px-4 text-xs ${
            isOwn ? 'justify-end text-brand-600' : 'justify-start text-slate-400'
          }`}
        >
          <span>{formatTime(message.createdAt)}</span>
          {isOwn && (
            message.seen ? (
              <CheckCheck size={12} />
            ) : (
              <Check size={12} />
            )
          )}
        </div>
      </div>
    </div>
  )
}
