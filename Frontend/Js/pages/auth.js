
//  auth.js - Login / Register / Logout / Profile
// รองรับ login ด้วย username หรือ email



async function handleLogin() {
    const user = document.getElementById('login-username').value.trim();
    const pass = document.getElementById('login-password').value.trim();

    try {
        const res = await api.post('/login', { username: user, password: pass });
0
        currentUser = res.data.user;
        localStorage.setItem('user', JSON.stringify(res.data.user));
        Swal.fire({
            icon: 'success',
            title: 'เข้าสู่ระบบสำเร็จ',
            text: `ยินดีต้อนรับคุณ ${res.data.user.full_name}`,
            showConfirmButton: false,
            timer: 2000
        });
        document.getElementById('main-nav').classList.remove('hidden');
        document.getElementById('guest-nav').classList.add('hidden');
        showPage('dashboard');
    } catch (err) {
        const msg = err.response?.data?.message || 'รหัสผ่านไม่ถูกต้อง';
        Swal.fire('ล้มเหลว', msg, 'error');
    }
}


async function handleRegister() {
    const username  = document.getElementById('reg-username').value.trim();
    const password  = document.getElementById('reg-password').value.trim();
    const full_name = document.getElementById('reg-fullname').value.trim();
    const email     = document.getElementById('reg-email').value.trim();

    if (!username || !password || !full_name || !email) {
        Swal.fire('เตือน', 'กรุณากรอกข้อมูลให้ครบทุกช่อง', 'warning');
        return;
    }

    try {
        await api.post('/register', { username, password, full_name, email, role: 'user' });
        Swal.fire({ icon: 'success', title: 'ลงทะเบียนสำเร็จ!', confirmButtonText: 'ตกลง' })
            .then(() => showPage('login-page'));
    } catch (err) {
        const msg = err.response?.data?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่';
        Swal.fire('ล้มเหลว', msg, 'error');
    }
}


function logout() {
    Swal.fire({
        title: 'ยืนยันการออกจากระบบ?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'ใช่, ออกจากระบบ'
    }).then((result) => {
        if (result.isConfirmed) {
            localStorage.removeItem('user');
            currentUser = null;
            document.getElementById('main-nav').classList.add('hidden');
            document.getElementById('guest-nav').classList.remove('hidden');
            showPage('dashboard');
        } 
    });
}

// PUT /users/profile
async function editProfile() {
    const { value: formValues } = await Swal.fire({
        title: 'แก้ไขข้อมูลส่วนตัว',
        html: `
            <div style="text-align:left;display:flex;flex-direction:column;gap:10px;">
                <label style="font-weight:bold;color:#4a5568;">ชื่อ-นามสกุล:</label>
                <input id="swal-fullname" class="swal2-input" style="width:100%;margin:0;" value="${currentUser.full_name}">
                <label style="font-weight:bold;color:#4a5568;margin-top:10px;">รหัสผ่านใหม่:</label>
                <input id="swal-password" type="password" class="swal2-input" style="width:100%;margin:0;" placeholder="ปล่อยว่างถ้าไม่เปลี่ยน">
            </div>
        `,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'บันทึก',
        cancelButtonText: 'ยกเลิก',
        preConfirm: () => ({
            full_name:    document.getElementById('swal-fullname').value,
            new_password: document.getElementById('swal-password').value
        })
    });

    if (formValues) {
        try {
            await api.put('/users/profile', { id: currentUser.id, ...formValues });
            currentUser.full_name = formValues.full_name;
            localStorage.setItem('user', JSON.stringify(currentUser));
            Swal.fire('สำเร็จ!', 'ข้อมูลของคุณถูกอัปเดตแล้ว', 'success');
        } catch (err) {
            const msg = err.response?.data?.message || 'อัปเดตไม่สำเร็จ';
            Swal.fire('ล้มเหลว', msg, 'error');
        }
    }
}
