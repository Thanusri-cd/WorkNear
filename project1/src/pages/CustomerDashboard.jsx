import React, { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs, query, where, addDoc, serverTimestamp, updateDoc, doc, onSnapshot, orderBy } from 'firebase/firestore'
import { db } from '../services/firebase'
import { CheckCircle, Clock, AlertCircle, Star, Calendar, User, DollarSign, TrendingUp, Search } from 'lucide-react'
import ReviewModal from '../components/ReviewModal'

export default function CustomerDashboard() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [reviewDrafts, setReviewDrafts] = useState({})
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('active')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return undefined
    }

    const bookingsQuery = query(collection(db, 'bookings'), where('customerId', '==', user.uid), orderBy('createdAt', 'desc'))
    const unsubscribe = onSnapshot(bookingsQuery, (snapshot) => {
      setBookings(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
      setLoading(false)
    }, (error) => {
      console.error('Customer bookings listener failed:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  const submitReview = async (booking) => {
    const draft = reviewDrafts[booking.id]
    if (!draft || !draft.rating) {
      alert('Please select a rating.')
      return
    }

    setReviewSubmitting(true)
    try {
      const reviewData = {
        bookingId: booking.id,
        customerId: user.uid,
        customerName: userProfile?.name || booking.customerName,
        workerId: booking.workerId,
        workerName: booking.workerName,
        rating: draft.rating,
        reviewText: draft.reviewText || '',
        createdAt: serverTimestamp()
      }

      const reviewRef = await addDoc(collection(db, 'reviews'), reviewData)
      await updateDoc(reviewRef, { reviewId: reviewRef.id })
      await updateDoc(doc(db, 'bookings', booking.id), { reviewed: true })

      const reviewQuery = query(collection(db, 'reviews'), where('workerId', '==', booking.workerId))
      const reviewSnap = await getDocs(reviewQuery)
      const allReviews = reviewSnap.docs.map((d) => d.data())
      const reviewCount = allReviews.length
      const avgRating = reviewCount > 0 ? Number((allReviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount).toFixed(1)) : 0

      await updateDoc(doc(db, 'workers', booking.workerId), {
        rating: avgRating,
        reviewsCount: reviewCount
      })

      alert('Review submitted. Thank you!')
      setReviewDrafts((prev) => ({ ...prev, [booking.id]: { rating: 0, reviewText: '' } }))
      setReviewModalOpen(false)
      setSelectedBooking(null)
    } catch (err) {
      console.error('Error submitting review:', err)
      alert(err.message || 'Failed to submit review')
    } finally {
      setReviewSubmitting(false)
    }
  }

  const handleDraftChange = (bookingId, field) => (e) => {
    const value = field === 'rating' ? Number(e.target.value) : e.target.value
    setReviewDrafts((prev) => ({
      ...prev,
      [bookingId]: {
        ...prev[bookingId],
        [field]: value
      }
    }))
  }

  const openReviewModal = (booking) => {
    setSelectedBooking(booking)
    setReviewDrafts((prev) => ({
      ...prev,
      [booking.id]: prev[booking.id] || { rating: 0, reviewText: '' }
    }))
    setReviewModalOpen(true)
  }

  const closeReviewModal = () => {
    setReviewModalOpen(false)
    setSelectedBooking(null)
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

  const activeBookings = bookings.filter((b) => b.status !== 'completed' && b.status !== 'rejected')
  const completedBookings = bookings.filter((b) => b.status === 'completed')
  const pendingReviewCount = completedBookings.filter(b => !b.reviewed).length

  return (
    <div className="space-y-6 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome back, {userProfile?.name || 'Customer'}! 👋</h1>
          <p className="mt-2 text-slate-600">Book services, track your jobs, and review your workers</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card p-6 border-l-4 border-l-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-600">Active Bookings</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">{activeBookings.length}</div>
            </div>
            <TrendingUp size={32} className="text-blue-500 opacity-20" />
          </div>
        </div>

        <div className="card p-6 border-l-4 border-l-green-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-600">Completed</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">{completedBookings.length}</div>
            </div>
            <CheckCircle size={32} className="text-green-500 opacity-20" />
          </div>
        </div>

        <div className="card p-6 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-slate-600">Pending Reviews</div>
              <div className="mt-2 text-3xl font-bold text-slate-900">{pendingReviewCount}</div>
            </div>
            <Star size={32} className="text-purple-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('active')}
            className={`px-4 py-3 font-semibold transition-colors ${
              activeTab === 'active'
                ? 'border-b-2 border-b-brand-600 text-brand-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Active Bookings ({activeBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-4 py-3 font-semibold transition-colors ${
              activeTab === 'completed'
                ? 'border-b-2 border-b-brand-600 text-brand-600'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Completed ({completedBookings.length})
          </button>
        </div>
      </div>

      {/* Active Bookings Tab */}
      {activeTab === 'active' && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Your Active Bookings</h3>
          {activeBookings.length === 0 ? (
            <div className="text-center py-12">
              <Search size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">No active bookings. Browse services to get started!</p>
              <button onClick={() => navigate('/')} className="mt-4 rounded-3xl bg-brand-600 px-6 py-2 text-sm font-semibold text-white hover:bg-brand-700">
                Browse Services
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {activeBookings.map((booking) => (
                <div key={booking.id} className={`rounded-3xl border-2 p-5 transition-all ${getStatusColor(booking.status)}`}>
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-lg text-slate-900">{booking.service || 'Service'}</span>
                        <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(booking.status)} border`}>
                          {getStatusIcon(booking.status)}
                          {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    {booking.price && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">₹{booking.price}</div>
                        <div className="text-xs text-slate-600">Total cost</div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm text-slate-700">
                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span>{booking.workerName || 'Worker'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>{booking.date} at {booking.time}</span>
                    </div>
                    {booking.duration && (
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <span>{booking.duration}</span>
                      </div>
                    )}
                    {booking.location && (
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span>{booking.location}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-current opacity-50">
                    <button
                      onClick={() => navigate(`/chat/${booking.id}`)}
                      className="rounded-3xl bg-brand-600 text-white px-5 py-2 text-sm font-semibold hover:bg-brand-700 transition"
                    >
                      Message Worker
                    </button>
                    {booking.status === 'pending' && (
                      <button
                        onClick={() => alert('Booking cancellation feature coming soon')}
                        className="rounded-3xl border border-current bg-transparent px-5 py-2 text-sm font-semibold hover:opacity-80 transition"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Completed Tab */}
      {activeTab === 'completed' && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Completed Bookings</h3>
          {completedBookings.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-600">No completed bookings yet. They will appear here after completion!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {completedBookings.map((booking) => (
                <div key={booking.id} className="rounded-3xl border-2 border-green-200 bg-green-50 p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="font-semibold text-lg text-slate-900">{booking.service || 'Service'}</span>
                        <span className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-700 border border-green-200">
                          <CheckCircle size={16} />
                          Completed
                        </span>
                      </div>
                    </div>
                    {booking.price && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">₹{booking.price}</div>
                        <div className="text-xs text-slate-600">Total paid</div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm text-slate-700 mb-4">
                    <div className="flex items-center gap-2">
                      <User size={16} />
                      <span>{booking.workerName || 'Worker'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />
                      <span>{booking.date}</span>
                    </div>
                  </div>

                  {!booking.reviewed && (
                    <div className="pt-4 border-t border-green-200">
                      <button
                        onClick={() => openReviewModal(booking)}
                        className="rounded-3xl bg-brand-600 text-white px-5 py-3 text-sm font-semibold hover:bg-brand-700 transition w-full"
                      >
                        Leave a review
                      </button>
                    </div>
                  )}
                  {booking.reviewed && (
                    <div className="pt-4 border-t border-green-200">
                      <p className="text-sm text-green-700 font-semibold">✓ Review submitted</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <ReviewModal
        open={reviewModalOpen}
        booking={selectedBooking}
        draft={selectedBooking ? reviewDrafts[selectedBooking.id] : { rating: 0, reviewText: '' }}
        onRatingChange={(value) => selectedBooking && handleDraftChange(selectedBooking.id, 'rating')({ target: { value } })}
        onTextChange={(value) => selectedBooking && handleDraftChange(selectedBooking.id, 'reviewText')({ target: { value } })}
        onClose={closeReviewModal}
        onSubmit={() => selectedBooking && submitReview(selectedBooking)}
        submitting={reviewSubmitting}
      />
    </div>
  )
}
