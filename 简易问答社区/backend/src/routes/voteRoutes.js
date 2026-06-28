const express = require('express');
const { vote, unvote, getVoteStatus } = require('../controllers/voteController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, vote);
router.delete('/', auth, unvote);
router.get('/status', auth, getVoteStatus);

module.exports = router;