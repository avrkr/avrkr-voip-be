const mongoose = require('mongoose');
const Form = require('./models/Form');
const Course = require('./models/Course');
require('dotenv').config();

async function checkForms() {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/avrkr-trainings');
        const courses = await Course.find();
        const forms = await Form.find();

        console.log('--- COURSES ---');
        courses.forEach(c => console.log(`${c.courseName}: ${c._id}`));

        console.log('\n--- FORMS ---');
        forms.forEach(f => console.log(`Form for ${f.courseName}: ${f._id} (CourseId: ${f.courseId})`));

        await mongoose.disconnect();
    } catch (err) {
        console.error(err);
    }
}

checkForms();
