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

  const doc = receiptWindow.document;
  doc.open();
  doc.write('<!doctype html><html><head><meta charset="UTF-8" /><title>EventBook Ticket &amp; Receipt</title></head><body></body></html>');
  doc.close();

  const style = doc.createElement('style');
  style.textContent = `
    body { font-family: Arial, sans-serif; background: #f8fafc; color: #0f172a; padding: 32px; margin: 0; }
    .ticket { max-width: 600px; margin: 0 auto; background: #fff; border: 1px solid #cbd5e1; border-radius: 16px; overflow: hidden; }
    .header { background: linear-gradient(135deg, #1e293b, #0f766e); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; }
    .header h1 { margin: 0; font-size: 22px; }
    .ref { font-size: 12px; opacity: 0.85; margin-top: 4px; }
    .badge { background: #10b981; color: #fff; padding: 4px 12px; border-radius: 999px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
    .body { padding: 28px; }
    .event-title { font-size: 20px; font-weight: bold; margin: 0 0 6px; }
    .code { font-family: monospace; color: #64748b; font-size: 13px; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; border-top: 1px dashed #cbd5e1; border-bottom: 1px dashed #cbd5e1; padding: 18px 0; margin: 18px 0; }
    .label { font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
    .value { font-size: 14px; font-weight: 600; margin-top: 3px; word-break: break-word; }
    .total-row { display: flex; justify-content: space-between; align-items: center; background: #f0fdfa; padding: 14px 18px; border-radius: 10px; border: 1px solid #99f6e4; }
    .total-amount { font-size: 22px; font-weight: bold; color: #0f766e; }
    .footer { margin-top: 20px; font-size: 12px; color: #64748b; text-align: center; }
    .actions { text-align: center; margin-top: 20px; }
    .btn { background: #0f766e; color: #fff; border: none; padding: 10px 20px; border-radius: 8px; font-size: 14px; cursor: pointer; }
    @media print { .actions { display: none; } body { background: #fff; padding: 0; } .ticket { border: none; } }
  `;
  doc.head.appendChild(style);
  doc.title = `EventBook Ticket & Receipt - #${booking.id}`;

  const el = (tag, className, text) => {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };

  const ticket = el('div', 'ticket');
  const header = el('div', 'header');
  const headerLeft = el('div');
  headerLeft.appendChild(el('h1', '', 'EventBook E-Ticket & Receipt'));
  headerLeft.appendChild(el('div', 'ref', `Booking Reference: #EB-${String(booking.id).padStart(5, '0')}`));
  header.appendChild(headerLeft);
  header.appendChild(el('span', 'badge', booking.status || 'confirmed'));
  ticket.appendChild(header);

  const body = el('div', 'body');
  body.appendChild(el('p', 'event-title', eventName));
  body.appendChild(el('div', 'code', `Event Code: ${eventCode} • Category: ${category}`));

  const grid = el('div', 'grid');
  const fields = [
    ['Attendee', user?.name || 'Guest'],
    ['Email', user?.email || '-'],
    ['Venue', venue],
    ['Event Date & Time', eventDate],
    ['Tickets Booked', `${booking.tickets} Seat(s)`],
    ['Booked On', bookedAt],
  ];
  for (const [labelText, valueText] of fields) {
    const cell = el('div');
    cell.appendChild(el('div', 'label', labelText));
    cell.appendChild(el('div', 'value', valueText));
    grid.appendChild(cell);
  }
  body.appendChild(grid);

  const totalRow = el('div', 'total-row');
  const totalLabel = el('span', '', 'Total Amount Paid');
  totalLabel.style.fontWeight = '600';
  totalRow.appendChild(totalLabel);
  totalRow.appendChild(el('span', 'total-amount', `₹${total}`));
  body.appendChild(totalRow);

  body.appendChild(el('div', 'footer', 'Present this e-ticket at the venue entrance. Thank you for booking with EventBook!'));
  ticket.appendChild(body);
  doc.body.appendChild(ticket);

  const actions = el('div', 'actions');
  const printBtn = el('button', 'btn', 'Save as PDF / Print Ticket');
  printBtn.type = 'button';
  printBtn.addEventListener('click', () => receiptWindow.print());
  actions.appendChild(printBtn);
  doc.body.appendChild(actions);
}