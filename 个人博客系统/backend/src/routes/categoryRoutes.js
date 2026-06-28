const express = require('express');
const router = express.Router();
const { getCategories } = require('../controllers/categoryController');

// 获取所有分类（公开）
router.get('/', getCategories);

module.exports = router;
