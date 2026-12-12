const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  listInvoices,
  getInvoice,
  payInvoice,
  getSummary,
  getFee,
  setFee,
  getPaymentConfig,
  startRazorpay,
  confirmRazorpay,
  downloadInvoicePdf
} = require('../controllers/financeController');

const router = express.Router();

router.get('/payment-config', protect, getPaymentConfig);
router.get('/invoices', protect, listInvoices);
router.get('/invoices/:id/pdf', protect, downloadInvoicePdf);
router.get('/invoices/:id', protect, getInvoice);
router.post('/invoices/:id/pay', protect, authorize('patient'), payInvoice);
router.post('/invoices/:id/razorpay-order', protect, authorize('patient'), startRazorpay);
router.post('/invoices/:id/razorpay-verify', protect, authorize('patient'), confirmRazorpay);
router.get('/summary', protect, getSummary);
router.get('/fee', protect, authorize('doctor'), getFee);
router.put('/fee', protect, authorize('doctor'), setFee);

module.exports = router;