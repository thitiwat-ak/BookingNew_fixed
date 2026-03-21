
//  ROUTE: Users & Authentication

const express = require('express');
const router = express.Router();
const { getMe, updateProfile, register, login } = require('../controllers/userController');

router.get('/me', getMe);
router.put('/users/profile', updateProfile);
router.post('/register', register);
router.post('/login', login);

module.exports = router;
