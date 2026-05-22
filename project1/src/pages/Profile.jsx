import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { db } from '../services/firebase'
import { doc, getDoc, setDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore'


export default function Profile() {
  const navigate = useNavigate()
  const { user, userProfile, logout } = useAuth()
  const [loading, setLoading] = useState(true)
  const [workerData, setWorkerData] = useState(null)
  const [bookings, setBookings] = useState([])
  const [reviews, setReviews] = useState([])
  const [form, setForm] = useState({
    name: '',
    phone: '',
    profession: '',
    skills: '',
    experience: '',
    pricePerHour: '',
    available: true,
    online: true,
    address: '',
    profilePhotoFile: null,
    profilePhotoUrl: ''
  })

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return setLoading(false)
      setForm((current) => ({
        ...current,
        name: userProfile?.name || '',
        phone: userProfile?.phone || '',
        profilePhotoUrl: userProfile?.profilePhoto || ''
      }))

      if (userProfile?.role === 'worker') {
        const workerRef = doc(db, 'workers', user.uid)
        const snap = await getDoc(workerRef)
        if (snap.exists()) {
          const worker = snap.data()
          setWorkerData(worker)
          setForm((current) => ({
            ...current,
            profession: worker.profession || '',
            skills: worker.skills?.join(', ') || '',
            experience: worker.experience || '',
            phone: worker.phone || current.phone,
            pricePerHour: worker.pricePerHour || '',
            available: worker.available ?? true,
            online: worker.online ?? true,
            address: worker.address || '',
            profilePhotoUrl: worker.profilePhoto || current.profilePhotoUrl
          }))
        }

        const bookingQuery = query(collection(db, 'bookings'), where('userId', '==', user.uid))
        const bookingSnap = await getDocs(bookingQuery)
        setBookings(bookingSnap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })))

        const reviewsQuery = query(collection(db, 'reviews'), where('workerId', '==', user.uid))
        const reviewsSnap = await getDocs(reviewsQuery)
        setReviews(reviewsSnap.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() })))
      }

      setLoading(false)
    }
    loadProfile()
  }, [user, userProfile])

  const handleChange = (field) => (event) => {
    const value = event.target.type === 'file' ? event.target.files[0] : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleToggle = (field) => () => {
    setForm((prev) => ({ ...prev, [field]: !prev[field] }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!user) return
    setLoading(true)

    try {
      console.log('Saving worker profile')

      if (userProfile?.role === 'worker') {
        const workerData = {
          uid: user.uid,
          fullName: form.name,
          profession: form.profession,
          skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
          experience: form.experience,
          phone: form.phone,
          address: form.address,
          availability: form.available,
          pricePerHour: Number(form.pricePerHour) || 0,
          email: user.email || '',
          createdAt: serverTimestamp()
        }

        console.log(workerData)
        await setDoc(doc(db, 'workers', user.uid), workerData)
        console.log('Firestore success')
        navigate('/worker-dashboard')
      } else {
        alert('Only workers can save this profile.')
      }
    } catch (error) {
      console.error('Worker profile save failed:', error)
      alert(error.message || 'Could not save profile')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-6">Loading profile…</div>
  if (!user) return <div className="p-6">Please sign in to view your profile.</div>

  const isWorker = userProfile?.role === 'worker'
  const activeBookings = bookings.filter((booking) => booking.status === 'accepted' || booking.status === 'pending')
  const pendingBookings = bookings.filter((booking) => booking.status === 'pending')
  const completedBookings = bookings.filter((booking) => booking.status === 'completed')

  return (
    <div className="mx-auto mt-12 max-w-5xl space-y-8">
      <div className="card p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Account profile</p>
            <h1 className="mt-3 text-3xl font-bold text-slate-900">Hello, {form.name || 'there'}</h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">Update your WorkNear profile, role settings, and availability from one place.</p>
          </div>
          <div className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <img src={form.profilePhotoUrl || 'https://via.placeholder.com/160'} alt="Profile" className="h-20 w-20 rounded-3xl object-cover" />
            <div>
              <div className="text-sm text-slate-500">Role</div>
              <div className="mt-1 text-lg font-semibold text-slate-900">{isWorker ? 'Worker' : 'Customer'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="card p-8">
          <h2 className="text-xl font-semibold text-slate-900">Profile details</h2>
          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Full name</span>
                <input value={form.name} onChange={handleChange('name')} required className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Phone number</span>
                <input value={form.phone} onChange={handleChange('phone')} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Address</span>
                <input value={form.address} onChange={handleChange('address')} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
              </label>
            </div>

            {isWorker && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Profession</span>
                    <input value={form.profession} onChange={handleChange('profession')} required className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
                  </label>
                  <label className="block">
                    <span className="text-sm font-medium text-slate-700">Price per hour</span>
                    <input type="number" value={form.pricePerHour} onChange={handleChange('pricePerHour')} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
                  </label>
                </div>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Skills</span>
                  <input value={form.skills} onChange={handleChange('skills')} placeholder="e.g. plumbing, wiring, tiling" className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium text-slate-700">Experience</span>
                  <textarea value={form.experience} onChange={handleChange('experience')} rows={3} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500" />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3">
                    <input type="checkbox" checked={form.available} onChange={handleToggle('available')} className="h-4 w-4 rounded" />
                    <span className="text-sm text-slate-700">Available for work</span>
                  </label>
                  <label className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3">
                    <input type="checkbox" checked={form.online} onChange={handleToggle('online')} className="h-4 w-4 rounded" />
                    <span className="text-sm text-slate-700">Online status</span>
                  </label>
                </div>
              </>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Profile photo</span>
                <input type="file" accept="image/*" onChange={handleChange('profilePhotoFile')} className="mt-2" />
              </label>
              <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-medium text-slate-700">Current photo</p>
                <img src={form.profilePhotoUrl || 'https://via.placeholder.com/160'} alt="Profile preview" className="mt-3 h-28 w-28 rounded-3xl object-cover" />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button type="submit" className="rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700">Save changes</button>
              <button type="button" onClick={() => navigate('/')} className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700">Cancel</button>
            </div>
          </form>
        </div>

        <aside className="space-y-5">
          <div className="card p-6">
            <p className="text-sm uppercase tracking-[0.24em] text-brand-600">Account</p>
            <div className="mt-4 space-y-3 text-sm text-slate-600">
              <div>
                <div className="text-slate-900 font-semibold">Email</div>
                <div>{user.email}</div>
              </div>
              <div>
                <div className="text-slate-900 font-semibold">Role</div>
                <div>{userProfile?.role || 'Customer'}</div>
              </div>
              <div>
                <div className="text-slate-900 font-semibold">Joined</div>
                <div>{user.metadata?.creationTime ? new Date(user.metadata.creationTime).toLocaleDateString() : 'Unknown'}</div>
              </div>
            </div>
            <button onClick={() => logout().then(() => navigate('/'))} className="mt-6 w-full rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Logout
            </button>
          </div>

          {isWorker ? (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900">Worker insights</h3>
              <div className="mt-4 grid gap-3">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Average rating</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">{workerData?.rating || 0} ★</div>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Total reviews</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">{workerData?.reviewsCount || reviews.length}</div>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Live bookings</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">{activeBookings.length}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900">Customer summary</h3>
              <div className="mt-4 grid gap-3">
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Pending requests</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">{pendingBookings.length}</div>
                </div>
                <div className="rounded-3xl bg-slate-50 p-4">
                  <div className="text-sm text-slate-500">Completed jobs</div>
                  <div className="mt-2 text-xl font-semibold text-slate-900">{completedBookings.length}</div>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
