const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword } = require('../controllers/userController');
const auth = require('../middleware/auth');

// 获取个人资料（需认证）
router.get('/profile', auth, getProfile);

// 更新个人资料（需认证）
router.put('/profile', auth, updateProfile);

// 修改密码（需认证）
router.put('/password', auth, changePassword);

module.exports = router;
