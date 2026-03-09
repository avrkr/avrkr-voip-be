const express = require('express');
const router = express.Router();
const { submitDoubt, getMessages, replyToDoubt, getUserMessages } = require('../controllers/messageController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/submit', protect, upload.array('attachments', 3), submitDoubt);
router.get('/my-messages', protect, getUserMessages);

router.use(protect);
router.use(authorize('admin', 'trainer'));

router.get('/', getMessages);
router.post('/:id/reply', replyToDoubt);

module.exports = router;
