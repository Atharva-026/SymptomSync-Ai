const crypto = require('crypto');
const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const razorpay = require('./razorpayService');

const PAY_METHODS = ['upi', 'card', 'netbanking'];

const getCommissionPercent = () => {
  const n = Number(process.env.PLATFORM_COMMISSION_PERCENT);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : 10;
};

const defaultFee = () => {
  const n = Number(process.env.DEFAULT_CONSULTATION_FEE);
  return Number.isFinite(n) && n > 0 ? n : 500;
};

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const httpError = (status, message) => Object.assign(new Error(message), { status });

const newInvoiceNumber = () => {
  const d = new Date();
  const ym = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}`;
  return `INV-${ym}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

exports.getCommissionPercent = getCommissionPercent;

exports.getDoctorFee = async (doctorId) => {
  const doctor = await User.findById(doctorId).select('consultationFee');
  const fee = Number(doctor?.consultationFee);
  return Number.isFinite(fee) && fee > 0 ? fee : defaultFee();
};

// Called when an appointment is booked. The fee always comes from the server.
exports.createInvoiceForAppointment = async (appointment) => {
  const fee = await exports.getDoctorFee(appointment.doctor);
  const commissionPercent = getCommissionPercent();
  const platformShare = round2((fee * commissionPercent) / 100);

  return Invoice.create({
    invoiceNumber: newInvoiceNumber(),
    appointment: appointment._id,
    patient: appointment.patient,
    doctor: appointment.doctor,
    items: [{ description: 'Video consultation', amount: fee }],
    total: fee,
    commissionPercent,
    platformShare,
    doctorShare: round2(fee - platformShare)
  });
};

// Simulated payment. The conditional update makes double payment impossible.
exports.payInvoice = async (invoiceId, patientId, method) => {
  if (razorpay.isEnabled()) throw httpError(400, 'Use the online checkout to pay this invoice');
  if (!PAY_METHODS.includes(method)) throw httpError(400, 'Choose a payment method');

  const invoice = await Invoice.findOneAndUpdate(
    { _id: invoiceId, patient: patientId, status: 'pending' },
    {
      $set: {
        status: 'paid',
        paymentMethod: method,
        paymentReference: `SIM-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
        paidAt: new Date()
      }
    },
    { new: true }
  );
  if (!invoice) throw httpError(404, 'Invoice not found or already settled');
  return invoice;
};

exports.onAppointmentCancelled = async (appointmentId) => {
  const invoice = await Invoice.findOne({ appointment: appointmentId });
  if (!invoice) return null;

  if (invoice.status === 'paid') {
    invoice.status = 'refunded';
    invoice.refundedAt = new Date();
  } else if (invoice.status === 'pending') {
    invoice.status = 'cancelled';
  } else {
    return invoice;
  }
  await invoice.save();
  return invoice;
};

const bucket = (rows, status) =>
  rows.find((r) => r._id === status) || { count: 0, total: 0, doctorShare: 0, platformShare: 0 };

exports.doctorSummary = async (doctorId) => {
  const id = new mongoose.Types.ObjectId(doctorId);

  const rows = await Invoice.aggregate([
    { $match: { doctor: id } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        total: { $sum: '$total' },
        doctorShare: { $sum: '$doctorShare' },
        platformShare: { $sum: '$platformShare' }
      }
    }
  ]);
  const paid = bucket(rows, 'paid');
  const pending = bucket(rows, 'pending');
  const refunded = bucket(rows, 'refunded');

  const since = new Date();
  since.setDate(1);
  since.setHours(0, 0, 0, 0);
  since.setMonth(since.getMonth() - 5);

  const monthly = await Invoice.aggregate([
    { $match: { doctor: id, status: 'paid', paidAt: { $gte: since } } },
    {
      $group: {
        _id: { y: { $year: '$paidAt' }, m: { $month: '$paidAt' } },
        gross: { $sum: '$total' },
        net: { $sum: '$doctorShare' },
        count: { $sum: 1 }
      }
    }
  ]);

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const hit = monthly.find((x) => x._id.y === y && x._id.m === m);
    months.push({
      label: `${d.toLocaleString('en-IN', { month: 'short' })} ${String(y).slice(2)}`,
      gross: round2(hit?.gross || 0),
      net: round2(hit?.net || 0),
      count: hit?.count || 0
    });
  }

  return {
    commissionPercent: getCommissionPercent(),
    gross: round2(paid.total),
    net: round2(paid.doctorShare),
    commission: round2(paid.platformShare),
    paidCount: paid.count,
    pending: round2(pending.doctorShare),
    pendingCount: pending.count,
    refunded: round2(refunded.total),
    refundedCount: refunded.count,
    months
  };
};

exports.patientSummary = async (patientId) => {
  const id = new mongoose.Types.ObjectId(patientId);
  const rows = await Invoice.aggregate([
    { $match: { patient: id } },
    { $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$total' } } }
  ]);
  const paid = bucket(rows, 'paid');
  const pending = bucket(rows, 'pending');
  const refunded = bucket(rows, 'refunded');

  return {
    paid: round2(paid.total),
    paidCount: paid.count,
    outstanding: round2(pending.total),
    outstandingCount: pending.count,
    refunded: round2(refunded.total),
    refundedCount: refunded.count
  };
};

exports.startRazorpayPayment = async (invoiceId, patientId) => {
  if (!razorpay.isEnabled()) throw httpError(503, 'Online payments are not configured');

  const invoice = await Invoice.findOne({ _id: invoiceId, patient: patientId, status: 'pending' });
  if (!invoice) throw httpError(404, 'Invoice not found or already settled');

  const order = await razorpay.createOrder({
    amountRupees: invoice.total,
    receipt: invoice.invoiceNumber,
    notes: { invoiceId: String(invoice._id) }
  });

  invoice.razorpayOrderId = order.id;
  await invoice.save();

  return {
    orderId: order.id,
    amount: order.amount,
    currency: order.currency,
    keyId: razorpay.getKeyId(),
    invoiceNumber: invoice.invoiceNumber
  };
};

exports.confirmRazorpayPayment = async (invoiceId, patientId, { orderId, paymentId, signature }) => {
  const invoice = await Invoice.findOne({ _id: invoiceId, patient: patientId });
  if (!invoice) throw httpError(404, 'Invoice not found');

  // Safe to call twice (for example after a page refresh)
  if (invoice.status === 'paid' && invoice.paymentReference === paymentId) return invoice;
  if (invoice.status !== 'pending') throw httpError(409, 'Invoice is already settled');

  if (!invoice.razorpayOrderId || invoice.razorpayOrderId !== orderId) {
    throw httpError(400, 'Payment does not match this invoice');
  }
  if (!razorpay.verifySignature({ orderId, paymentId, signature })) {
    throw httpError(400, 'Payment signature could not be verified');
  }

  const updated = await Invoice.findOneAndUpdate(
    { _id: invoice._id, status: 'pending' },
    { $set: { status: 'paid', paymentMethod: 'razorpay', paymentReference: paymentId, paidAt: new Date() } },
    { new: true }
  );
  if (!updated) throw httpError(409, 'Invoice is already settled');
  return updated;
};