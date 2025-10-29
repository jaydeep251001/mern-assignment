const express = require('express');
const router = express.Router();
const {
  createSubmission,
  getMySubmissions,
  getSubmissionByAssignment,
  markAsReviewed
} = require('../controllers/submissionController');
const { protect, studentOnly, teacherOnly } = require('../middleware/auth');

router.post('/', protect, studentOnly, createSubmission);
router.get('/', protect, studentOnly, getMySubmissions);
router.get('/assignment/:assignmentId', protect, studentOnly, getSubmissionByAssignment);
router.put('/:id/review', protect, teacherOnly, markAsReviewed);

module.exports = router;
