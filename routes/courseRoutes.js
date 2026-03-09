const express = require('express');
const router = express.Router();
const { getCourses, createCourse, updateCourse, deleteCourse, enrollUser, removeUser, getMyCourses } = require('../controllers/courseController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getCourses);

router.use(protect);
router.get('/my-courses', getMyCourses);

router.use(authorize('admin'));

router.post('/', createCourse);
router.put('/:id', updateCourse);
router.delete('/:id', deleteCourse);
router.post('/:id/enroll', enrollUser);
router.post('/:id/remove', removeUser);

module.exports = router;
