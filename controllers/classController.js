const Class = require('../models/Class');
const Course = require('../models/Course');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

exports.getClassesByCourse = async (req, res) => {
    try {
        const classes = await Class.find({ courseId: req.params.courseId });
        res.json(classes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.createClass = async (req, res) => {
    try {
        const newClass = await Class.create(req.body);

        // Send email to all enrolled users
        const course = await Course.findById(newClass.courseId).populate('enrolledUsers');
        if (course && course.enrolledUsers.length > 0) {
            const emailList = course.enrolledUsers.map(u => u.email).join(',');

            await sendEmail({
                email: emailList,
                subject: `New Class Scheduled: ${newClass.classTitle}`,
                html: `
          <h1>New Class Scheduled</h1>
          <p><strong>Class:</strong> ${newClass.classTitle}</p>
          <p><strong>Date:</strong> ${new Date(newClass.classDate).toLocaleDateString()}</p>
          <p><strong>Time:</strong> ${newClass.classTime}</p>
          <p><strong>Meeting Link:</strong> <a href="${newClass.meetingLink}">${newClass.meetingLink}</a></p>
          <p>${newClass.description || ''}</p>
        `,
            });
        }

        res.status(201).json(newClass);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.updateClass = async (req, res) => {
    try {
        const updatedClass = await Class.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedClass);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deleteClass = async (req, res) => {
    try {
        await Class.findByIdAndDelete(req.params.id);
        res.json({ message: 'Class deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getAllClasses = async (req, res) => {
    try {
        const classes = await Class.find().populate('courseId', 'courseName');
        res.json(classes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getMyClasses = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const classes = await Class.find({ courseId: { $in: user.enrolledCourses } }).populate('courseId', 'courseName').sort({ classDate: 1 });
        res.json(classes);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
