const express = require('express');
const { createAnswer, getAnswersByQuestionId, updateAnswer, deleteAnswer, acceptAnswer } = require('../controllers/answerController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, createAnswer);
router.get('/questions/:id/answers', getAnswersByQuestionId);
router.put('/:id', auth, updateAnswer);
router.delete('/:id', auth, deleteAnswer);
router.post('/:id/accept', auth, acceptAnswer);

module.exports = router;