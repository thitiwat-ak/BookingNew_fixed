
//  ROUTE: Room Management

const express = require('express');
const router = express.Router();
const { getRooms, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { isAdmin } = require('../middlewares/auth');

router.get('/', getRooms);
router.post('/', isAdmin, createRoom);
router.put('/:id', isAdmin, updateRoom);
router.delete('/:id', isAdmin, deleteRoom);

module.exports = router;
