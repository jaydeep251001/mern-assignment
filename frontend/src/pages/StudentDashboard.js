import React, { useState, useEffect } from 'react';
import { assignmentAPI, submissionAPI } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';

const StudentDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, submissionsRes] = await Promise.all([
        assignmentAPI.getAll(),
        submissionAPI.getMySubmissions(),
      ]);
      setAssignments(assignmentsRes.data);
      setMySubmissions(submissionsRes.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch data');
      setLoading(false);
    }
  };

  const hasSubmitted = (assignmentId) => {
    return mySubmissions.some(
      (submission) => submission.assignment._id === assignmentId
    );
  };

  const getSubmission = (assignmentId) => {
    return mySubmissions.find(
      (submission) => submission.assignment._id === assignmentId
    );
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    try {
      await submissionAPI.create({
        assignmentId: selectedAssignment._id,
        answer,
      });
      toast.success('Answer submitted successfully!');
      setShowSubmitModal(false);
      setAnswer('');
      setSelectedAssignment(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit answer');
    }
  };

  const handleOpenSubmitModal = (assignment) => {
    setSelectedAssignment(assignment);
    setShowSubmitModal(true);
  };

  const isDueDatePassed = (dueDate) => {
    return new Date() > new Date(dueDate);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">Loading assignments...</div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard container">
        <div className="dashboard-header">
          <h2>Student Dashboard</h2>
          <p>View and submit assignments</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>{assignments.length}</h3>
            <p>Available Assignments</p>
          </div>
          <div className="stat-card">
            <h3>{mySubmissions.length}</h3>
            <p>Submitted Assignments</p>
          </div>
          <div className="stat-card">
            <h3>{assignments.length - mySubmissions.length}</h3>
            <p>Pending Submissions</p>
          </div>
        </div>

        <h3 style={{ marginTop: '2rem', marginBottom: '1rem', color: '#333' }}>
          Published Assignments
        </h3>

        <div className="assignments-list">
          {assignments.length === 0 ? (
            <div className="empty-state">
              <h3>No assignments available</h3>
              <p>Check back later for new assignments!</p>
            </div>
          ) : (
            assignments.map((assignment) => {
              const submitted = hasSubmitted(assignment._id);
              const submission = getSubmission(assignment._id);
              const dueDatePassed = isDueDatePassed(assignment.dueDate);

              return (
                <div key={assignment._id} className="assignment-card">
                  <div className="assignment-header">
                    <div>
                      <h3>{assignment.title}</h3>
                      {submitted && (
                        <span className="status-badge status-published">
                          SUBMITTED
                        </span>
                      )}
                      {dueDatePassed && !submitted && (
                        <span className="status-badge status-completed">
                          OVERDUE
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="assignment-description">{assignment.description}</p>

                  <div className="assignment-footer">
                    <div className="due-date">
                      Due: {new Date(assignment.dueDate).toLocaleDateString()}
                    </div>

                    <div className="assignment-actions">
                      {!submitted && !dueDatePassed && (
                        <button
                          className="action-btn btn-primary"
                          onClick={() => handleOpenSubmitModal(assignment)}
                        >
                          Submit Answer
                        </button>
                      )}
                      {submitted && (
                        <button
                          className="action-btn btn-secondary"
                          onClick={() => {
                            setSelectedAssignment(assignment);
                            setAnswer(submission.answer);
                            setShowSubmitModal(true);
                          }}
                        >
                          View My Submission
                        </button>
                      )}
                      {dueDatePassed && !submitted && (
                        <span style={{ color: '#dc3545', fontWeight: '600' }}>
                          Submission Closed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* My Submissions Section */}
        {mySubmissions.length > 0 && (
          <>
            <h3 style={{ marginTop: '3rem', marginBottom: '1rem', color: '#333' }}>
              My Submissions
            </h3>
            <div className="submissions-list">
              {mySubmissions.map((submission) => (
                <div key={submission._id} className="submission-card">
                  <div className="submission-header">
                    <div>
                      <strong>{submission.assignment.title}</strong>
                      <br />
                      <small>
                        Submitted: {new Date(submission.createdAt).toLocaleString()}
                      </small>
                    </div>
                    {submission.reviewed ? (
                      <span className="reviewed-badge">Reviewed</span>
                    ) : (
                      <span className="not-reviewed-badge">Pending Review</span>
                    )}
                  </div>

                  <p className="submission-answer">
                    <strong>Your Answer:</strong>
                    <br />
                    {submission.answer}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Submit/View Submission Modal */}
        {showSubmitModal && (
          <div className="modal-overlay" onClick={() => setShowSubmitModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>
                {hasSubmitted(selectedAssignment?._id)
                  ? 'Your Submission'
                  : 'Submit Answer'}
              </h2>
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                  {selectedAssignment?.title}
                </h3>
                <p style={{ color: '#666' }}>{selectedAssignment?.description}</p>
              </div>

              {hasSubmitted(selectedAssignment?._id) ? (
                <>
                  <div className="form-group">
                    <label>Your Answer</label>
                    <div
                      style={{
                        padding: '1rem',
                        background: '#f5f5f5',
                        borderRadius: '8px',
                        minHeight: '150px',
                      }}
                    >
                      {answer}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '1rem',
                      background: '#d4edda',
                      borderRadius: '8px',
                      color: '#155724',
                      marginTop: '1rem',
                    }}
                  >
                    You cannot edit your submission once it's sent.
                  </div>
                  <div className="modal-actions">
                    <button
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowSubmitModal(false);
                        setAnswer('');
                        setSelectedAssignment(null);
                      }}
                    >
                      Close
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleSubmitAnswer}>
                  <div className="form-group">
                    <label>Your Answer</label>
                    <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      rows="10"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontSize: '1rem',
                      }}
                      required
                      placeholder="Type your answer here..."
                    />
                  </div>

                  <div
                    style={{
                      padding: '1rem',
                      background: '#fff3cd',
                      borderRadius: '8px',
                      color: '#856404',
                      marginBottom: '1rem',
                    }}
                  >
                    Note: You can only submit once. Please review your answer before
                    submitting.
                  </div>

                  <div className="modal-actions">
                    <button type="submit" className="btn btn-primary">
                      Submit Answer
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        setShowSubmitModal(false);
                        setAnswer('');
                        setSelectedAssignment(null);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default StudentDashboard;
