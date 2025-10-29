const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');

// @desc    Submit answer to assignment
// @route   POST /api/submissions
// @access  Private/Student
const createSubmission = async (req, res) => {
  try {
    const { assignmentId, answer } = req.body;

    // Check if assignment exists and is published
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    if (assignment.status !== 'published') {
      return res.status(400).json({ message: 'Assignment is not available for submission' });
    }

    // Check if due date has passed
    if (new Date() > new Date(assignment.dueDate)) {
      return res.status(400).json({ message: 'Assignment due date has passed' });
    }

    // Check if student already submitted
    const existingSubmission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id
    });

    if (existingSubmission) {
      return res.status(400).json({ message: 'You have already submitted this assignment' });
    }

    const submission = await Submission.create({
      assignment: assignmentId,
      student: req.user._id,
      answer
    });

    const populatedSubmission = await Submission.findById(submission._id)
      .populate('assignment', 'title description dueDate')
      .populate('student', 'name email');

    res.status(201).json(populatedSubmission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get student's submissions
// @route   GET /api/submissions
// @access  Private/Student
const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate('assignment', 'title description dueDate status')
      .sort({ createdAt: -1 });

    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get submission for specific assignment
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private/Student
const getSubmissionByAssignment = async (req, res) => {
  try {
    const submission = await Submission.findOne({
      assignment: req.params.assignmentId,
      student: req.user._id
    })
      .populate('assignment', 'title description dueDate status')
      .populate('student', 'name email');

    if (!submission) {
      return res.status(404).json({ message: 'No submission found' });
    }

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark submission as reviewed
// @route   PUT /api/submissions/:id/review
// @access  Private/Teacher
const markAsReviewed = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }

    // Check if teacher owns the assignment
    if (submission.assignment.teacher.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    submission.reviewed = true;
    await submission.save();

    res.json(submission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSubmission,
  getMySubmissions,
  getSubmissionByAssignment,
  markAsReviewed
};
