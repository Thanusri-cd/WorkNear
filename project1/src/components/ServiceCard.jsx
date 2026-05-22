import React from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function ServiceCard({ service }) {
  const navigate = useNavigate()
  const handleClick = () => {
    navigate(`/workers/${service.id}`)
  }

  return (
    <motion.div
      whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(15, 23, 42, 0.12)' }}
      onClick={handleClick}
      className="cursor-pointer overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 transition"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-brand-50 text-brand-600 text-2xl shadow-sm">
        {service.icon}
      </div>
      <h3 className="mt-5 text-lg font-semibold text-slate-900">{service.name}</h3>
      <p className="mt-2 text-sm text-slate-500">{service.count} pros available</p>
    </motion.div>
  )
}
