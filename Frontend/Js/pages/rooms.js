// ==========================================
// 🏢 rooms.js - โหลดห้อง / เพิ่มห้อง / แก้ไขห้อง / ลบห้อง
// ==========================================

async function loadRooms() {
    try {
        const res = await api.get('/rooms');
        const rooms = res.data;
        const container = document.getElementById('rooms-grid');
        if (!container) return;

        
        const existingAddBtn = document.getElementById('admin-add-btn');
        if (existingAddBtn) existingAddBtn.remove();
        if (currentUser && currentUser.role === 'admin') {
            const addBtnEl = document.createElement('div');
            addBtnEl.id = 'admin-add-btn';
            addBtnEl.style = 'width:100%;margin-bottom:16px;';
            addBtnEl.innerHTML = `<button class="btn-primary" onclick="createRoom()" style="padding:10px 24px;">+ เพิ่มห้องประชุมใหม่</button>`;
            container.before(addBtnEl);
        }

        container.innerHTML = rooms.map(room => {
            
            const adminControls = currentUser && currentUser.role === 'admin'
                ? `<div class="admin-controls">
                       <button class="btn-edit"   onclick="editRoom(${room.id})">แก้ไข</button>
                       <button class="btn-delete" onclick="deleteRoom(${room.id})">ลบห้อง</button>
                   </div>`
                : '';

            // ปุ่มจอง — ถ้ายังไม่ login แสดงข้อความต่างออกไป
            const bookBtn = currentUser
                ? `<button class="btn-primary" onclick="openBooking(${room.id}, '${room.room_name}')">จองช่วงเวลา</button>`
                : `<button class="btn-guest" onclick="openBooking(${room.id}, '${room.room_name}')">🔒 เข้าสู่ระบบเพื่อจอง</button>`;

            const imgMap = { 1:'room1.jpg', 2:'room2.jpg', 3:'room3.jpg', 4:'room4.jpg', 5:'room5.jpg', 6:'room6.jpg' };
            const selectedImg = `images/${imgMap[room.id] || 'default-room.jpg'}`;

            return `
                <div class="room-card">
                    <div class="room-img" style="height:200px;">
                        <img src="${selectedImg}"
                             style="width:100%;height:100%;object-fit:cover;"
                             onerror="this.src='https://via.placeholder.com/600x400?text=No+Image+Found'">
                        <span class="status-badge">ว่าง (Available)</span>
                    </div>
                    <div class="room-info">
                        <h3>${room.room_name}</h3>
                        <div class="room-details">
                            <span>👥 สูงสุด ${room.capacity} คน</span>
                            <span>📍 ${room.location}</span>
                        </div>
                        ${bookBtn}
                        ${adminControls}
                    </div>
                </div>
            `;
        }).join('');
    } catch (err) {
        console.error('Error loading rooms:', err);
    }
}

async function createRoom() {
    const { value: formValues } = await Swal.fire({
        title: 'เพิ่มห้องประชุมใหม่',
        html: `
            <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
                <label>ชื่อห้อง:</label>
                <input id="swal-name" class="swal2-input" style="width:100%;margin:0;" placeholder="เช่น ห้องประชุม A">
                <label>ความจุ (คน):</label>
                <input id="swal-capacity" type="number" min="1" class="swal2-input" style="width:100%;margin:0;" placeholder="เช่น 10">
                <label>สถานที่/ชั้น:</label>
                <input id="swal-location" class="swal2-input" style="width:100%;margin:0;" placeholder="เช่น ชั้น 3">
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'เพิ่มห้อง',
        cancelButtonText: 'ยกเลิก',
        preConfirm: () => {
            const room_name = document.getElementById('swal-name').value.trim();
            const capacity  = document.getElementById('swal-capacity').value;
            const location  = document.getElementById('swal-location').value.trim();
            if (!room_name || !capacity || !location) {
                Swal.showValidationMessage('กรุณากรอกข้อมูลให้ครบทุกช่อง');
                return false;
            }
            return { room_name, capacity, location };
        }
    });

    if (formValues) {
        try {
            await api.post('/rooms', { ...formValues, role: currentUser.role });
            Swal.fire('สำเร็จ!', 'เพิ่มห้องประชุมใหม่แล้ว', 'success');
            loadRooms();
        } catch (err) {
            const msg = err.response?.data?.message || 'เพิ่มห้องไม่สำเร็จ';
            Swal.fire('ล้มเหลว', msg, 'error');
        }
    }
}


async function editRoom(id) {
    const { value: formValues } = await Swal.fire({
        title: 'แก้ไขข้อมูลห้องประชุม',
        html: `
            <div style="text-align:left;display:flex;flex-direction:column;gap:8px;">
                <label>ชื่อห้อง:</label>
                <input id="swal-name" class="swal2-input" style="width:100%;margin:0;" placeholder="ชื่อห้อง">
                <label>ความจุ (คน):</label>
                <input id="swal-capacity" type="number" class="swal2-input" style="width:100%;margin:0;" placeholder="ความจุ">
                <label>สถานที่/ชั้น:</label>
                <input id="swal-location" class="swal2-input" style="width:100%;margin:0;" placeholder="สถานที่/ชั้น">
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: 'บันทึก',
        cancelButtonText: 'ยกเลิก',
        preConfirm: () => ({
            room_name: document.getElementById('swal-name').value,
            capacity:  document.getElementById('swal-capacity').value,
            location:  document.getElementById('swal-location').value
        })
    });

    if (formValues) {
        try {
            await api.put(`/rooms/${id}`, { ...formValues, role: currentUser.role });
            Swal.fire('สำเร็จ!', 'อัปเดตข้อมูลห้องแล้ว', 'success');
            loadRooms();
        } catch (err) {
            const msg = err.response?.data?.message || 'อัปเดตไม่สำเร็จ';
            Swal.fire('ล้มเหลว', msg, 'error');
        }
    }
}

// DELETE /rooms/:id - ลบห้อง (Admin)
async function deleteRoom(id) {
    const result = await Swal.fire({
        title: 'ยืนยันการลบ?',
        text: 'ข้อมูลห้องและประวัติการจองจะหายไป!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#ef4444',
        confirmButtonText: 'ยืนยันลบ',
        cancelButtonText: 'ยกเลิก'
    });
    if (result.isConfirmed) {
        try {
            await api.delete(`/rooms/${id}`, { data: { role: currentUser.role } });
            Swal.fire('สำเร็จ!', 'ลบห้องเรียบร้อยแล้ว', 'success');
            loadRooms();
        } catch (err) {
            const msg = err.response?.data?.message || 'ลบไม่สำเร็จ';
            Swal.fire('ล้มเหลว', msg, 'error');
        }
    }
}
