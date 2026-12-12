const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
const User = require('../models/User');
const finance = require('../services/financeService');
const razorpay = require('../services/razorpayService');
const notifications = require('../services/notifications');
const { buildInvoicePdf } = require('../services/invoicePdf');

const withDetails = (q) =>
  q
    .populate('patient', 'name email')
    .populate('doctor', 'name specialty')
    .populate('appointment', 'date time status');

const serverError = (res, label, error) => {
  console.error(`${label}:`, error);
  return res.status(500).json({ success: false, message: 'Server error' });
};

// GET /api/finance/invoices  (the caller's own invoices, as patient or doctor)
exports.listInvoices = async (req, res) => {
  try {
    const filter = req.user.role === 'doctor' ? { doctor: req.user.id } : { patient: req.user.id };
    const invoices = await withDetails(Invoice.find(filter).sort('-createdAt').limit(200));
    res.json({ success: true, data: invoices });
  } catch (error) {
    serverError(res, 'List invoices', error);
  }
};

// GET /api/finance/invoices/:id/pdf
exports.downloadInvoicePdf = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const invoice = await withDetails(Invoice.findById(req.params.id));
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const uid = req.user.id;
    const allowed = String(invoice.patient?._id) === uid || String(invoice.doctor?._id) === uid;
    if (!allowed) return res.status(403).json({ success: false, message: 'Not authorized' });

    const pdf = await buildInvoicePdf(invoice);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Length': pdf.length,
      'Content-Disposition': `attachment; filename="${invoice.invoiceNumber}.pdf"`
    });
    res.send(pdf);
  } catch (error) {
    serverError(res, 'Invoice PDF', error);
  }
};

// GET /api/finance/invoices/:id
exports.getInvoice = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const invoice = await withDetails(Invoice.findById(req.params.id));
    if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

    const uid = req.user.id;
    const allowed = String(invoice.patient?._id) === uid || String(invoice.doctor?._id) === uid;
    if (!allowed) return res.status(403).json({ success: false, message: 'Not authorized' });

    res.json({ success: true, data: invoice });
  } catch (error) {
    serverError(res, 'Get invoice', error);
  }
};

// POST /api/finance/invoices/:id/pay   { method }
exports.payInvoice = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const invoice = await finance.payInvoice(req.params.id, req.user.id, req.body.method);
    notifications.paymentReceived({ invoiceId: invoice._id });
    res.json({ success: true, data: invoice });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    serverError(res, 'Pay invoice', error);
  }
};

// GET /api/finance/summary
exports.getSummary = async (req, res) => {
  try {
    const data =
      req.user.role === 'doctor'
        ? await finance.doctorSummary(req.user.id)
        : await finance.patientSummary(req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    serverError(res, 'Summary', error);
  }
};

// GET /api/finance/fee  (doctor)
exports.getFee = async (req, res) => {
  try {
    const fee = await finance.getDoctorFee(req.user.id);
    res.json({ success: true, data: { fee, commissionPercent: finance.getCommissionPercent() } });
  } catch (error) {
    serverError(res, 'Get fee', error);
  }
};

// PUT /api/finance/fee  { fee }  (doctor)
exports.setFee = async (req, res) => {
  try {
    const fee = Number(req.body.fee);
    if (!Number.isFinite(fee) || fee < 1 || fee > 100000) {
      return res.status(400).json({ success: false, message: 'Enter a fee between 1 and 100000' });
    }
    await User.findByIdAndUpdate(req.user.id, { consultationFee: Math.round(fee) });
    res.json({ success: true, data: { fee: Math.round(fee) } });
  } catch (error) {
    serverError(res, 'Set fee', error);
  }
};

// GET /api/finance/payment-config
exports.getPaymentConfig = (req, res) => {
  res.json({ success: true, data: { razorpay: razorpay.isEnabled() } });
};

// POST /api/finance/invoices/:id/razorpay-order
exports.startRazorpay = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const data = await finance.startRazorpayPayment(req.params.id, req.user.id);
    res.json({ success: true, data });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    serverError(res, 'Razorpay order', error);
  }
};

// POST /api/finance/invoices/:id/razorpay-verify
exports.confirmRazorpay = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const invoice = await finance.confirmRazorpayPayment(req.params.id, req.user.id, {
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      signature: razorpay_signature
    });
    notifications.paymentReceived({ invoiceId: invoice._id });
    res.json({ success: true, data: invoice });
  } catch (error) {
    if (error.status) return res.status(error.status).json({ success: false, message: error.message });
    serverError(res, 'Razorpay verify', error);
  }
};