
//  CONTROLLER: Booking System
// ส่ง Email แจ้งเตือนเมื่อจองสำเร็จ

const db     = require('../config/db');
const mailer = require('../config/mailer');


const formatDate = (dateStr) => {
    const d     = new Date(dateStr);
    const day   = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year  = d.getFullYear();
    const hour  = String(d.getHours()).padStart(2, '0');
    const min   = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hour}:${min}`;
};

// GET /bookings
const getBookings = async (req, res) => {
    const { role, user_name } = req.query;
    try {
        let sql = `SELECT b.*, r.room_name 
                   FROM bookings b 
                   LEFT JOIN rooms r ON b.room_id = r.id`;
        let params = [];

        if (role !== 'admin') {
            sql += ` WHERE b.user_name = ?`;
            params.push(user_name);
        }
        sql += ` ORDER BY b.start_time DESC`;

        const [rows] = await db.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error('❌ Get Bookings Error:', err);
        res.status(500).json({ error: 'ไม่สามารถดึงข้อมูลการจองได้' });
    }
};

// POST /bookings - จองห้อง + ส่ง Email
const createBooking = async (req, res) => {
    const { room_id, start_time, end_time, user_name, user_email, user_id } = req.body;

    if (!room_id || !start_time || !end_time || !user_name) {
        return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบถ้วน' });
    }
    if (new Date(end_time) <= new Date(start_time)) {
        return res.status(400).json({ message: 'เวลาสิ้นสุดห้ามเป็นเวลาก่อนหน้าเวลาเริ่มต้น' });
    }

    try {
        // เช็คทับซ้อน
        const [existing] = await db.query(
            `SELECT * FROM bookings 
             WHERE room_id = ? AND status = 'confirmed' 
             AND (start_time < ? AND end_time > ?)`,
            [room_id, end_time, start_time]
        );
        if (existing.length > 0) {
            return res.status(400).json({ message: 'ขออภัย ช่วงเวลานี้มีคนจองไปแล้ว' });
        }

        // ดึงชื่อห้อง
        const [rooms] = await db.query('SELECT room_name FROM rooms WHERE id = ?', [room_id]);
        const roomName = rooms[0]?.room_name || 'ห้องประชุม';

        // บันทึกการจอง
        await db.query(
            'INSERT INTO bookings (room_id, user_id, user_name, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, ?)',
            [room_id, user_id || null, user_name, start_time, end_time, 'confirmed']
        );

        
        if (user_email) {
            const startTH = formatDate(start_time);
            const endTH   = formatDate(end_time);

            await mailer.sendMail({
                from:    `"ระบบจองห้องประชุม" <${process.env.EMAIL_USER}>`,
                to:      user_email,
                subject: `✅ ยืนยันการจอง ${roomName}`,
                html: `
                    <div style="font-family:sans-serif;max-width:500px;margin:auto;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
                        <div style="background:#3b82f6;padding:20px;text-align:center;">
                            <h2 style="color:white;margin:0;">🏢 MARKX MEETINGROOM</h2>
                        </div>
                        <div style="padding:24px;">
                            <h3 style="color:#1e293b;">✅ จองห้องประชุมสำเร็จ!</h3>
                            <p>สวัสดีคุณ <strong>${user_name}</strong></p>
                            <table style="width:100%;border-collapse:collapse;margin-top:16px;">
                                <tr style="background:#f8fafc;">
                                    <td style="padding:10px;border:1px solid #e2e8f0;"><strong>ห้องประชุม</strong></td>
                                    <td style="padding:10px;border:1px solid #e2e8f0;">${roomName}</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px;border:1px solid #e2e8f0;"><strong>เวลาเริ่ม</strong></td>
                                    <td style="padding:10px;border:1px solid #e2e8f0;">${startTH}</td>
                                </tr>
                                <tr style="background:#f8fafc;">
                                    <td style="padding:10px;border:1px solid #e2e8f0;"><strong>เวลาสิ้นสุด</strong></td>
                                    <td style="padding:10px;border:1px solid #e2e8f0;">${endTH}</td>
                                </tr>
                                <tr>
                                    <td style="padding:10px;border:1px solid #e2e8f0;"><strong>สถานะ</strong></td>
                                    <td style="padding:10px;border:1px solid #e2e8f0;color:green;"><strong>✅ ยืนยันแล้ว</strong></td>
                                </tr>
                            </table>
                            <p style="margin-top:20px;color:#64748b;font-size:0.9rem;">
                                หากต้องการยกเลิก กรุณาเข้าระบบและยกเลิกที่หน้า "การจองของฉัน"
                            </p>
                        </div>
                    </div>
                `
            });
        }

        res.status(201).json({ message: 'จองห้องประชุมสำเร็จ' });
    } catch (err) {
        console.error('❌ Insert Booking Error:', err);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์: ' + err.message });
    }
};

// PUT /bookings/cancel/:id
const cancelBooking = async (req, res) => {
    try {
        await db.query('UPDATE bookings SET status = "cancelled" WHERE id = ?', [req.params.id]);
        res.json({ message: 'ยกเลิกการจองเรียบร้อย' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getBookings, createBooking, cancelBooking };
