const express = require('express');
const router = express.Router();
const { authMiddleware, authorize } = require('../middlewares/auth.middleware');
const { getUsers, updateUserStatus } = require('../controllers/user.controller');

router.get('/', authMiddleware, authorize(['Admin']), getUsers);
router.patch('/:id/status', authMiddleware, authorize(['Admin']), updateUserStatus);

module.exports = router;
