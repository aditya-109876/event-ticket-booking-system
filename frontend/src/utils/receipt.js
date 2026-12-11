export function openPrintableReceipt({ booking, event, user }) {
  const eventName = booking.event_name || event?.name || 'Event';
  const eventCode = booking.event_code || event?.event_code || '-';
  const category = booking.category || event?.category || '-';
  const venue = booking.venue || event?.venue || '-';
  const rawDate = booking.date_time || event?.date_time;
  const eventDate = rawDate
    ? new Date(rawDate).toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' })
    : '-';
  const bookedAt = booking.booked_at
    ? new Date(booking.booked_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const total = Number(booking.total_price || 0).toLocaleString('en-IN');

  const receiptWindow = window.open('', '_blank', 'width=720,height=820');
  if (!receiptWindow) {
    alert('Please allow pop-ups in your browser to download the ticket receipt.');
    return;
  }

  receiptWindow.document.write(`<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <title>EventBook Ticket & Receipt - #${booking.id}</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; }
    .ticket { max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1e293b, #0f766e); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { margin: 0; font-size: 22px; }
    .badge { background: #10b981; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .body { padding: 28px; }
    .event-title { font-size: 20px; font-weight: bold; margin: 0 0 6px; }
    .code { font-family: monospace; color: #64748b; font-size: 13px; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; border-top: 1px dashed #cbd5e1; border-bottom: 1px dashed #cbd5e1; padding: 18px 0; margin: 18px 0; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-size: 14px; font-weight: 600; margin-top: 3px; }
    .total-row { display: flex; justify-content: space-between; align-items: center; background: #f0fdfa; padding: 14px 18px; border-radius: 10px; border: 1px solid #99f6e4; }
    .total-amount { font-size: 22px; font-weight: bold; color: #0f766e; }
    .footer { margin-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
    .actions { text-align: center; margin-top: 20px; }
    .btn { background: #0f766e; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-size: 14px; cursor: pointer; }
    @media print { .actions { display: none; } body { background: #fff; padding: 0; } .ticket { border: none; } }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="header">
      <div>
        <h1>EventBook E-Ticket & Receipt</h1>
        <div style="font-size:12px;opacity:0.85;margin-top:4px;">Booking Reference: #EB-${String(booking.id).padStart(5, '0')}</div>
      </div>
      <span class="badge">${booking.status || 'confirmed'}</span>
    </div>
    <div class="body">
      <p class="event-title">${eventName}</p>
      <div class="code">Event Code: ${eventCode} • Category: ${category}</div>
      <div class="grid">
        <div><div class="label">Attendee</div><div class="value">${user?.name || 'Guest'}</div></div>
        <div><div class="label">Email</div><div class="value">${user?.email || '-'}</div></div>
        <div><div class="label">Venue</div><div class="value">${venue}</div></div>
        <div><div class="label">Event Date & Time</div><div class="value">${eventDate}</div></div>
        <div><div class="label">Tickets Booked</div><div class="value">${booking.tickets} Seat(s)</div></div>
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