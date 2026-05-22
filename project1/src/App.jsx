import React from 'react'
import { Routes, Route } from 'react-router-dom'
import DefaultLayout from './layouts/DefaultLayout'
import Home from './pages/Home'
import WorkerDashboard from './pages/WorkerDashboard'
import CustomerDashboard from './pages/CustomerDashboard'
import WorkerBookings from './pages/WorkerBookings'
import CustomerBookings from './pages/CustomerBookings'
import NotFound from './pages/NotFound'
import AuthPage from './pages/Auth'
import CompleteProfile from './pages/CompleteProfile'
import WorkerSetup from './pages/WorkerSetup'
import SearchResults from './pages/SearchResults'
import BookingPage from './pages/BookingPage'
import ChatPage from './pages/ChatPage'
import Profile from './pages/Profile'
import ProtectedRoute from './components/ProtectedRoute'
import RoleProtectedRoute from './components/RoleProtectedRoute'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<DefaultLayout />}>
        <Route index element={<Home />} />
        <Route path="auth" element={<AuthPage />} />
        <Route path="auth/google" element={<AuthPage />} />
        
        {/* Protected Routes - requires login */}
        <Route path="worker-dashboard" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['worker']}><WorkerDashboard /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="worker-bookings" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['worker']}><WorkerBookings /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="worker-setup" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['worker']}><WorkerSetup /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="customer-dashboard" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="customer-bookings" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['customer']}><CustomerBookings /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="worker" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['worker']}><WorkerDashboard /></RoleProtectedRoute></ProtectedRoute>} />
        <Route path="customer" element={<ProtectedRoute><RoleProtectedRoute allowedRoles={['customer']}><CustomerDashboard /></RoleProtectedRoute></ProtectedRoute>} />
        
        {/* Protected Routes - all authenticated users */}
        <Route path="complete-profile" element={<ProtectedRoute><CompleteProfile /></ProtectedRoute>} />
        <Route path="workers/:profession" element={<ProtectedRoute><SearchResults /></ProtectedRoute>} />
        <Route path="search/:profession" element={<ProtectedRoute><SearchResults /></ProtectedRoute>} />
        <Route path="book/:workerId" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
        <Route path="profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="chats" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
        <Route path="chat/:roomId" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
