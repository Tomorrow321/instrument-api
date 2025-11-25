const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { validateUserCredentials } = require('../middleware/validate.middleware');

// 应用验证中间件
router.post('/register', validateUserCredentials, authController.register);
router.post('/login', validateUserCredentials, authController.login);

module.exports = router;