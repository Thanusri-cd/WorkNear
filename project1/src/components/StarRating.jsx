import { Star } from 'lucide-react'

export default function StarRating({ value, onChange, size = 24, readOnly = false }) {
  return (
    <div className="flex items-center gap-2">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = value >= star
        return (
          <button
            key={star}
            type="button"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            onClick={() => !readOnly && onChange?.(star)}
            className={`transition ${readOnly ? 'cursor-default' : 'hover:-translate-y-0.5'} ${filled ? 'text-yellow-500' : 'text-slate-300'}`}
          >
            <Star size={size} fill={filled ? 'currentColor' : 'none'} strokeWidth={filled ? 0 : 1.5} />
          </button>
        )
      })}
    </div>
  )
}
