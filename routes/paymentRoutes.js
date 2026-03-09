const express = require('express');
const router = express.Router();
const { submitPayment, getPayments, updatePaymentStatus, getUserPayments } = require('../controllers/paymentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/submit', protect, upload.single('paymentScreenshot'), submitPayment);
router.get('/my-payments', protect, getUserPayments);

router.use(protect);
router.use(authorize('admin'));

router.get('/', getPayments);
router.patch('/:id/status', updatePaymentStatus);

module.exports = router;
