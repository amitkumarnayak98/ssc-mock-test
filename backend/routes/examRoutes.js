const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/authMiddleware');
const examController = require('../controllers/examController');

// All routes here are protected by checkAuth
router.get('/metadata', checkAuth, examController.fetchMetadata);
router.put('/metadata', checkAuth, examController.updateMetadata);
router.put('/exam/:subject/:version', checkAuth, examController.saveExam);
router.get('/exam-set/:setId', checkAuth, examController.fetchExamSet);

module.exports = router;