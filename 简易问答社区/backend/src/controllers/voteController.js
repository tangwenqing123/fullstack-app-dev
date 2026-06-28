const Vote = require('../models/Vote');
const Question = require('../models/Question');
const Answer = require('../models/Answer');
const User = require('../models/User');
const POINT_RULES = require('../utils/pointRules');
const { getPool } = require('../config/db');

const vote = async (req, res) => {
  const pool = getPool();
  const connection = await pool.getConnection();
  try {
    const { targetType, targetId } = req.body;
    const userId = req.user.userId;

    if (!targetType || !targetId) {
      return res.status(400).json({ success: false, message: '参数错误' });
    }

    if (!['question', 'answer'].includes(targetType)) {
      return res.status(400).json({ success: false, message: '无效的目标类型' });
    }

    const hasVoted = await Vote.exists(userId, targetType, targetId);
    if (hasVoted) {
      return res.status(400).json({ success: false, message: '已点赞' });
    }

    await connection.beginTransaction();

    await Vote.create(userId, targetType, targetId);

    let authorId;
    let deltaPoints;

    if (targetType === 'question') {
      await Question.updateVotes(targetId, 1);
      const question = await Question.findById(targetId);
      authorId = question.author_id;
      deltaPoints = POINT_RULES.QUESTION_VOTED;
    } else {
      await Answer.updateVotes(targetId, 1);
      const answer = await Answer.findById(targetId);
      authorId = answer.author_id;
      deltaPoints = POINT_RULES.ANSWER_VOTED;
    }

    await User.updatePoints(authorId, deltaPoints);

    await connection.commit();

    res.json({
      success: true,
      message: '点赞成功'
    });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: '已点赞' });
    }
    res.status(500).json({ success: false, message: '点赞失败' });
  } finally {
    connection.release();
  }
};

const unvote = async (req, res) => {
  const pool = getPool();
  const connection = await pool.getConnection();
  try {
    const { targetType, targetId } = req.body;
    const userId = req.user.userId;

    if (!targetType || !targetId) {
      return res.status(400).json({ success: false, message: '参数错误' });
    }

    if (!['question', 'answer'].includes(targetType)) {
      return res.status(400).json({ success: false, message: '无效的目标类型' });
    }

    const hasVoted = await Vote.exists(userId, targetType, targetId);
    if (!hasVoted) {
      return res.status(400).json({ success: false, message: '未点赞' });
    }

    await connection.beginTransaction();

    await Vote.delete(userId, targetType, targetId);

    let authorId;
    let deltaPoints;

    if (targetType === 'question') {
      await Question.updateVotes(targetId, -1);
      const question = await Question.findById(targetId);
      authorId = question.author_id;
      deltaPoints = -POINT_RULES.QUESTION_VOTED;
    } else {
      await Answer.updateVotes(targetId, -1);
      const answer = await Answer.findById(targetId);
      authorId = answer.author_id;
      deltaPoints = -POINT_RULES.ANSWER_VOTED;
    }

    await User.updatePoints(authorId, deltaPoints);

    await connection.commit();

    res.json({
      success: true,
      message: '取消点赞成功'
    });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ success: false, message: '取消点赞失败' });
  } finally {
    connection.release();
  }
};

const getVoteStatus = async (req, res) => {
  try {
    const { targetType, targetId } = req.query;
    const userId = req.user.userId;

    if (!targetType || !targetId) {
      return res.status(400).json({ success: false, message: '参数错误' });
    }

    const hasVoted = await Vote.exists(userId, targetType, targetId);

    res.json({
      success: true,
      data: { voted: hasVoted }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取点赞状态失败' });
  }
};

module.exports = { vote, unvote, getVoteStatus };