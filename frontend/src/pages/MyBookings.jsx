import { useEffect, useState } from 'react';
import {
  Calendar,
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Download,
  Ticket,
  IndianRupee,
  Receipt,
  AlertTriangle,
  X,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadBookings() {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/bookings/me');
      setBookings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function confirmCancelBooking() {
    if (!cancelTarget) return;
    setError('');
    setCancelling(true);
    try {
      await apiRequest(`/bookings/${cancelTarget.id}/cancel`, { method: 'POST' });
      setNotice(
        `Cancelled booking #${cancelTarget.id} for "${cancelTarget.event_name}" and returned ${cancelTarget.tickets} seat(s).`
      );
      setCancelTarget(null);
      loadBookings();
    } catch (err) {
      setError(err.message);
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  }

  function handleDownloadReceipt(b) {
    const eventDate = new Date(b.date_time).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' });
    const bookedAt = new Date(b.booked_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const total = Number(b.total_price).toLocaleString('en-IN');

    const receiptWindow = window.open('', '_blank', 'width=720,height=820');
    if (!receiptWindow) {
      alert('Please allow pop-ups in your browser to download the ticket receipt.');
      return;
    }

    receiptWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>EventBook Ticket & Receipt - #${b.id}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
    .ticket { max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; }
    .header { background: #4f46e5; color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { margin: 0; font-size: 22px; }
    .badge { background: #10b981; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .body { padding: 28px; }
    .event-title { font-size: 20px; font-weight: bold; margin: 0 0 6px; }
    .code { font-family: monospace; color: #64748b; font-size: 13px; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; border-top: 1px dashed #cbd5e1; border-bottom: 1px dashed #cbd5e1; padding: 18px 0; margin: 18px 0; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-size: 14px; font-weight: 600; margin-top: 3px; }
    .total-row { display: flex; justify-content: space-between; align-items: center; background: #eef2ff; padding: 14px 18px; border-radius: 10px; }
    .total-amount { font-size: 22px; font-weight: bold; color: #4338ca; }
    .footer { margin-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
    .actions { text-align: center; margin-top: 20px; }
    .btn { background: #4f46e5; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-size: 14px; cursor: pointer; }
    @media print { .actions { display: none; } body { background: #fff; padding: 0; } .ticket { border: none; } }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div>
        <h1>EventBook E-Ticket & Receipt</h1>
        <div style="font-size:12px;opacity:0.85;margin-top:4px;">Booking Reference: #EB-${String(b.id).padStart(5, '0')}</div>
      </div>
      <span class="badge">${b.status}</span>
    </div>
    <div class="body">
      <p class="event-title">${b.event_name}</p>
      <div class="code">Event Code: ${b.event_code} • Category: ${b.category}</div>
      <div class="grid">
        <div><div class="label">Attendee</div><div class="value">${user?.name || 'Guest'}</div></div>
        <div><div class="label">Email</div><div class="value">${user?.email || '-'}</div></div>
        <div><div class="label">Venue</div><div class="value">${b.venue}</div></div>
        <div><div class="label">Event Date & Time</div><div class="value">${eventDate}</div></div>
        <div><div class="label">Tickets Booked</div><div class="value">${b.tickets} Seat(s)</div></div>
        <div><div class="label">Booked On</div><div class="value">${bookedAt}</div></div>
      </div>
      <div class="total-row">
        <span style="font-weight:600;">Total Amount Paid</span>
        <span class="total-amount">₹${total}</span>
      </div>
      <div class="footer">Present this e-ticket at the venue entrance. Thank you for booking with EventBook!</div>
    </div>
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">Save as PDF / Print Ticket</button>
  </div>
</body>
</html>`);
    receiptWindow.document.close();
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const activeTickets = confirmedBookings.reduce((sum, b) => sum + Number(b.tickets || 0), 0);
  const cancelledTickets = bookings.filter((b) => b.status === 'cancelled').reduce((sum, b) => sum + Number(b.tickets || 0), 0);
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + Number(b.total_price || 0), 0);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="text-sm text-slate-500">View your confirmed tickets, download receipts, or cancel before an event starts</p>
      </div>

      {/* Summary Stats Row */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
            <Receipt className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Bookings</p>
            <p className="text-xl font-bold text-slate-900">{bookings.length}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Active Tickets</p>
            <p className="text-xl font-bold text-slate-900">{activeTickets}</p>
          </div>
        </div>


        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Cancelled Tickets</p>
            <p className="text-xl font-bold text-slate-900">{cancelledTickets}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <IndianRupee className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500">Total Spent (Confirmed)</p>
            <p className="text-xl font-bold text-slate-900">₹{totalSpent.toLocaleString('en-IN')}</p>
          </div>
        </div>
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

      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
          <p className="text-base font-medium text-slate-700">You have not booked any tickets yet.</p>
          <p className="mt-1 text-sm text-slate-500">Head to Events to book your first show.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const eventDate = new Date(b.date_time);
            const canCancel = b.status === 'confirmed' && eventDate > new Date();

            return (
              <div
                key={b.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{b.event_code}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{b.event_name}</h3>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      {b.venue}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      {eventDate.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5" />
                    Booked on {new Date(b.booked_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>

                <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:items-end sm:border-0 sm:pt-0">
                  <div className="flex items-center justify-between sm:block sm:text-right">
                    <p className="text-xs text-slate-500">{b.tickets} ticket(s)</p>
                    <p className="text-xl font-bold text-slate-900">
                      ₹{Number(b.total_price).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => handleDownloadReceipt(b)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 sm:flex-none cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download Ticket
                      </button>
                    )}

                    {canCancel && (
                      <button
                        onClick={() => setCancelTarget(b)}
                        className="flex-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 sm:flex-none cursor-pointer"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancel Confirmation Modal */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <AlertTriangle className="h-5 w-5 text-rose-600" />
                Cancel Booking?
              </h2>
              <button
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-600">
              Are you sure you want to cancel this booking? This action cannot be undone, and your seats will be returned to the event pool.
            </p>

            <div className="mb-5 space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Event</span>
                <span className="font-semibold text-slate-900 text-right">{cancelTarget.event_name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Seats to Return</span>
                <span className="font-semibold text-slate-900">{cancelTarget.tickets} Seat(s)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Booking Amount</span>
                <span className="font-bold text-rose-700">
                  ₹{Number(cancelTarget.total_price).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelTarget(null)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto cursor-pointer"
              >
                Keep Booking
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={confirmCancelBooking}
                className="w-full rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}