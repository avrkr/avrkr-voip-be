const express = require('express');
const router = express.Router();
const { getClassesByCourse, createClass, updateClass, deleteClass, getAllClasses, getMyClasses } = require('../controllers/classController');
const { protect, authorize } = require('../middleware/auth');

router.get('/all', protect, getAllClasses);
router.get('/my-classes', protect, getMyClasses);
router.get('/:courseId', protect, getClassesByCourse);

router.use(protect);
router.use(authorize('admin'));

router.post('/', createClass);
router.put('/:id', updateClass);
router.delete('/:id', deleteClass);

module.exports = router;
