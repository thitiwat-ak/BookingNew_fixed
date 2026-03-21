
//  MIDDLEWARE: ตรวจสอบสิทธิ์ Admin


const isAdmin = (req, res, next) => {
    const userRole = req.body.role || req.query.role;
    if (userRole === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'สิทธิ์เฉพาะผู้ดูแลระบบเท่านั้น' });
    }
};

module.exports = { isAdmin };
    