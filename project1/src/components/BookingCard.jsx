import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import { Calendar, MapPin, Clock, User, DollarSign, MessageSquare } from 'lucide-react'

export default function BookingCard({
  booking,
  onAccept,
  onReject,
  showActions = false,
  currentUserId = null,
  currentUserRole = null
}) {
  const navigate = useNavigate()
  const createdAtText = booking.createdAt?.toDate ? new Date(booking.createdAt.toDate()).toLocaleString() : booking.createdAt ? new Date(booking.createdAt).toLocaleString() : ''

  // Generate room ID for messaging
  const getChatRoomId = () => {
    if (!currentUserId) return null
    const otherUserId = currentUserRole === 'worker' ? booking.customerId : booking.workerId
    if (!otherUserId) return null
    return `chat_${[currentUserId, otherUserId].sort().join('_')}`
  }

  const handleMessageClick = () => {
    const roomId = getChatRoomId()
    if (roomId) {
      navigate(`/chat/${roomId}`)
    }
  }

  const showMessageButton = booking.status === 'accepted' && currentUserId && getChatRoomId()

  return (
    <motion.article
      whileHover={{ y: -4, boxShadow: '0 18px 44px rgba(15, 23, 42, 0.12)' }}
      transition={{ duration: 0.25 }}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-slate-900">{booking.service || 'Service request'}</h2>
            <StatusBadge status={booking.status} />
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {booking.customerName ? `Customer: ${booking.customerName}` : `Worker: ${booking.workerName || 'Worker'}`}
            {booking.profession ? ` · ${booking.profession}` : ''}
          </p>
          {createdAtText && <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">Created {createdAtText}</p>}
        </div>
        <div className="text-right">
          {booking.price != null && (
            <div className="rounded-3xl bg-slate-100 px-4 py-2 text-lg font-semibold text-slate-900">₹{booking.price}</div>
          )}
          <div className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">Status</div>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 text-sm text-slate-700">
        <div className="flex items-center gap-2 rounded-3xl bg-slate-50 p-3">
          <User size={16} />
          <span>{booking.customerName || booking.customerEmail || 'Customer'}</span>
        </div>
        <div className="flex items-center gap-2 rounded-3xl bg-slate-50 p-3">
          <Calendar size={16} />
          <span>{booking.date || 'No date'} {booking.time ? `at ${booking.time}` : ''}</span>
        </div>
        <div className="flex items-center gap-2 rounded-3xl bg-slate-50 p-3">
          <MapPin size={16} />
          <span>{booking.location || 'Location not set'}</span>
        </div>
        <div className="flex items-center gap-2 rounded-3xl bg-slate-50 p-3">
          <DollarSign size={16} />
          <span>{booking.workerName || booking.profession || 'Worker'}</span>
        </div>
      </div>

      {booking.note && (
        <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
          <p className="font-semibold text-slate-900">Customer note</p>
          <p className="mt-2">{booking.note}</p>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        {showActions && booking.status === 'pending' && (
          <>
            <button
              type="button"
              onClick={() => onAccept?.(booking.id)}
              className="rounded-3xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onReject?.(booking.id)}
              className="rounded-3xl border border-slate-200 bg-white px-6 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Reject
            </button>
          </>
        )}

        {showMessageButton && (
          <button
            type="button"
            onClick={handleMessageClick}
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-50 border border-brand-200 px-6 py-2 text-sm font-semibold text-brand-600 transition hover:bg-brand-100"
          >
            <MessageSquare size={16} />
            Message
          </button>
        )}
      </div>
    </motion.article>
  )
}
