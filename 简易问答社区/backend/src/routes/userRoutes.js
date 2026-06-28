const express = require('express');
const { getProfile, getUserQuestions, getUserAnswers } = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/profile', auth, getProfile);
router.get('/questions', auth, getUserQuestions);
router.get('/answers', auth, getUserAnswers);

module.exports = router;