const express = require('express');
const { getAllQuestions, getQuestionById, createQuestion, updateQuestion, deleteQuestion } = require('../controllers/questionController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', getAllQuestions);
router.get('/:id', getQuestionById);
router.post('/', auth, createQuestion);
router.put('/:id', auth, updateQuestion);
router.delete('/:id', auth, deleteQuestion);

module.exports = router;