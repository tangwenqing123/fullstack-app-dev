const express = require('express');
const router = express.Router();
const { register, login, getCurrentUser } = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validate, validators } = require('../middleware/validation');

// 注册
router.post('/register', validate({
  username: validators.username,
  email: validators.email,
  password: validators.password
}), register);

// 登录
router.post('/login', validate({
  username: validators.username,
  password: validators.password
}), login);

// 获取当前用户信息（需认证）
router.get('/me', auth, getCurrentUser);

module.exports = router;
