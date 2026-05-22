import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { doc, getDoc, collection, query, where, updateDoc, onSnapshot, orderBy } from 'firebase/firestore'
import { db } from '../services/firebase'
import { CheckCircle, Clock, AlertCircle, Star, Calendar, User, DollarSign, TrendingUp } from 'lucide-react'
import ReviewCard from '../components/ReviewCard'

export default function WorkerDashboard() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [worker, setWorker] = useState(null)
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('bookings')

  useEffect(() => {
    if (!user || userProfile?.role !== 'worker') {
      setLoading(false)
      return undefined
    }

    let unsubscribeBookings = () => {}
    let unsubscribeNotifications = () => {}
    let unsubscribeReviews = () => {}

    const loadWorker = async () => {
      try {
        const workerRef = doc(db, 'workers', user.uid)
        const workerSnap = await getDoc(workerRef)
        if (workerSnap.exists()) setWorker(workerSnap.data())
      } catch (error) {
        console.error('Error loading worker profile:', error)
      }
    }

    const subscribeBookings = () => {
      const bookingQuery = query(collection(db, 'bookings'), where('workerId', '==', user.uid), orderBy('createdAt', 'desc'))
      unsubscribeBookings = onSnapshot(bookingQuery, (snapshot) => {
        setBookings(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      }, (error) => {
        console.error('Worker bookings listener failed:', error)
      })
    }

    const subscribeReviews = () => {
      const reviewQuery = query(collection(db, 'reviews'), where('workerId', '==', user.uid), orderBy('createdAt', 'desc'))
      unsubscribeReviews = onSnapshot(reviewQuery, (snapshot) => {
        setReviews(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      }, (error) => {
        console.error('Worker reviews listener failed:', error)
      })
    }

    const subscribeNotifications = () => {
      const notificationsQuery = query(
        collection(db, 'notifications'),
        where('userId', '==', user.uid),
        where('read', '==', false)
      )
      unsubscribeNotifications = onSnapshot(notificationsQuery, (snapshot) => {
        setNotifications(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
      }, (error) => {
        console.error('Worker notifications listener failed:', error)
      })
    }

    loadWorker()
    subscribeBookings()
    subscribeNotifications()
    setLoading(false)

    return () => {
      unsubscribeBookings()
      unsubscribeNotifications()
      unsubscribeReviews()
    }
  }, [user, userProfile])

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const ref = doc(db, 'bookings', bookingId)
      await updateDoc(ref, { status })
      setBookings((prev) => prev.map((booking) => (booking.id === bookingId ? { ...booking, status } : booking)))
    } catch (error) {
      console.error('Error updating booking:', error)
      alert('Failed to update booking status')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'accepted':
        return 'bg-blue-50 text-blue-700 border-blue-200'
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200'
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200'
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle size={18} />
      case 'completed':
        return <CheckCircle size={18} />
      case 'pending':
        return <Clock size={18} />
      case 'rejected':
        return <AlertCircle size={18} />
      default:
        return <Clock size={18} />
    }
  }

  const pendingBookings = bookings.filter((b) => b.status === 'pending')
  const acceptedBookings = bookings.filter((b) => b.status === 'accepted')
  const completedBookings = bookings.filter((b) => b.status === 'completed')
  const avgRating = reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : 'New'

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"></div>
          <p className="mt-4 text-slate-600">Loading your dashboard…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="card p-8 text-center">
        <AlertCircle size={48} className="mx-auto text-slate-400 mb-4" />
        <p className="text-slate-600">Please sign in to view your dashboard.</p>
        <button onClick={() => navigate('/auth')} className="mt-4 rounded-3xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-700">Sign in</button>
      </div>
    )
  }

  if (userProfile?.role !== 'worker') {
    return <div className="p-6">This page is for workers only.</div>
  }

  if (!worker) {
    return (
      <div className="mx-auto mt-12 max-w-3xl">
        <div className="card p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Worker profile needed</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900">Build your WorkNear profile</h2>
          <p className="mt-3 text-sm text-slate-500">Complete your worker setup to start receiving customer requests and managing bookings.</p>
          <button onClick={() => navigate('/worker-setup')} className="mt-8 rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700">
            Setup my profile
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <img
                src={worker.profilePhoto || userProfile?.profilePhoto || 'https://via.placeholder.com/160'}
                alt={worker.name || userProfile?.name || 'Worker'}
                className="h-24 w-24 rounded-3xl object-cover shadow-sm"
              />
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Worker profile</p>
                <h1 className="mt-3 text-3xl font-bold text-slate-900">{worker.name || userProfile?.name || 'Worker'}</h1>
                <p className="mt-2 text-sm text-slate-500">{worker.profession || 'Profession not set'}</p>
                <p className="mt-3 text-sm text-slate-500">{worker.address || 'Address not set'}</p>
              </div>
            </div>

            <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-semibold text-slate-700">Availability</span>
                <span className={`rounded-full px-3 py-1 text-sm font-semibold ${worker.availability ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                  {worker.availability ? 'Available' : 'Offline'}
                </span>
              </div>
              <button onClick={() => navigate('/profile')} className="rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">
                Edit profile
              </button>
              <div className="rounded-3xl bg-white p-4 text-sm text-slate-600 shadow-sm">
                <p className="font-semibold text-slate-900">Notifications</p>
                <p className="mt-2">{notifications.length} unread</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-4">
          <div className="card p-6">
            <p className="text-sm text-slate-500">Earnings</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">₹{worker.earnings || '0'}</p>
            <p className="mt-2 text-sm text-slate-500">Earnings placeholder</p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-slate-500">Ratings</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{avgRating}</p>
            <p className="mt-2 text-sm text-slate-500">{reviews.length} review(s)</p>
          </div>
          <div className="card p-6">
            <p className="text-sm text-slate-500">Active jobs</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{acceptedBookings.length}</p>
            <p className="mt-2 text-sm text-slate-500">{pendingBookings.length} pending request(s)</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Booking requests</h3>
            <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">{bookings.length} total</span>
          </div>
          {bookings.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No booking requests yet. Share your profile and stay available.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {bookings.map((b) => (
                <li key={b.id} className="rounded-3xl border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{b.service}</p>
                      <p className="text-sm text-slate-500">{b.customerName} · {b.date} at {b.time}</p>
                    </div>
                    <div className="rounded-2xl border px-3 py-1 text-sm font-semibold text-slate-700">{b.status}</div>
                  </div>
                  {b.status === 'pending' && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button onClick={() => updateBookingStatus(b.id, 'accepted')} className="rounded-3xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700">Accept</button>
                      <button onClick={() => updateBookingStatus(b.id, 'rejected')} className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Reject</button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900">Latest reviews</h3>
          {reviews.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">No reviews yet. Complete jobs to collect ratings.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {reviews.slice(0, 3).map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
