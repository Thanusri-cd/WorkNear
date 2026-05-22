import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { db, storage } from '../services/firebase'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

export default function CompleteProfile() {
  const { user, userProfile, updateUserProfile } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: userProfile?.name || '',
    profession: '',
    skills: '',
    experience: '',
    phone: '',
    pricePerHour: '',
    available: true,
    latitude: null,
    longitude: null,
    profilePhoto: null,
    idFile: null
  })
  const [submitting, setSubmitting] = useState(false)

  if (!user) return <div className="p-6">Please sign in to complete your profile.</div>

  const onChange = (k) => (e) => {
    const val = e.target.type === 'file' ? e.target.files[0] : e.target.value
    setForm((s) => ({ ...s, [k]: val }))
  }

  const locate = () => {
    if (!navigator.geolocation) return alert('Geolocation not supported')
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm((s) => ({ ...s, latitude: pos.coords.latitude, longitude: pos.coords.longitude }))
    }, (err) => alert(err.message))
  }

  const uploadAsset = async (file, folder) => {
    if (!file) return null
    const path = `${folder}/${user.uid}/${Date.now()}_${file.name}`
    const r = ref(storage, path)
    await uploadBytes(r, file)
    return getDownloadURL(r)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const profileUrl = await uploadAsset(form.profilePhoto, 'profilePhotos')
      const idUrl = await uploadAsset(form.idFile, 'ids')
      const professionId = form.profession.trim().toLowerCase().replace(/\s+/g, '-')
      const workerDoc = {
        uid: user.uid,
        name: form.name,
        profession: form.profession,
        professionId,
        skills: form.skills ? form.skills.split(',').map(s => s.trim()) : [],
        experience: form.experience,
        phone: form.phone,
        pricePerHour: Number(form.pricePerHour) || 0,
        available: !!form.available,
        online: true,
        latitude: form.latitude,
        longitude: form.longitude,
        profilePhoto: profileUrl || userProfile?.profilePhoto || '',
        idFile: idUrl || '',
        rating: 0,
        reviewsCount: 0,
        createdAt: serverTimestamp()
      }

      // save to `workers` collection
      await setDoc(doc(db, 'workers', user.uid), workerDoc)

      // update users collection as role=worker
      await updateUserProfile(user.uid, { role: 'worker', name: form.name, profilePhoto: workerDoc.profilePhoto })

      alert('Profile saved — you are now visible to customers')
      navigate('/worker-dashboard')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err)
      alert(err.message || 'Failed to save profile')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto mt-12 max-w-3xl">
      <div className="card p-8">
        <h2 className="text-2xl font-bold mb-4">Complete Your Profile</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium">Full name</span>
            <input required value={form.name} onChange={(e) => setForm(s => ({...s, name: e.target.value}))} className="w-full" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Profession</span>
            <input required value={form.profession} onChange={(e) => setForm(s => ({...s, profession: e.target.value}))} className="w-full" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Skills (comma separated)</span>
            <input value={form.skills} onChange={(e) => setForm(s => ({...s, skills: e.target.value}))} className="w-full" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Experience</span>
            <input value={form.experience} onChange={(e) => setForm(s => ({...s, experience: e.target.value}))} className="w-full" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Phone number</span>
            <input value={form.phone} onChange={(e) => setForm(s => ({...s, phone: e.target.value}))} className="w-full" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">Price per hour (INR)</span>
            <input type="number" value={form.pricePerHour} onChange={(e) => setForm(s => ({...s, pricePerHour: e.target.value}))} className="w-full" />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Profile photo</span>
            <input type="file" accept="image/*" onChange={onChange('profilePhoto')} />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Aadhaar / ID (upload)</span>
            <input type="file" accept="image/*,.pdf" onChange={onChange('idFile')} />
          </label>

          <div className="flex items-center gap-4">
            <button type="button" onClick={locate} className="rounded-3xl border px-4 py-2">Use my location</button>
            <div>
              <div className="text-sm">Latitude: {form.latitude || '—'}</div>
              <div className="text-sm">Longitude: {form.longitude || '—'}</div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.available} onChange={(e) => setForm(s => ({...s, available: e.target.checked}))} />
              <span className="text-sm">Available for work</span>
            </label>
          </div>

          <div className="flex gap-3">
            <button disabled={submitting} className="rounded-3xl bg-brand-600 px-5 py-3 text-white">Save profile</button>
            <button type="button" onClick={() => navigate('/')} className="rounded-3xl border px-5 py-3">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
