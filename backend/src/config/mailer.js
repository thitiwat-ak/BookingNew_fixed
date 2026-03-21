
// 📧 src/config/mailer.js - ตั้งค่าส่ง Email

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER, 
        pass: process.env.EMAIL_PASS  
    }
});

module.exports = transporter;
