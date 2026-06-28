const Question = require('../models/Question');
const User = require('../models/User');
const POINT_RULES = require('../utils/pointRules');

const getAllQuestions = async (req, res) => {
  try {
    const { page = 1, pageSize = 10, sort = 'newest', tag, search } = req.query;
    const questions = await Question.findAll(page, pageSize, sort, tag, search);
    const count = await Question.count(sort, tag, search);

    res.json({
      success: true,
      data: {
        questions,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: count,
          pages: Math.ceil(count / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取问题列表失败' });
  }
};

const getQuestionById = async (req, res) => {
  try {
    const { id } = req.params;
    await Question.incrementViews(id);
    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    if (question.tags) {
      if (Array.isArray(question.tags)) {
        question.tags = question.tags;
      } else if (typeof question.tags === 'string') {
        try {
          question.tags = JSON.parse(question.tags);
        } catch (e) {
          question.tags = question.tags.split(',').map(t => t.trim());
        }
      }
    } else {
      question.tags = [];
    }

    res.json({
      success: true,
      data: question
    });
  } catch (error) {
    console.error('getQuestionById error:', error);
    res.status(500).json({ success: false, message: '获取问题详情失败' });
  }
};

const createQuestion = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    const authorId = req.user.userId;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: '标题和内容不能为空' });
    }

    const userPoints = await User.getPoints(authorId);
    if (userPoints < Math.abs(POINT_RULES.ASK_QUESTION)) {
      return res.status(400).json({ success: false, message: '积分不足，无法发布问题' });
    }

    const tagArray = tags || [];
    if (tagArray.length > 5) {
      return res.status(400).json({ success: false, message: '标签最多5个' });
    }

    const questionId = await Question.create(title, content, tagArray, authorId);
    await User.updatePoints(authorId, POINT_RULES.ASK_QUESTION);

    res.status(201).json({
      success: true,
      data: { id: questionId },
      message: '问题发布成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '发布问题失败' });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;
    const authorId = req.user.userId;

    if (!title || !content) {
      return res.status(400).json({ success: false, message: '标题和内容不能为空' });
    }

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    if (question.author_id !== authorId) {
      return res.status(403).json({ success: false, message: '无权限修改此问题' });
    }

    const tagArray = tags || [];
    if (tagArray.length > 5) {
      return res.status(400).json({ success: false, message: '标签最多5个' });
    }

    const affectedRows = await Question.update(id, title, content, tagArray, authorId);
    if (affectedRows === 0) {
      return res.status(400).json({ success: false, message: '更新失败' });
    }

    res.json({
      success: true,
      message: '问题更新成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新问题失败' });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;
    const authorId = req.user.userId;

    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    if (question.author_id !== authorId) {
      return res.status(403).json({ success: false, message: '无权限删除此问题' });
    }

    const affectedRows = await Question.delete(id, authorId);
    if (affectedRows === 0) {
      return res.status(400).json({ success: false, message: '删除失败' });
    }

    res.json({
      success: true,
      message: '问题删除成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除问题失败' });
  }
};

module.exports = {
  getAllQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion
};