import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate, useLocation } from 'react-router-dom'

export default function AuthPage() {
  const { signup, login, signInWithGoogle } = useAuth()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const initialRole = params.get('role') === 'worker' || params.get('role') === 'customer' ? params.get('role') : 'customer'
  const [isSignup, setIsSignup] = useState(false)
  const [role, setRole] = useState(initialRole)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const autoGoogleAttempted = useRef(false)

  useEffect(() => {
    const shouldAutoGoogle = location.pathname.includes('/auth/google') || location.search.includes('google=1')
    const params = new URLSearchParams(location.search)
    const targetRole = params.get('role') === 'worker' || params.get('role') === 'customer' ? params.get('role') : 'customer'

    if (shouldAutoGoogle && !autoGoogleAttempted.current) {
      autoGoogleAttempted.current = true
      setLoading(true)
      ;(async () => {
        try {
          await signInWithGoogle(targetRole)
          navigate(targetRole === 'worker' ? '/worker-dashboard' : '/customer-dashboard')
        } catch (err) {
          console.error('Google sign-in failed', err)
          alert(err.message || 'Google sign-in failed')
        } finally {
          setLoading(false)
        }
      })()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname, location.search])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (isSignup) {
        await signup(email, password, role)
        alert('Account created')
        navigate(role === 'worker' ? '/worker-setup' : '/customer-dashboard')
      } else {
        const result = await login(email, password)
        const resolvedRole = result.profile?.role || 'customer'
        alert('Logged in')
        navigate(resolvedRole === 'worker' ? '/worker-setup' : '/customer-dashboard')
      }
    } catch (err) {
      alert(err.message)
    }
  }

  const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      await signInWithGoogle(role)
      navigate(role === 'worker' ? '/worker-setup' : '/customer-dashboard')
    } catch (err) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto mt-12 grid max-w-3xl gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="card p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Welcome back</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-900">{isSignup ? 'Create your account' : 'Sign in to WorkNear'}</h2>
          <p className="mt-3 text-sm text-slate-500">Use your email and password or continue directly with Google.</p>
          {isSignup && (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${role === 'customer' ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole('worker')}
                className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${role === 'worker' ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
              >
                Worker
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full items-center justify-center gap-3 rounded-3xl border border-slate-200 bg-white px-5 py-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h6.1c-.26 1.4-1.06 2.58-2.26 3.38v2.8h3.66c2.15-1.98 3.4-4.92 3.4-8.2z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.66-2.8c-1.02.68-2.33 1.08-3.62 1.08-2.78 0-5.14-1.87-5.98-4.42H2.56v2.78C4.38 20.88 7.95 23 12 23z" fill="#34A853" />
            <path d="M6.02 13.24a6.99 6.99 0 01-.37-2.24c0-.78.14-1.53.37-2.24V6.0H2.56A10.996 10.996 0 002 11.0c0 1.8.43 3.52 1.19 5.0l2.83-2.76z" fill="#FBBC05" />
            <path d="M12 5.16c1.62 0 3.08.56 4.23 1.65l3.17-3.16C17.45 2.02 14.97 1 12 1 7.95 1 4.38 3.12 2.56 6.0l3.46 2.8C6.86 7.03 9.22 5.16 12 5.16z" fill="#EA4335" />
          </svg>
          {loading ? 'Signing in with Google…' : 'Continue with Google'}
        </button>

        <div className="my-6 flex items-center gap-3 text-sm text-slate-400">
          <span className="h-px flex-1 bg-slate-200"></span>
          or use your email
          <span className="h-px flex-1 bg-slate-200"></span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
            <input
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-500"
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Password</span>
            <input
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              placeholder="Enter a secure password"
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand-500"
            />
          </label>
          <button
            type="submit"
            className="w-full rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-70"
          >
            {isSignup ? 'Create account' : 'Login'}
          </button>
          <button
            type="button"
            onClick={() => setIsSignup(!isSignup)}
            className="w-full rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            {isSignup ? 'Have an account? Sign in' : 'Create a new account'}
          </button>
        </form>
      </div>

      <div className="rounded-[32px] border border-slate-200 bg-brand-50 p-8 text-slate-900 shadow-soft">
        <h3 className="text-xl font-bold">Quick access with Google</h3>
        <p className="mt-4 text-sm text-slate-600">Use `https://your-app-url/auth/google` to open the login page and start Google sign-in immediately.</p>
        <div className="mt-6 space-y-4 text-sm text-slate-600">
          <div className="rounded-3xl bg-white/80 p-4">
            <p className="font-semibold text-slate-900">Why Google login?</p>
            <p className="mt-2">Secure, fast login with one tap when your Firebase project is configured correctly.</p>
          </div>
          <div className="rounded-3xl bg-white/80 p-4">
            <p className="font-semibold text-slate-900">Troubleshooting</p>
            <p className="mt-2">If you see API key errors, confirm your `.env` contains valid `VITE_FIREBASE_API_KEY` and `VITE_FIREBASE_AUTH_DOMAIN` values.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
