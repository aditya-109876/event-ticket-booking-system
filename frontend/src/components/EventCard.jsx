import { Calendar, MapPin, Ticket, Edit2, Trash2, PlusCircle } from 'lucide-react';

const categoryColors = {
  concert: 'bg-purple-100 text-purple-700',
  conference: 'bg-blue-100 text-blue-700',
  sports: 'bg-emerald-100 text-emerald-700',
  theatre: 'bg-amber-100 text-amber-800',
};

export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }) {
  const eventDate = new Date(event.date_time);
  const isPast = eventDate <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const bookDisabled = isPast || isSoldOut;
  const badgeClass = categoryColors[event.category?.toLowerCase()] || 'bg-slate-100 text-slate-700';

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeClass}`}>
            {event.category}
          </span>
          <span className="font-mono text-xs text-slate-400">{event.event_code}</span>
        </div>

        <h3 className="text-lg font-bold text-slate-900">{event.name}</h3>

        <div className="mt-3 space-y-1.5 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
            <span>{eventDate.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-500">Ticket Price</span>
            <p className="text-lg font-bold text-slate-900">₹{Number(event.ticket_price).toLocaleString('en-IN')}</p>
          </div>
          <span
            className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
              isSoldOut ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {isSoldOut ? 'Sold Out' : `${event.seats_available} seats left`}
          </span>
        </div>

        <button
          onClick={() => onBook(event)}
          disabled={bookDisabled}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
        >
          <Ticket className="h-4 w-4" />
          <span>{isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book Tickets'}</span>
        </button>

        {isAdmin && (
          <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3">
            <button
              onClick={() => onAddSeats(event)}
              className="flex items-center justify-center gap-1 rounded-lg bg-emerald-50 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              Seats
            </button>
            <button
              onClick={() => onEdit(event)}
              className="flex items-center justify-center gap-1 rounded-lg bg-slate-100 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={() => onDelete(event)}
              className="flex items-center justify-center gap-1 rounded-lg bg-rose-50 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
