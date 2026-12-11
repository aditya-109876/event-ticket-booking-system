import { useEffect, useState } from 'react';
import { Search, Plus, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import BookModal from '../components/BookModal';
import AdminEventModal from '../components/AdminEventModal';
import AddSeatsModal from '../components/AddSeatsModal';

const emptyFilters = {
  name: '',
  venue: '',
  category: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

export default function EventsDashboard() {
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(emptyFilters);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const [bookingEvent, setBookingEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [seatsEvent, setSeatsEvent] = useState(null);

  async function fetchEvents(activeFilters = null) {
    setLoading(true);
    setError('');
    try {
      const f = activeFilters ?? filters;
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => {
        if (v !== '') params.append(k, v);
      });
      const url = params.toString() ? `/events/search?${params.toString()}` : '/events';
      const data = await apiRequest(url);
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents(emptyFilters);
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    fetchEvents(filters);
  }

  function handleReset() {
    setFilters(emptyFilters);
    fetchEvents(emptyFilters);
  }

  async function handleDelete(event) {
    if (!window.confirm(`Delete "${event.name}"? This cannot be undone.`)) return;
    setError('');
    try {
      await apiRequest(`/events/${event.id}`, { method: 'DELETE' });
      setNotice(`Deleted "${event.name}".`);
      fetchEvents();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleActionSuccess(message) {
    setBookingEvent(null);
    setEditingEvent(null);
    setShowCreateModal(false);
    setSeatsEvent(null);
    setNotice(message);
    fetchEvents();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="text-sm text-slate-500">Discover and book tickets for upcoming live experiences</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Event</span>
          </button>
        )}
      </div>

      {notice && (
        <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {notice}
          </span>
          <button onClick={() => setNotice('')} className="text-xs font-semibold underline cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {error && (
        <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSearch}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            placeholder="Search event name..."
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Venue / city..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min ₹"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            title="Start Date"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            title="End Date"
          />
          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Filter Events</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </form>

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading events...</div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-medium text-slate-700">No upcoming events match your criteria.</p>
          <p className="mt-1 text-sm text-slate-500">Try resetting your filters or check back soon.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              isAdmin={isAdmin}
              onBook={setBookingEvent}
              onEdit={setEditingEvent}
              onDelete={handleDelete}
              onAddSeats={setSeatsEvent}
            />
          ))}
        </div>
      )}

      {bookingEvent && (
        <BookModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onSuccess={handleActionSuccess}
        />
      )}

      {(showCreateModal || editingEvent) && (
        <AdminEventModal
          event={editingEvent}
          onClose={() => { setShowCreateModal(false); setEditingEvent(null); }}
          onSuccess={handleActionSuccess}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onSuccess={handleActionSuccess}
        />
      )}
    </div>
  );
}
