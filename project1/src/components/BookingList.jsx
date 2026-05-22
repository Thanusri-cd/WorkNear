import BookingCard from './BookingCard'

export default function BookingList({
  bookings,
  emptyLabel,
  showActions = false,
  onAccept,
  onReject,
  currentUserId = null,
  currentUserRole = null
}) {
  if (!bookings?.length) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">
        {emptyLabel || 'No bookings found.'}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          showActions={showActions}
          onAccept={onAccept}
          onReject={onReject}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
        />
      ))}
    </div>
  )
}
