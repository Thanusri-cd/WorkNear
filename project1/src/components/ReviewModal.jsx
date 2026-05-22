import { motion, AnimatePresence } from 'framer-motion'
import StarRating from './StarRating'

export default function ReviewModal({ open, booking, draft, onRatingChange, onTextChange, onClose, onSubmit, submitting }) {
  if (!open || !booking) return null

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 py-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="w-full max-w-xl rounded-[32px] bg-white p-8 shadow-2xl"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 30, opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-brand-600">Leave a review</p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">{booking.service}</h2>
              <p className="mt-1 text-sm text-slate-500">Review {booking.workerName} for completed booking.</p>
            </div>
            <button type="button" onClick={onClose} className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">
              Close
            </button>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <p className="text-sm font-medium text-slate-700">Rating</p>
              <div className="mt-3">
                <StarRating value={draft.rating || 0} onChange={onRatingChange} />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">Review</label>
              <textarea
                value={draft.reviewText || ''}
                onChange={(e) => onTextChange(e.target.value)}
                rows={5}
                className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-brand-500"
                placeholder="Describe your experience with the worker"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={onClose} className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={onSubmit} disabled={submitting} className="rounded-3xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-70">
                {submitting ? 'Submitting…' : 'Submit review'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
