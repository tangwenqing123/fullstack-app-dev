const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getMyPosts
} = require('../controllers/postController');
const auth = require('../middleware/auth');
const { validate, validators } = require('../middleware/validation');

// 获取文章列表（公开）
router.get('/', getPosts);

// 获取当前用户的文章列表（需认证）
router.get('/my', auth, getMyPosts);

// 获取文章详情（公开）
router.get('/:id', getPost);

// 创建文章（需认证）
router.post('/', auth, validate({
  title: validators.title,
  content: validators.content
}), createPost);

// 更新文章（需认证）
router.put('/:id', auth, validate({
  title: validators.title,
  content: validators.content
}), updatePost);

// 删除文章（需认证）
router.delete('/:id', auth, deletePost);

module.exports = router;
