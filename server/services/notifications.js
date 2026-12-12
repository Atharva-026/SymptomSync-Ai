const Appointment = require('../models/Appointment');
const Invoice = require('../models/Invoice');
const Assessment = require('../models/Assessment');
const { sendEmail } = require('./emailService');
const t = require('./emailTemplates');
const { buildInvoicePdf } = require('./invoicePdf');

// Email problems are logged and never break the action that triggered them
const guard = (label, fn) => async (arg) => {
  try {
    await fn(arg);
  } catch (err) {
    console.error(`Email "${label}" failed (the action itself succeeded):`, err.message);
  }
};

const deliver = async (label, jobs) => {
  const results = await Promise.allSettled(jobs);
  results.forEach((r) => {
    if (r.status === 'rejected') console.error(`Email "${label}" failed:`, r.reason?.message || r.reason);
  });
};

const loadAppointment = (id) =>
  Appointment.findById(id).populate('patient', 'name email').populate('doctor', 'name email specialty');

const loadInvoice = (id) =>
  Invoice.findById(id)
    .populate('patient', 'name email')
    .populate('doctor', 'name email specialty')
    .populate('appointment', 'date time status');

const pdfOf = async (invoice) => ({
  filename: `${invoice.invoiceNumber}.pdf`,
  content: await buildInvoicePdf(invoice),
  contentType: 'application/pdf'
});

// New booking: confirmation with invoice to the patient, notice to the doctor
exports.bookingCreated = guard('booking', async ({ appointmentId, invoiceId }) => {
  const [appointment, invoice] = await Promise.all([loadAppointment(appointmentId), loadInvoice(invoiceId)]);
  if (!appointment || !invoice || !appointment.patient || !appointment.doctor) return;

  const briefShared = appointment.assessment
    ? !!(await Assessment.exists({ _id: appointment.assessment, brief: { $exists: true, $ne: null } }))
    : false;
  const pdf = await pdfOf(invoice);

  await deliver('booking', [
    sendEmail({
      email: appointment.patient.email,
      ...t.bookingPatient({ patient: appointment.patient, doctor: appointment.doctor, appointment, invoice }),
      attachments: [pdf]
    }),
    sendEmail({
      email: appointment.doctor.email,
      ...t.bookingDoctor({
        patient: appointment.patient,
        doctor: appointment.doctor,
        appointment,
        urgent: !!appointment.isUrgent,
        briefShared
      })
    })
  ]);
});

// Payment: receipt with the paid invoice to the patient, notice to the doctor
exports.paymentReceived = guard('receipt', async ({ invoiceId }) => {
  // Claim first, so a retried confirmation never sends a second receipt
  const claimed = await Invoice.findOneAndUpdate(
    { _id: invoiceId, status: 'paid', receiptSentAt: null },
    { $set: { receiptSentAt: new Date() } }
  );
  if (!claimed) return;

  const invoice = await loadInvoice(invoiceId);
  if (!invoice || !invoice.patient || !invoice.doctor) return;
  const pdf = await pdfOf(invoice);

  await deliver('receipt', [
    sendEmail({
      email: invoice.patient.email,
      ...t.paymentReceipt({
        patient: invoice.patient,
        doctor: invoice.doctor,
        appointment: invoice.appointment || {},
        invoice
      }),
      attachments: [pdf]
    }),
    sendEmail({
      email: invoice.doctor.email,
      ...t.paymentDoctor({ doctor: invoice.doctor, patient: invoice.patient, invoice })
    })
  ]);
});

// Cancellation: both people are told; the patient also gets the invoice outcome
exports.appointmentCancelled = guard('cancel', async ({ appointmentId, cancelledById }) => {
  const appointment = await loadAppointment(appointmentId);
  if (!appointment || !appointment.patient || !appointment.doctor) return;

  const invoice = await Invoice.findOne({ appointment: appointmentId }).select('status');
  const patientNote =
    invoice?.status === 'refunded'
      ? 'Your invoice has been marked as refunded.'
      : invoice?.status === 'cancelled'
      ? 'Your unpaid invoice has been cancelled.'
      : '';

  const patientCancelled = String(appointment.patient._id) === String(cancelledById);
  const actor = patientCancelled ? appointment.patient : appointment.doctor;

  await deliver('cancel', [
    sendEmail({
      email: appointment.patient.email,
      ...t.cancelled({
        recipientName: appointment.patient.name,
        withName: appointment.doctor.name,
        actorName: actor.name,
        youCancelled: patientCancelled,
        appointment,
        note: patientNote
      })
    }),
    sendEmail({
      email: appointment.doctor.email,
      ...t.cancelled({
        recipientName: appointment.doctor.name,
        withName: appointment.patient.name,
        actorName: actor.name,
        youCancelled: !patientCancelled,
        appointment,
        note: ''
      })
    })
  ]);
});

exports.appointmentReminder = guard('reminder', async ({ appointmentId }) => {
  const appointment = await loadAppointment(appointmentId);
  if (!appointment || !appointment.patient || !appointment.doctor) return;

  await deliver('reminder', [
    sendEmail({
      email: appointment.patient.email,
      ...t.reminder({ name: appointment.patient.name, withName: appointment.doctor.name, appointment })
    }),
    sendEmail({
      email: appointment.doctor.email,
      ...t.reminder({ name: appointment.doctor.name, withName: appointment.patient.name, appointment })
    })
  ]);
});