import { useEffect, useState } from 'react';
import { Search, Plus, RotateCcw, CheckCircle2, AlertCircle, Calendar, Ticket, Layers, Trash2, X } from 'lucide-react';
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

const quickCategories = [
  { label: 'All Events', value: '' },
  { label: 'Concerts', value: 'concert' },
  { label: 'Conferences', value: 'conference' },
  { label: 'Sports', value: 'sports' },
  { label: 'Theatre', value: 'theatre' },
];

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
  const [deletingEvent, setDeletingEvent] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function fetchEvents(activeFilters = null) {
    setLoading(true);
    setError('');
    try {
      const f = activeFilters ?? filters;
      const params = new URLSearchParams();
      Object.entries(f).forEach(([k, v]) => {
        if (v === '') return;
        if (k === 'startDate') {
          const [y, m, d] = v.split('-').map(Number);
          params.append(k, new Date(y, m - 1, d, 0, 0, 0, 0).toISOString());
        } else if (k === 'endDate') {
          const [y, m, d] = v.split('-').map(Number);
          params.append(k, new Date(y, m - 1, d + 1, 0, 0, 0, 0).toISOString());
        } else {
          params.append(k, v);
        }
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

  function handleQuickCategory(catValue) {
    const next = { ...filters, category: catValue };
    setFilters(next);
    fetchEvents(next);
  }

  function handleReset() {
    setFilters(emptyFilters);
    fetchEvents(emptyFilters);
  }

  async function confirmDelete() {
    if (!deletingEvent) return;
    setDeleting(true);
    setError('');
    try {
      await apiRequest(`/events/${deletingEvent.id}`, { method: 'DELETE' });
      setNotice(`Deleted "${deletingEvent.name}".`);
      setDeletingEvent(null);
      fetchEvents();
    } catch (err) {
      setError(err.message);
      setDeletingEvent(null);
    } finally {
      setDeleting(false);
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

  const totalSeats = events.reduce((sum, ev) => sum + Number(ev.seats_available || 0), 0);
  const uniqueCategories = new Set(events.map((ev) => ev.category)).size;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-800/90 via-teal-800/85 to-emerald-900/80 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">
              Live Ticketing Platform
            </span>
            <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Explore Upcoming Events</h1>
            <p className="mt-1 max-w-xl text-sm text-teal-100">
              Filter by category, venue, date, or price—and lock in your seats instantly with real-time availability.
            </p>
          </div>

          {isAdmin && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 self-start rounded-xl bg-white px-5 py-3 text-sm font-bold text-teal-700 shadow-md transition hover:bg-teal-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Event</span>
            </button>
          )}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 sm:max-w-lg">
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-xs">
            <p className="flex items-center gap-1.5 text-xs text-teal-100">
              <Calendar className="h-3.5 w-3.5" /> Events
            </p>
            <p className="mt-0.5 text-xl font-bold">{events.length}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-xs">
            <p className="flex items-center gap-1.5 text-xs text-teal-100">
              <Ticket className="h-3.5 w-3.5" /> Open Seats
            </p>
            <p className="mt-0.5 text-xl font-bold">{totalSeats}</p>
          </div>
          <div className="rounded-xl bg-white/10 px-3 py-2.5 backdrop-blur-xs">
            <p className="flex items-center gap-1.5 text-xs text-teal-100">
              <Layers className="h-3.5 w-3.5" /> Categories
            </p>
            <p className="mt-0.5 text-xl font-bold">{uniqueCategories}</p>
          </div>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="mb-4 flex flex-wrap gap-2">
        {quickCategories.map((cat) => (
          <button
            key={cat.label}
            onClick={() => handleQuickCategory(cat.value)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
              filters.category === cat.value
                ? 'bg-teal-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
            }`}
          >
            {cat.label}
          </button>
        ))}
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

      {/* Search & Filter Panel */}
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
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          <input
            type="text"
            placeholder="Venue / city..."
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
          />
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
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
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max ₹"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 sm:col-span-2">
            <input
              type={filters.startDate ? 'date' : 'text'}
              placeholder="Date (From)"
              onFocus={(e) => { e.target.type = 'date'; }}
              onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              title="Date (From)"
            />
            <input
              type={filters.endDate ? 'date' : 'text'}
              placeholder="Date (To)"
              onFocus={(e) => { e.target.type = 'date'; }}
              onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              title="Date (To)"
            />
          </div>
          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              <Search className="h-4 w-4" />
              <span>Apply Filters</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center justify-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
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
              onDelete={setDeletingEvent}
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

      {deletingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Delete Event</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">This action cannot be undone</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDeletingEvent(null)}
                disabled={deleting}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold text-slate-900 dark:text-white">{deletingEvent.name}</span>?
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingEvent(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Keep Event
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}