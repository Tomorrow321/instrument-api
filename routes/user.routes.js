const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { validateUserUpdate } = require('../middleware/validate.middleware');

// 获取当前用户信息
router.get('/profile', authenticate, userController.getCurrentUser);

// 更新用户信息
router.put('/profile', authenticate, validateUserUpdate, userController.updateUser);

module.exports = router;