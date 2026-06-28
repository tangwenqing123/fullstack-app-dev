const Post = require('../models/Post');

// 获取文章列表
const getPosts = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10, category, keyword } = req.query;

    const result = await Post.findAll({
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      categoryId: category ? parseInt(category) : null,
      keyword
    });

    res.json({
      success: true,
      data: {
        posts: result.posts,
        total: result.total,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(result.total / pageSize)
      }
    });
  } catch (error) {
    next(error);
  }
};

// 获取文章详情
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    next(error);
  }
};

// 创建文章
const createPost = async (req, res, next) => {
  try {
    const { title, content, cover, category_id, tags } = req.body;

    const postId = await Post.create({
      title,
      content,
      cover,
      category_id: category_id ? parseInt(category_id) : null,
      tags,
      author_id: req.user.id
    });

    const post = await Post.findById(postId);

    res.status(201).json({
      success: true,
      data: post,
      message: '文章创建成功'
    });
  } catch (error) {
    next(error);
  }
};

// 更新文章
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 获取原文章
    const existingPost = await Post.findById(id);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 验证是否是作者
    if (existingPost.author_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权限修改此文章'
      });
    }

    const { title, content, cover, category_id, tags } = req.body;

    await Post.update(id, {
      title,
      content,
      cover,
      category_id: category_id ? parseInt(category_id) : null,
      tags
    });

    const post = await Post.findById(id);

    res.json({
      success: true,
      data: post,
      message: '文章更新成功'
    });
  } catch (error) {
    next(error);
  }
};

// 删除文章
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    // 获取原文章
    const existingPost = await Post.findById(id);
    if (!existingPost) {
      return res.status(404).json({
        success: false,
        message: '文章不存在'
      });
    }

    // 验证是否是作者
    if (existingPost.author_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: '无权限删除此文章'
      });
    }

    await Post.delete(id);

    res.json({
      success: true,
      message: '文章删除成功'
    });
  } catch (error) {
    next(error);
  }
};

// 获取当前用户的文章列表
const getMyPosts = async (req, res, next) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;

    const posts = await Post.findByAuthorId(req.user.id, {
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });

    res.json({
      success: true,
      data: posts
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getPost,
  createPost,
  updatePost,
  deletePost,
  getMyPosts
};
