const Course = require('../models/Course');

exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        res.json(courses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createCourse = async (req, res) => {
    try {
        const course = await Course.create(req.body);
        res.status(201).json(course);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updateCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(course);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deleteCourse = async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        res.json({ message: 'Course deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.enrollUser = async (req, res) => {
    try {
        const { userId } = req.body;
        const course = await Course.findById(req.params.id);
        if (!course.enrolledUsers.includes(userId)) {
            course.enrolledUsers.push(userId);
            await course.save();
        }
        const User = require('../models/User'); // Lazy load to avoid circular dependency
        const user = await User.findById(userId);
        if (!user.enrolledCourses.includes(req.params.id)) {
            user.enrolledCourses.push(req.params.id);
            await user.save();
        }
        res.json({ message: 'User enrolled in course' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.removeUser = async (req, res) => {
    try {
        const { userId } = req.body;
        const course = await Course.findById(req.params.id);
        course.enrolledUsers = course.enrolledUsers.filter(id => id.toString() !== userId);
        await course.save();

        const User = require('../models/User');
        const user = await User.findById(userId);
        user.enrolledCourses = user.enrolledCourses.filter(id => id.toString() !== req.params.id);
        await user.save();
        res.json({ message: 'User removed from course' });
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getMyCourses = async (req, res) => {
    try {
        const User = require('../models/User');
        const user = await User.findById(req.user._id).populate('enrolledCourses');
        res.json(user.enrolledCourses);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
