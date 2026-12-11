import { useState } from 'react';
import { X, Ticket, AlertCircle, CheckCircle2, PartyPopper, ArrowLeft, ShieldCheck, Download } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { openPrintableReceipt } from '../utils/receipt';

export default function BookModal({ event, onClose, onSuccess }) {
  const { user } = useAuth();
  const [step, setStep] = useState('select'); // 'select' | 'confirm' | 'success'
  const [tickets, setTickets] = useState(1);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const ticketCount = Number(tickets) || 0;
  const totalPrice = Number(event.ticket_price) * ticketCount;

  function handleProceedToConfirm(e) {
    e.preventDefault();
    setError('');
    if (!Number.isInteger(ticketCount) || ticketCount < 1) {
      setError('Please enter a whole number of at least 1 ticket.');
      return;
    }
    if (ticketCount > event.seats_available) {
      setError(`Only ${event.seats_available} seat(s) available.`);
      return;
    }
    setStep('confirm');
  }

  async function handleConfirmBooking() {
    setError('');
    setLoading(true);
    try {
      const booking = await apiRequest(`/events/${event.id}/book`, {
        method: 'POST',
        body: JSON.stringify({ tickets: ticketCount }),
      });
      setConfirmedBooking(booking);
      setStep('success');
    } catch (err) {
      setError(err.message);
      setStep('select');
    } finally {
      setLoading(false);
    }
  }

  function handleFinish() {
    onSuccess(`Booked ${ticketCount} ticket(s) for "${event.name}"!`);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 sm:p-6 shadow-2xl">
        {/* STEP 1: Select Ticket Count */}
        {step === 'select' && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Book Tickets</h2>
              <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-xl bg-slate-50 p-3.5 text-sm border border-slate-100">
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

            <form onSubmit={handleProceedToConfirm} className="space-y-4">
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
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-teal-50 px-4 py-3">
                <span className="text-sm font-medium text-teal-900">Total Price</span>
                <span className="text-xl font-bold text-teal-700">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 sm:w-auto cursor-pointer"
                >
                  <Ticket className="h-4 w-4" />
                  <span>Review & Confirm</span>
                </button>
              </div>
            </form>
          </>
        )}

        {/* STEP 2: Confirmation Popup */}
        {step === 'confirm' && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <ShieldCheck className="h-5 w-5 text-teal-600" />
                Confirm Your Booking
              </h2>
              <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-600">
              Please review your booking details before confirming:
            </p>

            <div className="mb-5 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Event</span>
                <span className="font-semibold text-slate-900 text-right">{event.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Venue</span>
                <span className="font-medium text-slate-700 text-right">{event.venue}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tickets</span>
                <span className="font-semibold text-slate-900">{ticketCount} Seat(s)</span>
              </div>
              <div className="flex justify-between gap-2 border-t border-slate-200 pt-2.5">
                <span className="font-semibold text-slate-700">Total Payable</span>
                <span className="text-lg font-extrabold text-teal-700">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={loading}
                onClick={() => setStep('select')}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:w-auto cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Go Back</span>
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmBooking}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60 sm:w-auto cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{loading ? 'Confirming...' : 'Yes, Confirm Booking'}</span>
              </button>
            </div>
          </>
        )}

        {/* STEP 3: Animated Congratulations Popup + Instant Download Ticket */}
        {step === 'success' && (
          <div className="py-3 text-center">
            <div className="relative mx-auto mb-4 flex h-20 w-20 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-30" />
              <div className="relative flex h-16 w-16 animate-bounce items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg">
                <PartyPopper className="h-8 w-8" />
              </div>
            </div>

            <h2 className="text-2xl font-extrabold text-slate-900">Congratulations!</h2>
            <p className="mt-1 text-sm text-slate-600">
              Your tickets for <span className="font-semibold text-slate-900">{event.name}</span> are confirmed.
            </p>

            <div className="my-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-mono text-xs text-emerald-700">
                Booking Ref: #EB-{String(confirmedBooking?.id || 0).padStart(5, '0')}
              </p>
              <p className="mt-1 text-base font-bold">
                {ticketCount} Seat(s) • ₹{Number(confirmedBooking?.total_price ?? totalPrice).toLocaleString('en-IN')}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Download your e-ticket now or anytime later from My Bookings.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => openPrintableReceipt({ booking: confirmedBooking, event, user })}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 py-2.5 text-sm font-semibold text-teal-700 hover:bg-teal-100 cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Ticket</span>
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 rounded-xl bg-teal-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}