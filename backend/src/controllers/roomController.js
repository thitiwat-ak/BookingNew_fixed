
//  CONTROLLER: Room Management

const db = require('../config/db');


const getRooms = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM rooms');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


const createRoom = async (req, res) => {
    const { room_name, capacity, location } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO rooms (room_name, capacity, location) VALUES (?, ?, ?)',
            [room_name, capacity, location]
        );
        res.status(201).json({ message: 'เพิ่มห้องประชุมใหม่สำเร็จ', roomId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


const updateRoom = async (req, res) => {
    const { id } = req.params;
    const { room_name, capacity, location } = req.body;
    try {
        await db.query(
            'UPDATE rooms SET room_name = ?, capacity = ?, location = ? WHERE id = ?',
            [room_name, capacity, location, id]
        );
        res.json({ message: 'แก้ไขข้อมูลห้องเรียบร้อย' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


const deleteRoom = async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM rooms WHERE id = ?', [id]);
        res.json({ message: 'ลบห้องเรียบร้อยแล้ว' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = { getRooms, createRoom, updateRoom, deleteRoom };
