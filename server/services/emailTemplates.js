const CLIENT = () => process.env.CLIENT_URL || 'http://localhost:3000';

const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(n) || 0);

const when = (a) => `${a.date} at ${a.time}`;

// Every value is escaped here, so callers pass plain text
const layout = ({ heading, intro, rows = [], button, note }) => {
  const rowsHtml = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-collapse:collapse;">${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 0;border-bottom:1px solid #eef2f7;color:#667085;font-size:14px;width:38%;">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #eef2f7;font-size:14px;font-weight:600;">${esc(v)}</td></tr>`
        )
        .join('')}</table>`
    : '';
  const buttonHtml = button
    ? `<p style="margin:0 0 20px;"><a href="${esc(button.url)}" style="background:#0d6efd;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:8px;font-size:14px;font-weight:bold;display:inline-block;">${esc(button.label)}</a></p>`
    : '';
  const noteHtml = note
    ? `<p style="margin:0;color:#667085;font-size:13px;line-height:1.6;">${esc(note)}</p>`
    : '';

  return `<!doctype html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;background:#f4f6fa;font-family:Arial,Helvetica,sans-serif;color:#1d2939;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fa;padding:24px 0;"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e9f2;">
<tr><td style="background:#0d6efd;color:#ffffff;padding:18px 28px;font-size:18px;font-weight:bold;">SymptomSync AI</td></tr>
<tr><td style="padding:28px;">
<h1 style="font-size:20px;margin:0 0 12px;">${esc(heading)}</h1>
<p style="margin:0 0 18px;line-height:1.6;color:#475467;">${esc(intro)}</p>
${rowsHtml}${buttonHtml}${noteHtml}
</td></tr>
<tr><td style="padding:16px 28px;background:#f9fafb;color:#98a2b3;font-size:12px;line-height:1.5;">You are receiving this email because you have an account on SymptomSync AI. This message is not medical advice.</td></tr>
</table></td></tr></table></body></html>`;
};

exports.inr = inr;

exports.bookingPatient = ({ patient, doctor, appointment, invoice }) => ({
  subject: `Appointment confirmed with ${doctor.name} on ${appointment.date}`,
  html: layout({
    heading: 'Your appointment is confirmed',
    intro: `Hi ${patient.name}, your video consultation has been booked.`,
    rows: [
      ['Doctor', `${doctor.name}${doctor.specialty ? `, ${doctor.specialty}` : ''}`],
      ['When', when(appointment)],
      ['Invoice', invoice.invoiceNumber],
      [invoice.status === 'paid' ? 'Paid' : 'Amount due', inr(invoice.total)]
    ],
    button: { label: 'Open your dashboard', url: `${CLIENT()}/patient` },
    note:
      invoice.status === 'paid'
        ? 'Your invoice is attached. Join the video call from your dashboard at the appointment time.'
        : 'Your invoice is attached. You can pay from Billing and invoices in your dashboard, and join the video call from there at the appointment time.'
  })
});

exports.bookingDoctor = ({ patient, doctor, appointment, urgent, briefShared }) => ({
  subject: `New appointment: ${patient.name} on ${appointment.date}`,
  html: layout({
    heading: 'New appointment',
    intro: `Hi ${doctor.name}, a patient has booked a consultation with you.`,
    rows: [
      ['Patient', patient.name],
      ['When', when(appointment)],
      ['Priority', urgent ? 'Urgent' : 'Standard'],
      ['Pre-consultation brief', briefShared ? 'Shared by the patient' : 'Not shared']
    ],
    button: { label: 'Open your dashboard', url: `${CLIENT()}/doctor` },
    note: briefShared ? 'Open the appointment in your dashboard to read the brief.' : ''
  })
});

exports.paymentReceipt = ({ patient, doctor, appointment, invoice }) => ({
  subject: `Receipt for invoice ${invoice.invoiceNumber}`,
  html: layout({
    heading: 'Payment received',
    intro: `Hi ${patient.name}, thank you. Your payment was successful.`,
    rows: [
      ['Invoice', invoice.invoiceNumber],
      ['Doctor', doctor.name],
      ['Appointment', when(appointment)],
      ['Amount paid', inr(invoice.total)],
      ['Method', String(invoice.paymentMethod || '').toUpperCase()],
      ['Reference', invoice.paymentReference || '-']
    ],
    button: { label: 'View billing', url: `${CLIENT()}/patient` },
    note: 'The paid invoice is attached to this email.'
  })
});

exports.paymentDoctor = ({ doctor, patient, invoice }) => ({
  subject: `Payment received for ${invoice.invoiceNumber}`,
  html: layout({
    heading: 'Payment received',
    intro: `Hi ${doctor.name}, a consultation fee has been paid.`,
    rows: [
      ['Patient', patient.name],
      ['Invoice', invoice.invoiceNumber],
      ['Fee', inr(invoice.total)],
      [`Your share (after ${invoice.commissionPercent}% commission)`, inr(invoice.doctorShare)]
    ],
    button: { label: 'View earnings', url: `${CLIENT()}/doctor` }
  })
});

exports.cancelled = ({ recipientName, withName, actorName, youCancelled, appointment, note }) => ({
  subject: `Appointment cancelled: ${when(appointment)}`,
  html: layout({
    heading: 'Appointment cancelled',
    intro: youCancelled
      ? `Hi ${recipientName}, you cancelled the appointment below.`
      : `Hi ${recipientName}, ${actorName} cancelled the appointment below.`,
    rows: [
      ['With', withName],
      ['Was scheduled for', when(appointment)]
    ],
    note
  })
});

exports.reminder = ({ name, withName, appointment }) => ({
  subject: `Reminder: appointment at ${appointment.time}`,
  html: layout({
    heading: 'Your appointment starts soon',
    intro: `Hi ${name}, this is a reminder about your video consultation.`,
    rows: [
      ['With', withName],
      ['When', when(appointment)]
    ],
    button: { label: 'Open your dashboard', url: CLIENT() },
    note: 'Please join a few minutes early from your dashboard.'
  })
});