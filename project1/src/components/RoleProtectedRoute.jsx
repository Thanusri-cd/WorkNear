import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function RoleProtectedRoute({ children, allowedRoles = [] }) {
  const { user, userProfile, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"></div>
          <p className="mt-4 text-slate-600">Loading…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/auth" replace />
  }

  const userRole = userProfile?.role || 'customer'

  if (!allowedRoles.includes(userRole)) {
    const redirectPath = userRole === 'worker' ? '/worker-dashboard' : '/customer-dashboard'
    return <Navigate to={redirectPath} replace />
  }

  return children
}
