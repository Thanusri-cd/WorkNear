import React from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import FloatingChat from '../components/FloatingChat'

export default function DefaultLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface-50">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 pt-28 pb-10">
        <Outlet />
      </main>
      <Footer />
      <FloatingChat />
    </div>
  )
}
