import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, ShieldCheck, Sparkles, MapPin, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function Hero() {
  const [location, setLocation] = useState('')
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!location && !query) {
      alert('Please enter your location or service search to continue.')
      return
    }
    navigate('/customer')
  }

  return (
    <section className="relative overflow-hidden rounded-[44px] bg-brand-600 text-white shadow-soft hero-glow px-6 py-10 md:px-10 md:py-16">
      <div className="absolute inset-0 opacity-60 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.35),_transparent_22%),radial-gradient(circle_at_top_right,_rgba(99,102,241,0.3),_transparent_20%)]"></div>
      <div className="absolute right-0 top-0 h-full w-full bg-[url('/src/assets/hero.png')] bg-cover bg-right opacity-20 mix-blend-screen"></div>
      <div className="relative z-10 container mx-auto grid gap-10 lg:grid-cols-[1.5fr_0.9fr] items-center">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 shadow-sm backdrop-blur-md">
            <MapPin size={18} /> Hyperlocal service platform
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Find Trusted Workers Near You
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/85 sm:text-xl">
            Instantly book verified electricians, plumbers, mechanics, tutors and more with fast local availability.
          </p>

          <motion.form
            onSubmit={handleSubmit}
            className="mt-10 grid gap-4 rounded-[24px] bg-white/95 p-4 shadow-xl sm:grid-cols-[1fr_1fr_auto]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Location</span>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or area"
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-brand-500"
              />
            </label>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Service</span>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Electrician, plumber, cleaner..."
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-brand-500"
              />
            </label>
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-2xl bg-brand-700 px-6 py-4 text-base font-semibold text-white transition hover:bg-brand-800"
            >
              <Search size={18} /> Find Workers
            </button>
          </motion.form>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-3xl bg-white/10 p-4 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
              <ShieldCheck size={20} className="text-white" />
              Verified local professionals with ratings.
            </div>
            <div className="flex items-center gap-3 rounded-3xl bg-white/10 p-4 text-sm font-semibold text-white shadow-lg backdrop-blur-md">
              <Sparkles size={20} className="text-white" />
              Fast bookings and premium service experience.
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup&role=worker')}
              className="rounded-3xl bg-white px-5 py-3 text-sm font-semibold text-brand-700 transition hover:bg-slate-100"
            >
              Worker sign up
            </button>
            <button
              type="button"
              onClick={() => navigate('/auth?mode=signup&role=customer')}
              className="rounded-3xl border border-white/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Customer sign up
            </button>
          </div>
        </div>

        <motion.div
          className="relative rounded-[32px] border border-white/15 bg-white/10 p-6 shadow-xl backdrop-blur-xl"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="flex items-center gap-3 rounded-3xl bg-white/15 px-4 py-3 text-sm text-white">
            <AlertTriangle size={20} className="text-white" />
            Emergency help available instantly
          </div>
          <h2 className="mt-6 text-2xl font-bold text-white">Need urgent help?</h2>
          <p className="mt-3 text-white/80">Get a verified worker at your door in minutes with priority booking.</p>
          <button
            type="button"
            onClick={() => document.getElementById('nearby-workers')?.scrollIntoView({ behavior: 'smooth' })}
            className="mt-6 inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-brand-700 transition hover:bg-slate-100"
          >
            Emergency Hire
          </button>

          <div className="mt-8 grid gap-3 rounded-[28px] bg-white/10 p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white">
                <MapPin size={18} />
              </span>
              <div>
                <div className="text-sm font-semibold">Fast local booking</div>
                <p className="text-sm text-white/70">Find workers near you in seconds.</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white">
                <ShieldCheck size={18} />
              </span>
              <div>
                <div className="text-sm font-semibold">Verified professionals</div>
                <p className="text-sm text-white/70">Every worker is background checked.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
