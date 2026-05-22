import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { doc, getDoc, collection, addDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../services/firebase'

export default function BookingPage() {
  const { workerId } = useParams()
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [worker, setWorker] = useState(null)
  const [service, setService] = useState('Home repair')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [note, setNote] = useState('')
  const [location, setLocation] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const loadWorker = async () => {
      if (!workerId) return
      const ref = doc(db, 'workers', workerId)
      const snap = await getDoc(ref)
      if (snap.exists()) setWorker({ id: snap.id, ...snap.data() })
      setLoading(false)
    }
    loadWorker()
  }, [workerId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      navigate('/auth')
      return
    }

    setSubmitting(true)
    try {
      const booking = {
        customerId: user.uid,
        customerName: userProfile?.name || user.email,
        customerEmail: user.email || '',
        workerId: worker.id,
        workerName: worker.name,
        profession: worker.profession || '',
        service,
        price: worker.pricePerHour || 0,
        location,
        date,
        time,
        note,
        status: 'pending',
        createdAt: serverTimestamp()
      }
      const bookingRef = await addDoc(collection(db, 'bookings'), booking)
      await updateDoc(bookingRef, { bookingId: bookingRef.id })
      await addDoc(collection(db, 'notifications'), {
        userId: worker.id,
        message: `${booking.customerName} requested a booking for ${booking.service}.`,
        type: 'booking_request',
        createdAt: serverTimestamp(),
        read: false
      })
      alert('Booking request sent. The worker will review it soon.')
      navigate('/customer')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
      alert(err.message || 'Failed to send booking')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="p-6">Loading worker details…</div>
  if (!worker) return <div className="p-6">Worker not found.</div>

  return (
    <div className="mx-auto mt-12 max-w-3xl">
      <div className="card p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-brand-600">Booking request</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">{worker.name}</h1>
            <p className="mt-2 text-sm text-slate-500">{worker.profession} · ₹{worker.pricePerHour}/hr · {worker.available ? 'Available' : 'Offline'}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm text-slate-600">
            {worker.rating || 0} ★ · {worker.reviewsCount || 0} reviews
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Service</span>
            <input value={service} onChange={(e) => setService(e.target.value)} required className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Location</span>
            <input value={location} onChange={(e) => setLocation(e.target.value)} required className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Additional notes</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={4} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
          </label>
          <button type="submit" disabled={submitting} className="rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70">
            {submitting ? 'Sending request…' : 'Send booking request'}
          </button>
        </form>
      </div>
    </div>
  )
}
