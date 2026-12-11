const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  listInvoices,
  getInvoice,
  payInvoice,
  getSummary,
  getFee,
  setFee
} = require('../controllers/financeController');

const router = express.Router();

router.get('/invoices', protect, listInvoices);
router.get('/invoices/:id', protect, getInvoice);
router.post('/invoices/:id/pay', protect, authorize('patient'), payInvoice);
router.get('/summary', protect, getSummary);
router.get('/fee', protect, authorize('doctor'), getFee);
router.put('/fee', protect, authorize('doctor'), setFee);

module.exports = router;