import React from 'react'

export default function EmergencyBanner() {
  const handleEmergency = () => {
    document.getElementById('nearby-workers')?.scrollIntoView({ behavior: 'smooth' })
    alert('Jumping to nearby workers available for urgent help.')
  }

  return (
    <section className="rounded-xl p-6 my-6 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">Need urgent help?</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300">One-click to find an emergency worker near you.</p>
        </div>
        <button onClick={handleEmergency} className="px-4 py-2 bg-slate-900 text-white rounded-lg">
          Emergency Hire
        </button>
      </div>
    </section>
  )
}
