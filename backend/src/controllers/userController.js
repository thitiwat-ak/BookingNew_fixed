
//CONTROLLER: Users กับ Authentication
//รองรับ login ด้วย username หรือ email

const bcrypt = require('bcryptjs');
const db = require('../config/db');



const getMe = async (req, res) => {
    const { id } = req.query;

    try {
        const [users] = await db.query(
            'SELECT id, username, email, full_name, role FROM users WHERE id = ?',
            [id]
        );
        if (users.length === 0) return res.status(404).json({ message: 'ไม่พบผู้ใช้งาน' });
        res.json(users[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }

};


const updateProfile = async (req, res) => {
    const { id, full_name, new_password } = req.body;
    try {
        if (new_password) {
            const hashedPassword = await bcrypt.hash(new_password, 10);
            await db.query(
                'UPDATE users SET full_name = ?, password = ? WHERE id = ?',
                [full_name, hashedPassword, id]
            );
        } else {
            await db.query('UPDATE users SET full_name = ? WHERE id = ?', [full_name, id]);
        }
        res.json({ message: 'อัปเดตข้อมูลส่วนตัวเรียบร้อยแล้ว' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


const register = async (req, res) => {
    const { username, password, full_name, email } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        await db.query(
            'INSERT INTO users (username, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
            [username, email || null, hashedPassword, full_name, 'user']
        );
        res.status(201).json({ message: 'ลงทะเบียนสำเร็จ' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    const { username, password } = req.body;
    try {
        
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ? OR email = ?',
            [username, username]
        );
        if (users.length === 0) return res.status(401).json({ message: 'ไม่พบผู้ใช้งาน' });

        const user = users[0];

        
        let isMatch = false;
        if (user.password.startsWith('$2b$')) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (password === user.password); 
        }

        if (!isMatch) return res.status(401).json({ message: 'รหัสผ่านไม่ถูกต้อง' });

        res.json({
            message: 'Login สำเร็จ',
            user: {
                id:        user.id,
                username:  user.username,
                email:     user.email,
                role:      user.role,
                full_name: user.full_name
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getMe, updateProfile, register, login };
