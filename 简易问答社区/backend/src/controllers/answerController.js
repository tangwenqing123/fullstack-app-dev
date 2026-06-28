const Answer = require('../models/Answer');
const Question = require('../models/Question');
const User = require('../models/User');
const POINT_RULES = require('../utils/pointRules');

const createAnswer = async (req, res) => {
  try {
    const { content, questionId } = req.body;
    const authorId = req.user.userId;

    if (!content || !questionId) {
      return res.status(400).json({ success: false, message: '内容和问题ID不能为空' });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    const answerId = await Answer.create(content, questionId, authorId);
    await Question.updateAnswersCount(questionId, 1);
    await User.updatePoints(authorId, POINT_RULES.ANSWER_QUESTION);

    res.status(201).json({
      success: true,
      data: { id: answerId },
      message: '回答成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '回答失败' });
  }
};

const getAnswersByQuestionId = async (req, res) => {
  try {
    const { id } = req.params;
    const { sortBy = 'time' } = req.query;
    
    const question = await Question.findById(id);
    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    const answers = await Answer.findByQuestionId(id, sortBy);
    res.json({
      success: true,
      data: answers
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取回答失败' });
  }
};

const updateAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body;
    const authorId = req.user.userId;

    if (!content) {
      return res.status(400).json({ success: false, message: '内容不能为空' });
    }

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ success: false, message: '回答不存在' });
    }

    if (answer.author_id !== authorId) {
      return res.status(403).json({ success: false, message: '无权限修改此回答' });
    }

    const affectedRows = await Answer.update(id, content, authorId);
    if (affectedRows === 0) {
      return res.status(400).json({ success: false, message: '更新失败' });
    }

    res.json({
      success: true,
      message: '回答更新成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '更新回答失败' });
  }
};

const deleteAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const authorId = req.user.userId;

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ success: false, message: '回答不存在' });
    }

    if (answer.author_id !== authorId) {
      return res.status(403).json({ success: false, message: '无权限删除此回答' });
    }

    const affectedRows = await Answer.delete(id, authorId);
    if (affectedRows === 0) {
      return res.status(400).json({ success: false, message: '删除失败' });
    }

    await Question.updateAnswersCount(answer.question_id, -1);

    res.json({
      success: true,
      message: '回答删除成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '删除回答失败' });
  }
};

const acceptAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const answer = await Answer.findById(id);
    if (!answer) {
      return res.status(404).json({ success: false, message: '回答不存在' });
    }

    const question = await Question.findById(answer.question_id);
    if (!question) {
      return res.status(404).json({ success: false, message: '问题不存在' });
    }

    if (question.author_id !== userId) {
      return res.status(403).json({ success: false, message: '只有提问者可以采纳答案' });
    }

    await Answer.accept(id, answer.question_id);
    await User.updatePoints(answer.author_id, POINT_RULES.ANSWER_ACCEPTED);

    res.json({
      success: true,
      message: '采纳成功'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: '采纳失败' });
  }
};

module.exports = {
  createAnswer,
  getAnswersByQuestionId,
  updateAnswer,
  deleteAnswer,
  acceptAnswer
};