const express = require('express');
const router = express.Router();
const { createForm, getForms, getFormById, submitForm, updateForm, deleteForm } = require('../controllers/formController');
const { protect, authorize } = require('../middleware/auth');

const upload = require('../middleware/upload');

router.get('/', getForms);
router.get('/:id', getFormById);
router.post('/submit', upload.single('paymentScreenshot'), submitForm);

router.use(protect);
router.use(authorize('admin'));

router.post('/', createForm);
router.put('/:id', updateForm);
router.delete('/:id', deleteForm);

module.exports = router;
