import { useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';

function toLocalInputValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

export default function AdminEventModal({ event, onClose, onSuccess }) {
  const isEdit = Boolean(event);
  const [form, setForm] = useState({
    eventCode: event?.event_code || '',
    name: event?.name || '',
    venue: event?.venue || '',
    category: event?.category || 'concert',
    dateTime: event ? toLocalInputValue(event.date_time) : '',
    ticketPrice: event?.ticket_price ?? '',
    seatsAvailable: event?.seats_available ?? '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        eventCode: form.eventCode,
        name: form.name,
        venue: form.venue,
        category: form.category,
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        ...(isEdit ? {} : { seatsAvailable: Number(form.seatsAvailable) }),
      };

      if (isEdit) {
        await apiRequest(`/events/${event.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        onSuccess(`Updated "${payload.name}" successfully.`);
      } else {
        await apiRequest('/events', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onSuccess(`Created "${payload.name}" successfully.`);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">{isEdit ? 'Edit Event' : 'Add New Event'}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 border border-rose-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Event Code (Unique)</label>
            <input
              type="text"
              required
              placeholder="EVT-2026-05"
              value={form.eventCode}
              onChange={(e) => updateField('eventCode', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Category</label>
            <select
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Event Name</label>
            <input
              type="text"
              required
              placeholder="Tech Summit 2026"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Venue</label>
            <input
              type="text"
              required
              placeholder="Bengaluru Convention Center"
              value={form.venue}
              onChange={(e) => updateField('venue', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-slate-700">Date & Time</label>
            <input
              type="datetime-local"
              required
              value={form.dateTime}
              onChange={(e) => updateField('dateTime', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className={isEdit ? 'sm:col-span-2' : ''}>
            <label className="mb-1 block text-xs font-medium text-slate-700">Ticket Price (₹)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              required
              value={form.ticketPrice}
              onChange={(e) => updateField('ticketPrice', e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {!isEdit ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">Seats Available</label>
              <input
                type="number"
                min={0}
                step={1}
                required
                value={form.seatsAvailable}
                onChange={(e) => updateField('seatsAvailable', e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          ) : (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 sm:col-span-2">
              Live seat count ({event.seats_available}) is preserved during edits. Use the <strong>+ Seats</strong> button to add seats safely.
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 pt-2 sm:col-span-2 sm:flex-row sm:justify-end">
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
              className="w-full rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700 disabled:opacity-60 sm:w-auto cursor-pointer"
            >
              {loading ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}