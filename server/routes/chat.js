const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const reportUpload = require('../middleware/reportUpload');
const {
  sendMessage,
  analyzeReport,
  importContext,
  listConversations,
  getConversation,
  deleteConversation,
  createBrief,
  getContext,
  clearContext
} = require('../controllers/chatController');

router.post('/message', auth, sendMessage);
router.post('/report', auth, reportUpload, analyzeReport);
router.post('/import', auth, importContext);
router.get('/conversations', auth, listConversations);
router.get('/conversations/:id', auth, getConversation);
router.delete('/conversations/:id', auth, deleteConversation);
router.post('/conversations/:id/brief', auth, createBrief);
router.get('/context', auth, getContext);
router.delete('/context', auth, clearContext);

module.exports = router;