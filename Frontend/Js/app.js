
// ⚙️ app.js - ตัวหลัก: Global state / showPage / helpers / init



let selectedRoomId = null;
let currentUser    = null;


function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
    const targetPage = document.getElementById(pageId);
    if (targetPage) targetPage.classList.remove('hidden');

    ['login-username','login-password','reg-username','reg-password','reg-fullname'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    if (pageId === 'dashboard')   loadRooms();
    if (pageId === 'my-bookings') loadMyBookings();
}


function openBooking(id, name) {
    // ถ้ายังไม่ได้ login ให้ redirect ไปหน้า login
    if (!currentUser) {
        Swal.fire({
            icon: 'warning',
            title: 'กรุณาเข้าสู่ระบบก่อน',
            text: 'คุณต้องเข้าสู่ระบบเพื่อจองห้องประชุม',
            confirmButtonText: 'เข้าสู่ระบบ',
            confirmButtonColor: '#3b82f6'
        }).then(() => showPage('login-page'));
        return;
    }
    selectedRoomId = id;
    document.getElementById('target-room-name').innerText = `จอง: ${name}`;
    document.getElementById('conflict-alert').classList.add('hidden');
    document.getElementById('booking-modal').classList.remove('hidden');
}

function closeModal() {
    document.getElementById('booking-modal').classList.add('hidden');
}


function formatThaiDate(dateStr) {
    if (!dateStr) return '-';
    try {
        const date  = new Date(dateStr);
        const day   = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year  = date.getFullYear();
        const hour  = String(date.getHours()).padStart(2, '0');
        const min   = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hour}:${min}`;
    } catch (e) { return dateStr; }
}

// เริ่มต้นแอป เมื่อหน้าโหลดเสร็จ 
window.onload = () => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        document.getElementById('main-nav').classList.remove('hidden');
        document.getElementById('guest-nav').classList.add('hidden');
        showPage('dashboard');
    } else {
        // ยังไม่ login  แสดง dashboard แบบ guest
        document.getElementById('main-nav').classList.add('hidden');
        document.getElementById('guest-nav').classList.remove('hidden');
        showPage('dashboard');
    }
};
