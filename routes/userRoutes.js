const express = require('express');
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser, toggleUserStatus, adminResetPassword, updateProfile, changePassword } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.put('/profile', updateProfile);
router.put('/change-password', changePassword);

router.use(authorize('admin'));

router.get('/', getUsers);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);
router.patch('/:id/toggle-status', toggleUserStatus);
router.patch('/:id/reset-password', adminResetPassword);

module.exports = router;
