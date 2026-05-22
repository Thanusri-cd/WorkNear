import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../services/firebase'
import WorkerCard from '../components/WorkerCard'

function haversine(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180
  const R = 6371 // km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export default function SearchResults() {
  const { profession } = useParams()
  const [location, setLocation] = useState(null)
  const [workers, setWorkers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadWorkers = async () => {
      setLoading(true)
      try {
        // get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((pos) => {
            setLocation({ lat: pos.coords.latitude, lon: pos.coords.longitude })
          }, () => setLocation(null))
        }

        // query workers by profession id or all
        let q
        if (profession) q = query(collection(db, 'workers'), where('professionId', '==', profession))
        else q = collection(db, 'workers')
        const snap = await getDocs(q)
        const docs = snap.docs.map(d => ({ id: d.id, ...d.data() }))

        // compute distance if we have location
        const enriched = docs.map(w => {
          const dist = (location && w.latitude && w.longitude) ? haversine(location.lat, location.lon, w.latitude, w.longitude) : null
          return { ...w, distance: dist ? (Math.round(dist * 10) / 10) : null }
        })

        // sort by distance if available
        enriched.sort((a, b) => {
          if (a.distance == null) return 1
          if (b.distance == null) return -1
          return a.distance - b.distance
        })

        setWorkers(enriched)
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error(err)
        setWorkers([])
      } finally {
        setLoading(false)
      }
    }
    loadWorkers()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profession, location?.lat])

  const title = profession ? profession.replace(/-/g, ' ') : 'All'

  return (
    <div className="container mx-auto px-4 mt-12">
      <h2 className="text-2xl font-bold mb-4">{title.charAt(0).toUpperCase() + title.slice(1)} nearby</h2>
      {loading ? <div>Loading…</div> : (
        <div className="grid gap-6 xl:grid-cols-2">
          {workers.map(w => (
            <WorkerCard key={w.id} worker={{
              id: w.id,
              name: w.name,
              profession: w.profession,
              avatar: w.profilePhoto,
              available: w.available,
              rate: w.pricePerHour,
              distance: w.distance,
              rating: w.rating || 'New',
              reviewsCount: w.reviewsCount || 0,
              phone: w.phone
            }} />
          ))}
        </div>
      )}
    </div>
  )
}
