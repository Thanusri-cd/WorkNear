import React, { useState, useRef, useEffect } from 'react'
import { Send, Loader } from 'lucide-react'

export default function ChatInput({
  value = '',
  onChange = () => {},
  onSubmit = () => {},
  disabled = false,
  isLoading = false,
  placeholder = 'Type your message...'
}) {
  const textareaRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px'
    }
  }, [value])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault()
      onSubmit(e)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
          placeholder={disabled ? 'Open a conversation to send a message.' : placeholder}
          rows={1}
          className="w-full resize-none rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 disabled:cursor-not-allowed disabled:opacity-60 transition"
        />
        <div className="absolute bottom-3 right-4 text-xs text-slate-400">
          Ctrl+Enter to send
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">
          {value.length > 0 && `${value.length} characters`}
        </p>
        <button
          type="submit"
          disabled={disabled || !value.trim() || isLoading}
          className="inline-flex items-center gap-2 rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? (
            <>
              <Loader size={16} className="animate-spin" /> Sending…
            </>
          ) : (
            <>
              <Send size={16} /> Send
            </>
          )}
        </button>
      </div>
    </form>
  )
}
