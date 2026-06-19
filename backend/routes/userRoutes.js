const express = require('express');
const UserController = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.get('/profile', auth, UserController.getProfile);
router.put('/update', auth, UserController.updateProfile);

module.exports = router;
