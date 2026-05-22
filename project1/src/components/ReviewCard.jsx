import { Star, Calendar } from 'lucide-react'

export default function ReviewCard({ review }) {
  const createdAtText = review.createdAt?.toDate ? new Date(review.createdAt.toDate()).toLocaleDateString() : review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently'

  return (
    <article className="rounded-3xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold text-slate-900">{review.customerName || 'Customer'}</p>
          <p className="mt-1 text-sm text-slate-500">{review.reviewText || review.comment || 'No review text provided.'}</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-700">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-slate-900 shadow-sm">
            <Star size={14} className="text-yellow-500" />
            {review.rating || 0}
          </span>
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Calendar size={14} />
            {createdAtText}
          </span>
        </div>
      </div>
    </article>
  )
}
