import { useState } from 'react';
import { X, Ticket, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function BookModal({ event, onClose, onSuccess }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const totalPrice = Number(event.ticket_price) * (Number(tickets) || 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest(`/events/${event.id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets: Number(tickets) }),
      });
      onSuccess(`Booked ${tickets} ticket(s) for ${event.name}!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Book Tickets</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mb-4 rounded-xl bg-slate-50 p-3 text-sm">
          <p className="font-semibold text-slate-900">{event.name}</p>
          <p className="text-slate-600">{event.venue}</p>
          <p className="mt-1 text-xs text-slate-500">
            ₹{Number(event.ticket_price).toLocaleString('en-IN')} / ticket • {event.seats_available} seats available
          </p>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 border border-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Number of Tickets</label>
            <input
              type="number"
              min={1}
              max={event.seats_available}
              step={1}
              required
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl bg-indigo-50 px-4 py-3">
            <span className="text-sm font-medium text-indigo-900">Total Price</span>
            <span className="text-xl font-bold text-indigo-700">₹{totalPrice.toLocaleString('en-IN')}</span>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 sm:w-auto cursor-pointer"
            >
              <Ticket className="h-4 w-4" />
              <span>{loading ? 'Booking...' : 'Confirm Booking'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}