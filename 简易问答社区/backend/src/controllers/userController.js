const User = require('../models/User');
const Question = require('../models/Question');
const Answer = require('../models/Answer');

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取个人信息失败' });
  }
};

const getUserQuestions = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const userId = req.user.userId;

    const offset = (page - 1) * pageSize;
    const [rows] = await require('../config/db').execute(
      'SELECT q.*, u.username FROM questions q JOIN users u ON q.author_id = u.id WHERE q.author_id = ? ORDER BY q.created_at DESC LIMIT ? OFFSET ?',
      [userId, pageSize, offset]
    );

    const [countResult] = await require('../config/db').execute(
      'SELECT COUNT(*) as count FROM questions WHERE author_id = ?',
      [userId]
    );

    rows.forEach(row => {
      row.tags = row.tags ? JSON.parse(row.tags) : [];
    });

    res.json({
      success: true,
      data: {
        questions: rows,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: countResult[0]?.count || 0,
          pages: Math.ceil((countResult[0]?.count || 0) / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取我的提问失败' });
  }
};

const getUserAnswers = async (req, res) => {
  try {
    const { page = 1, pageSize = 10 } = req.query;
    const userId = req.user.userId;

    const offset = (page - 1) * pageSize;
    const [rows] = await require('../config/db').execute(
      'SELECT a.*, q.title as question_title, q.id as question_id FROM answers a JOIN questions q ON a.question_id = q.id WHERE a.author_id = ? ORDER BY a.created_at DESC LIMIT ? OFFSET ?',
      [userId, pageSize, offset]
    );

    const [countResult] = await require('../config/db').execute(
      'SELECT COUNT(*) as count FROM answers WHERE author_id = ?',
      [userId]
    );

    res.json({
      success: true,
      data: {
        answers: rows,
        pagination: {
          page: parseInt(page),
          pageSize: parseInt(pageSize),
          total: countResult[0]?.count || 0,
          pages: Math.ceil((countResult[0]?.count || 0) / pageSize)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取我的回答失败' });
  }
};

module.exports = {
  getProfile,
  getUserQuestions,
  getUserAnswers
};