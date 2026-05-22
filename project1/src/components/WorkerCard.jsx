import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function WorkerCard({ worker }) {
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleHire = () => {
    if (worker.id) navigate(`/book/${worker.id}`)
    else alert(`Booking ${worker.name} for ${worker.profession}.`)
  }

  const handleCall = () => {
    if (worker.phone) window.location.href = `tel:${worker.phone}`
    else alert(`Calling ${worker.name}.`)
  }

  const handleChat = () => {
    if (!user) {
      navigate('/auth')
      return
    }
    if (worker.id) {
      const roomId = `chat_${[user.uid, worker.id].sort().join('_')}`
      navigate(`/chat/${roomId}`)
    }
  }

  const distanceLabel = typeof worker.distance === 'number' ? `${worker.distance} km away` : worker.distance || 'Distance unknown'

  return (
    <motion.div
      whileHover={{ y: -8, boxShadow: '0 24px 60px rgba(15, 23, 42, 0.12)' }}
      className="card overflow-hidden rounded-[32px] p-6 transition"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <img src={worker.avatar} alt={worker.name} className="h-24 w-24 rounded-3xl object-cover shadow-md" />
        <div className="flex-1">
          <div className="flex flex-col gap-2 text-slate-900 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-semibold">{worker.name}</h3>
              <p className="text-sm text-slate-500">{worker.profession}</p>
            </div>
            <div className="rounded-2xl border border-brand-100 bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">{worker.available ? 'Available' : 'Offline'}</div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
            <span className="font-semibold text-slate-900">₹{worker.rate}/hr</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{distanceLabel}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{worker.rating} ★</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">{worker.reviewsCount || 0} reviews</span>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button onClick={handleHire} className="flex-1 rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700">
          Hire Now
        </button>
        <button onClick={handleChat} className="flex-1 rounded-3xl border border-brand-100 bg-brand-50 px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-brand-100">
          Chat
        </button>
        <button onClick={handleCall} className="flex-1 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
          Call
        </button>
      </div>
    </motion.div>
  )
}
