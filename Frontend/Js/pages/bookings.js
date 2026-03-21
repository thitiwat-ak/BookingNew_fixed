
// bookings.js - ประวัติการจอง / จองห้อง / ยกเลิก


// GET /bookings - โหลดประวัติการจอง
async function loadMyBookings() {
    try {
        const res = await api.get('/bookings', {
            params: { role: currentUser.role, user_name: currentUser.full_name }
        });
        const bookings = res.data;
        const listContainer = document.getElementById('bookings-list');
        if (!listContainer) return;

        listContainer.innerHTML = bookings.map(b => `
            <tr>
                <td>${b.room_name || 'ไม่พบข้อมูลห้อง'}</td>
                <td>${formatThaiDate(b.start_time)}</td>
                <td>${formatThaiDate(b.end_time)}</td>
                <td>
                    <span class="status-${b.status}">
                        ${b.status === 'confirmed' ? 'ยืนยันแล้ว' : 'ยกเลิกแล้ว'}
                    </span>
                </td>
                <td>
                    ${b.status === 'confirmed'
                        ? `<button class="btn-cancel" onclick="cancelBooking(${b.id})">ยกเลิก</button>`
                        : '-'}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error loading bookings:', err);
    }
}


async function submitBooking() {
    const start    = document.getElementById('start-time').value;
    const end      = document.getElementById('end-time').value;
    const alertBox = document.getElementById('conflict-alert');

    if (!start || !end) {
        Swal.fire({ icon: 'warning', title: 'ข้อมูลไม่ครบ', text: 'กรุณาระบุเวลาให้ครบถ้วน' });
        return;
    }
    if (new Date(end) <= new Date(start)) {
        Swal.fire({ icon: 'error', title: 'ช่วงเวลาไม่ถูกต้อง', text: 'เวลาสิ้นสุดต้องอยู่หลังจากเวลาเริ่มต้น' });
        return;
    }

    try {
        const res = await api.post('/bookings', {
            room_id:    selectedRoomId,
            start_time: start,
            end_time:   end,
            user_name:  currentUser.full_name,
            user_id:    currentUser.id,
            user_email: currentUser.email
        });

        Swal.fire({ icon: 'success', title: 'จองห้องเรียบร้อยแล้ว!', text: 'ระบบส่ง Email ยืนยันไปที่ ' + (currentUser.email || '-'), confirmButtonColor: '#3b82f6' });
        closeModal();
        showPage('my-bookings');
    } catch (err) {
        if (err.response?.status === 400) {
            alertBox.innerText = `⚠️ ${err.response.data.message}`;
            alertBox.classList.remove('hidden');
        } else {
            console.error('Booking Error:', err);
        }
    }
}


async function cancelBooking(id) {
    Swal.fire({
        title: 'ยืนยันการยกเลิก?',
        text: 'ต้องการยกเลิกการจองนี้ใช่หรือไม่?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3498db',
        cancelButtonColor: '#d33',
        confirmButtonText: 'ใช่, ยกเลิกเลย',
        cancelButtonText: 'กลับไป'
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                await api.put(`/bookings/cancel/${id}`);
                Swal.fire({ icon: 'success', title: 'ยกเลิกสำเร็จ', showConfirmButton: false, timer: 1500 });
                loadMyBookings();
            } catch (err) {
                const msg = err.response?.data?.message || 'ยกเลิกไม่สำเร็จ';
                Swal.fire('ล้มเหลว', msg, 'error');
            }
        }
    });
}
