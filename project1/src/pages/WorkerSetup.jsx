import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../services/firebase'

const professions = ['Electrician', 'Plumber', 'Carpenter', 'Tutor', 'Mechanic', 'Maid', 'Delivery']

export default function WorkerSetup() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    profession: 'Electrician',
    skills: '',
    experience: '',
    pricePerHour: '',
    phone: '',
    address: '',
    availability: true,
    profilePhotoFile: null,
    profilePhotoPreview: ''
  })

  useEffect(() => {
    const load = async () => {
      if (!user) {
        navigate('/auth')
        return
      }

      if (userProfile?.role !== 'worker') {
        navigate('/customer-dashboard')
        return
      }

      const workerRef = doc(db, 'workers', user.uid)
      const snap = await getDoc(workerRef)
      if (snap.exists()) {
        navigate('/worker-dashboard')
        return
      }

      setForm((prev) => ({
        ...prev,
        name: userProfile?.name || '',
        profilePhotoPreview: userProfile?.profilePhoto || ''
      }))
      setLoading(false)
    }

    load()
  }, [user, userProfile, navigate])

  const handleChange = (field) => (event) => {
    const value = event.target.type === 'file' ? event.target.files[0] : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleToggle = () => {
    setForm((prev) => ({ ...prev, availability: !prev.availability }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!user) return

    setSubmitting(true)
    try {
      console.log('Saving worker profile')

      const workerData = {
        uid: user.uid,
        fullName: form.name,
        profession: form.profession,
        skills: form.skills.split(',').map((skill) => skill.trim()).filter(Boolean),
        experience: form.experience,
        phone: form.phone,
        address: form.address,
        availability: form.availability,
        pricePerHour: Number(form.pricePerHour) || 0,
        email: user.email || '',
        createdAt: serverTimestamp()
      }

      console.log(workerData)
      await setDoc(doc(db, 'workers', user.uid), workerData)
      console.log('Firestore success')

      navigate('/worker-dashboard')
    } catch (error) {
      console.error('Worker profile save failed:', error)
      alert(error.message || 'Failed to save worker profile')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600"></div>
          <p className="mt-4 text-slate-600">Loading worker setup…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto mt-12 max-w-4xl">
      <div className="card p-8">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-600">Worker setup</p>
          <h1 className="mt-3 text-3xl font-bold text-slate-900">Build your professional profile</h1>
          <p className="mt-2 text-sm text-slate-500">Add your details so customers can discover and hire you.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Full Name</span>
              <input
                required
                value={form.name}
                onChange={handleChange('name')}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Profession</span>
              <select
                value={form.profession}
                onChange={handleChange('profession')}
                required
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              >
                {professions.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Skills</span>
              <input
                value={form.skills}
                onChange={handleChange('skills')}
                placeholder="e.g. wiring, tiling, mentoring"
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Experience</span>
              <input
                value={form.experience}
                onChange={handleChange('experience')}
                placeholder="e.g. 5 years of experience"
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Price per hour</span>
              <input
                type="number"
                value={form.pricePerHour}
                onChange={handleChange('pricePerHour')}
                placeholder="Enter your rate"
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Phone number</span>
              <input
                value={form.phone}
                onChange={handleChange('phone')}
                placeholder="Enter your contact number"
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Address</span>
            <input
              value={form.address}
              onChange={handleChange('address')}
              placeholder="City, street and neighborhood"
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Profile image</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleChange('profilePhotoFile')}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500"
              />
            </label>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-700">Preview</p>
              <div className="mt-3 flex h-40 items-center justify-center rounded-3xl bg-white text-slate-400">
                {form.profilePhotoPreview ? (
                  <img src={form.profilePhotoPreview} alt="Profile preview" className="h-full rounded-3xl object-cover" />
                ) : (
                  <span>Upload your photo</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-3xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition hover:border-brand-500">
              <input type="checkbox" checked={form.availability} onChange={handleToggle} className="h-4 w-4 rounded" />
              <span>Available for hire</span>
            </label>
            <span className="rounded-full bg-brand-50 px-4 py-3 text-sm font-semibold text-brand-700">{form.availability ? 'Available' : 'Offline'}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={submitting} className="rounded-3xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
              {submitting ? 'Saving profile…' : 'Save and continue'}
            </button>
            <button type="button" onClick={() => navigate('/')} className="rounded-3xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
