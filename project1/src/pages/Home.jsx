import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { useAuth } from '../context/AuthContext'
import { db } from '../services/firebase'
import Hero from '../components/Hero'
import ServiceCard from '../components/ServiceCard'
import WorkerCard from '../components/WorkerCard'
import { services } from '../data/services'
import { workers } from '../data/workers'

const featureItems = [
  { title: 'Verified Professionals', description: 'Each worker is vetted and reviewed.', highlight: 'Trusted work.' },
  { title: 'Instant Booking', description: 'Book in minutes and start today.', highlight: 'Fast availability.' },
  { title: 'Live Tracking', description: 'Track your service in real-time.', highlight: 'Transparent journey.' },
  { title: 'Secure Payments', description: 'Pay safely through our checkout.', highlight: 'Cashless convenience.' }
]

export default function Home() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [bookingStats, setBookingStats] = useState({ pending: 0, accepted: 0, completed: 0 })

  useEffect(() => {
    const loadBookingStats = async () => {
      if (!user || !userProfile) return
      const roleKey = userProfile?.role === 'worker' ? 'workerId' : 'customerId'
      const q = query(collection(db, 'bookings'), where(roleKey, '==', user.uid))
      const snap = await getDocs(q)
      const stats = { pending: 0, accepted: 0, completed: 0 }
      snap.forEach((doc) => {
        const status = doc.data().status
        if (status && stats[status] !== undefined) stats[status] += 1
      })
      setBookingStats(stats)
    }
    loadBookingStats()
  }, [user, userProfile])

  return (
    <div className="space-y-16">
      <Hero />

      {user && (
        <section className="container mx-auto px-4">
          <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-soft transition hover:shadow-md">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-brand-600">Welcome back</p>
                <h2 className="mt-3 text-3xl font-bold text-slate-900">{userProfile?.name || user.email}</h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-500">
                  {userProfile?.role === 'worker'
                    ? `You're visible to nearby customers and can manage your availability from your profile.`
                    : `Search local professionals, book instantly, and track your service requests.`}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => navigate('/profile')}
                  className="rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  View profile
                </button>
                <button
                  onClick={() => navigate(userProfile?.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard')}
                  className="rounded-3xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Open dashboard
                </button>
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Role</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{userProfile?.role || 'Customer'}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Status</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{userProfile?.role === 'worker' ? (userProfile?.available ? 'Available' : 'Busy') : 'Browsing'}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Next action</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{userProfile?.role === 'worker' ? 'Update availability' : 'Book a worker'}</p>
              </div>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-brand-50 p-4">
                <p className="text-sm text-brand-700">Pending requests</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{bookingStats.pending}</p>
              </div>
              <div className="rounded-3xl bg-brand-50 p-4">
                <p className="text-sm text-brand-700">Accepted jobs</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{bookingStats.accepted}</p>
              </div>
              <div className="rounded-3xl bg-brand-50 p-4">
                <p className="text-sm text-brand-700">Completed jobs</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{bookingStats.completed}</p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="container mx-auto px-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Popular services</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Browse top categories</h2>
          </div>
          <p className="max-w-xl text-sm text-slate-500 md:text-right">
            Find a specialist for every task, from home repairs to learning and delivery.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      <section className="container mx-auto px-4">
        <div className="grid gap-5 lg:grid-cols-4">
          {featureItems.map((feature) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-soft"
            >
              <h3 className="text-lg font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-3 text-sm text-slate-500">{feature.description}</p>
              <p className="mt-4 text-sm font-semibold text-brand-600">{feature.highlight}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="nearby-workers" className="container mx-auto px-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">Nearby workers</p>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">Trusted professionals nearby</h2>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-slate-500">
            <button className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:border-brand-400 hover:text-brand-600">Sort by Nearby</button>
            <button className="rounded-full border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:border-brand-400 hover:text-brand-600">Filter</button>
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-2">
          {workers.map((worker) => (
            <WorkerCard key={worker.id} worker={worker} />
          ))}
        </div>
      </section>
    </div>
  )
}
