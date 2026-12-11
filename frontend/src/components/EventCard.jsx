import { Calendar, MapPin, Ticket, Edit2, Trash2, PlusCircle, Music, Briefcase, Trophy, Sparkles } from 'lucide-react';

const categoryStyles = {
  concert: {
    gradient: 'from-purple-600 to-indigo-600',
    badge: 'bg-purple-100 text-purple-700',
    Icon: Music,
  },
  conference: {
    gradient: 'from-blue-600 to-cyan-600',
    badge: 'bg-blue-100 text-blue-700',
    Icon: Briefcase,
  },
  sports: {
    gradient: 'from-emerald-600 to-teal-600',
    badge: 'bg-emerald-100 text-emerald-700',
    Icon: Trophy,
  },
  theatre: {
    gradient: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-100 text-amber-800',
    Icon: Sparkles,
  },
};

export default function EventCard({ event, isAdmin, onBook, onEdit, onDelete, onAddSeats }) {
  const eventDate = new Date(event.date_time);
  const isPast = eventDate <= new Date();
  const isSoldOut = event.seats_available <= 0;
  const bookDisabled = isPast || isSoldOut;

  const style = categoryStyles[event.category?.toLowerCase()] || {
    gradient: 'from-slate-700 to-slate-800',
    badge: 'bg-slate-100 text-slate-700',
    Icon: Sparkles,
  };
  const CategoryIcon = style.Icon;

  const seatBarPercent = Math.min(100, Math.max(0, Math.round((event.seats_available / 150) * 100)));
  const seatBarColor = isSoldOut
    ? 'bg-rose-500'
    : event.seats_available <= 15
    ? 'bg-amber-500'
    : 'bg-emerald-500';

  return (
    <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      {/* Colored Category Banner */}
      <div className={`bg-gradient-to-r ${style.gradient} px-5 py-4 text-white`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-semibold capitalize backdrop-blur-xs">
            <CategoryIcon className="h-3.5 w-3.5" />
            {event.category}
          </span>
          <span className="rounded-md bg-black/20 px-2 py-0.5 font-mono text-xs text-white/90">
            {event.event_code}
          </span>
        </div>
        <h3 className="mt-3 line-clamp-2 text-lg font-bold leading-snug">{event.name}</h3>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2 text-sm text-slate-600">
          <p className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />
            <span className="truncate">{event.venue}</span>
          </p>
          <p className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-500" />
            <span>{eventDate.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </p>
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-2 flex items-end justify-between">
            <div>
              <span className="text-xs text-slate-400">Starting at</span>
              <p className="text-xl font-extrabold text-slate-900">
                ₹{Number(event.ticket_price).toLocaleString('en-IN')}
              </p>
            </div>
            <span
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                isSoldOut
                  ? 'bg-rose-50 text-rose-700'
                  : event.seats_available <= 15
                  ? 'bg-amber-50 text-amber-700'
                  : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {isSoldOut ? 'Sold Out' : `${event.seats_available} seats left`}
            </span>
          </div>

          <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all ${seatBarColor}`}
              style={{ width: isSoldOut ? '100%' : `${Math.max(8, seatBarPercent)}%` }}
            />
          </div>

          <button
            onClick={() => onBook(event)}
            disabled={bookDisabled}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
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
    </div>
  );
}