// routes/feedback.route.js
const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedback.controller');
const { authenticateAdmin } = require('../middlewares/admin.middleware');

// Route to add feedback (public - any visitor can submit a complaint)
router.post('/add', feedbackController.addFeedback);

// Route to get all feedback (admin only)
router.get('/', authenticateAdmin, feedbackController.getFeedbacks);
//Route to acknowledge a feedback (admin only)
router.patch('/acknowledge/:id', authenticateAdmin, feedbackController.acknowledgeFeedback);

module.exports = router;
