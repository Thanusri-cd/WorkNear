import React, { useState, useEffect } from 'react'
import { Menu, Search, LogOut, User, MessageSquare } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const navigate = useNavigate()
  const { user, userProfile, logout } = useAuth()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  return (
    <header className={`fixed inset-x-0 z-40 transition-all ${scrolled ? 'bg-white/95 shadow-md backdrop-blur-xl' : 'bg-white/80'} `}>
      <div className="container mx-auto flex items-center justify-between px-4 py-4">
        <div className="flex items-center gap-4">
          <div className="text-lg font-bold tracking-tight text-slate-900">WorkNear</div>
          <button
            onClick={() => document.getElementById('hero-search')?.scrollIntoView({ behavior: 'smooth' })}
            className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 md:flex"
          >
            <Search size={16} /> <span className="text-sm font-medium">Search services</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button
                onClick={() => navigate('/profile')}
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 md:inline-flex"
              >
                <User size={16} /> Profile
              </button>
              <button
                onClick={() => navigate('/chats')}
                className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 md:inline-flex"
              >
                <MessageSquare size={16} /> Chats
              </button>
              <button
                onClick={() => navigate(userProfile?.role === 'worker' ? '/worker-dashboard' : '/customer-dashboard')}
                className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 md:inline-flex"
              >
                Dashboard
              </button>
              <button
                onClick={handleLogout}
                className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                <LogOut size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => navigate('/auth')}
                className="hidden rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 md:inline-flex"
              >
                Login
              </button>
              <button
                onClick={() => navigate('/auth')}
                className="rounded-full bg-brand-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Sign up
              </button>
            </>
          )}
          <button className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 md:hidden hover:bg-brand-100">
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  )
}
