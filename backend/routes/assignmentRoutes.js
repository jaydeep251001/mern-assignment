const express = require('express');
const router = express.Router();
const {
  createAssignment,
  getAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
  getAssignmentSubmissions
} = require('../controllers/assignmentController');
const { protect, teacherOnly } = require('../middleware/auth');

router.route('/')
  .get(protect, getAssignments)
  .post(protect, teacherOnly, createAssignment);

router.route('/:id')
  .get(protect, getAssignment)
  .put(protect, teacherOnly, updateAssignment)
  .delete(protect, teacherOnly, deleteAssignment);

router.get('/:id/submissions', protect, teacherOnly, getAssignmentSubmissions);

module.exports = router;
