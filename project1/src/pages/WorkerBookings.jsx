import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { collection, query, where, onSnapshot, orderBy, doc, updateDoc } from 'firebase/firestore'
import { db } from '../services/firebase'
import BookingList from '../components/BookingList'
import { CheckCircle, Clock, AlertCircle } from 'lucide-react'

export default function WorkerBookings() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('pending')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return undefined
    }

    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('workerId', '==', user.uid),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(bookingsQuery, (snapshot) => {
      setBookings(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })))
      setLoading(false)
    }, (error) => {
      console.error('Worker bookings listener failed:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  const updateBookingStatus = async (bookingId, status) => {
    try {
      await updateDoc(doc(db, 'bookings', bookingId), { status })
    } catch (error) {
      console.error('Failed to update booking status:', error)
      alert('Unable to update booking. Please try again.')
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"></div>
          <p className="mt-4 text-slate-600">Listening for incoming booking requests…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-600">Please sign in to manage incoming bookings.</p>
        <button onClick={() => navigate('/auth')} className="mt-4 rounded-3xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-700">Sign in</button>
      </div>
    )
  }

  const pending = bookings.filter((booking) => booking.status === 'pending')
  const accepted = bookings.filter((booking) => booking.status === 'accepted')
  const rejected = bookings.filter((booking) => booking.status === 'rejected')
  const completed = bookings.filter((booking) => booking.status === 'completed')
  const inProgress = bookings.filter((booking) => booking.status === 'in-progress')

  const tabs = [
    { key: 'pending', label: 'Pending', icon: <Clock size={16} /> },
    { key: 'accepted', label: 'Accepted', icon: <CheckCircle size={16} /> },
    { key: 'in-progress', label: 'In progress', icon: <Clock size={16} /> },
    { key: 'rejected', label: 'Rejected', icon: <AlertCircle size={16} /> },
    { key: 'completed', label: 'Completed', icon: <CheckCircle size={16} /> }
  ]

  const filteredBookings = bookings.filter((booking) => booking.status === tab)

  return (
    <div className="mx-auto mt-12 max-w-6xl space-y-8 pb-8">
      <div className="card p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Worker bookings</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">Incoming booking requests</h1>
            <p className="mt-2 text-sm text-slate-500">Review, accept, or reject bookings in real time as customers submit requests.</p>
          </div>
          <button onClick={() => navigate('/worker-dashboard')} className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Back to dashboard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="card p-6">
          <div className="text-sm text-slate-500">Pending</div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{pending.length}</div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-slate-500">Accepted</div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{accepted.length}</div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-slate-500">In progress</div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{inProgress.length}</div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-slate-500">Rejected</div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{rejected.length}</div>
        </div>
        <div className="card p-6">
          <div className="text-sm text-slate-500">Completed</div>
          <div className="mt-3 text-3xl font-bold text-slate-900">{completed.length}</div>
        </div>
      </div>

      <div className="card p-6">
        <div className="flex flex-wrap gap-3">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-2 rounded-3xl px-4 py-2 text-sm font-semibold transition ${tab === item.key ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <BookingList
        bookings={filteredBookings}
        emptyLabel={`No ${tab} bookings yet.`}
        showActions={tab === 'pending'}
        onAccept={updateBookingStatus}
        onReject={updateBookingStatus}
        currentUserId={user?.uid}
        currentUserRole={userProfile?.role}
      />
    </div>
  )
}
