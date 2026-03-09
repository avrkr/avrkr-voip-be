const User = require('../models/User');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

exports.getUsers = async (req, res) => {
    try {
        const users = await User.find({ role: { $ne: 'admin' } });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { name, email, role } = req.body;
        const generatedPassword = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        const user = await User.create({ name, email, password: generatedPassword, role });

        // Send email with credentials
        await sendEmail({
            email: user.email,
            subject: 'Welcome to AVRKR Trainings - Account Created',
            html: `
        <h1>Welcome to AVRKR Trainings</h1>
        <p>Your account has been created by an administrator.</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Password:</strong> ${generatedPassword}</p>
        <p>Please login and change your password as soon as possible.</p>
      `,
        });

        res.status(201).json({ user, generatedPassword });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(user);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findByIdAndDelete(req.params.id);
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.toggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        user.isActive = !user.isActive;
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.adminResetPassword = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        const generatedPassword = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        user.password = generatedPassword;
        await user.save();

        await sendEmail({
            email: user.email,
            subject: 'Password Reset - AVRKR Trainings',
            html: `<p>Your password has been reset by the administrator. Your new password is: <strong>${generatedPassword}</strong></p>`,
        });

        res.json({ message: 'Password reset and email sent', generatedPassword });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findById(req.user._id);

        if (email) user.email = email;
        await user.save();

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive
        });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id).select('+password');

        if (!(await user.matchPassword(currentPassword))) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        user.password = newPassword;
        await user.save();

        res.json({ message: 'Password changed successfully' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};
