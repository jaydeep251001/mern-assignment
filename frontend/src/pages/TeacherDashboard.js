import React, { useState, useEffect } from 'react';
import { assignmentAPI, submissionAPI } from '../services/api';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';

const TeacherDashboard = () => {
  const [assignments, setAssignments] = useState([]);
  const [filteredAssignments, setFilteredAssignments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: '',
  });

  useEffect(() => {
    fetchAssignments();
  }, []);

  useEffect(() => {
    if (filter === 'all') {
      setFilteredAssignments(assignments);
    } else {
      setFilteredAssignments(
        assignments.filter((assignment) => assignment.status === filter)
      );
    }
  }, [filter, assignments]);

  const fetchAssignments = async () => {
    try {
      const response = await assignmentAPI.getAll();
      setAssignments(response.data);
      setFilteredAssignments(response.data);
      setLoading(false);
    } catch (error) {
      toast.error('Failed to fetch assignments');
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await assignmentAPI.create(formData);
      toast.success('Assignment created successfully!');
      setShowModal(false);
      setFormData({ title: '', description: '', dueDate: '' });
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create assignment');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await assignmentAPI.update(id, { status: newStatus });
      toast.success('Assignment status updated!');
      fetchAssignments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update assignment');
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        await assignmentAPI.delete(id);
        toast.success('Assignment deleted!');
        fetchAssignments();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to delete assignment');
      }
    }
  };

  const handleViewSubmissions = async (assignment) => {
    try {
      setSelectedAssignment(assignment);
      const response = await assignmentAPI.getSubmissions(assignment._id);
      setSubmissions(response.data);
      setShowSubmissionsModal(true);
    } catch (error) {
      toast.error('Failed to fetch submissions');
    }
  };

  const handleMarkAsReviewed = async (submissionId) => {
    try {
      await submissionAPI.markAsReviewed(submissionId);
      toast.success('Marked as reviewed!');
      handleViewSubmissions(selectedAssignment);
    } catch (error) {
      toast.error('Failed to mark as reviewed');
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'draft':
        return 'status-draft';
      case 'published':
        return 'status-published';
      case 'completed':
        return 'status-completed';
      default:
        return '';
    }
  };

  const stats = {
    total: assignments.length,
    draft: assignments.filter((a) => a.status === 'draft').length,
    published: assignments.filter((a) => a.status === 'published').length,
    completed: assignments.filter((a) => a.status === 'completed').length,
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
          <h2>Teacher Dashboard</h2>
          <p>Manage your assignments and view student submissions</p>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <h3>{stats.total}</h3>
            <p>Total Assignments</p>
          </div>
          <div className="stat-card">
            <h3>{stats.draft}</h3>
            <p>Draft</p>
          </div>
          <div className="stat-card">
            <h3>{stats.published}</h3>
            <p>Published</p>
          </div>
          <div className="stat-card">
            <h3>{stats.completed}</h3>
            <p>Completed</p>
          </div>
        </div>

        <div className="filters">
          <div className="filter-buttons">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-btn ${filter === 'draft' ? 'active' : ''}`}
              onClick={() => setFilter('draft')}
            >
              Draft
            </button>
            <button
              className={`filter-btn ${filter === 'published' ? 'active' : ''}`}
              onClick={() => setFilter('published')}
            >
              Published
            </button>
            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Completed
            </button>
            <button
              className="btn btn-primary"
              style={{ marginLeft: 'auto' }}
              onClick={() => setShowModal(true)}
            >
              Create Assignment
            </button>
          </div>
        </div>

        <div className="assignments-list">
          {filteredAssignments.length === 0 ? (
            <div className="empty-state">
              <h3>No assignments found</h3>
              <p>Create your first assignment to get started!</p>
            </div>
          ) : (
            filteredAssignments.map((assignment) => (
              <div key={assignment._id} className="assignment-card">
                <div className="assignment-header">
                  <div>
                    <h3>{assignment.title}</h3>
                    <span className={`status-badge ${getStatusBadgeClass(assignment.status)}`}>
                      {assignment.status.toUpperCase()}
                    </span>
                  </div>
                </div>

                <p className="assignment-description">{assignment.description}</p>

                <div className="assignment-footer">
                  <div className="due-date">
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </div>

                  <div className="assignment-actions">
                    {assignment.status === 'draft' && (
                      <>
                        <button
                          className="action-btn btn-success"
                          onClick={() => handleUpdateStatus(assignment._id, 'published')}
                        >
                          Publish
                        </button>
                        <button
                          className="action-btn btn-danger"
                          onClick={() => handleDeleteAssignment(assignment._id)}
                        >
                          Delete
                        </button>
                      </>
                    )}

                    {assignment.status === 'published' && (
                      <>
                        <button
                          className="action-btn btn-primary"
                          onClick={() => handleViewSubmissions(assignment)}
                        >
                          View Submissions
                        </button>
                        <button
                          className="action-btn btn-warning"
                          onClick={() => handleUpdateStatus(assignment._id, 'completed')}
                        >
                          Mark Complete
                        </button>
                      </>
                    )}

                    {assignment.status === 'completed' && (
                      <button
                        className="action-btn btn-primary"
                        onClick={() => handleViewSubmissions(assignment)}
                      >
                        View Submissions
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Create Assignment Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Create New Assignment</h2>
              <form onSubmit={handleCreateAssignment}>
                <div className="form-group">
                  <label>Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows="5"
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '2px solid #e0e0e0',
                      borderRadius: '8px',
                      fontSize: '1rem',
                    }}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Due Date</label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) =>
                      setFormData({ ...formData, dueDate: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="modal-actions">
                  <button type="submit" className="btn btn-primary">
                    Create
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Submissions Modal */}
        {showSubmissionsModal && (
          <div className="modal-overlay" onClick={() => setShowSubmissionsModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Submissions for {selectedAssignment?.title}</h2>
              {submissions.length === 0 ? (
                <div className="empty-state">
                  <p>No submissions yet</p>
                </div>
              ) : (
                <div className="submissions-list">
                  {submissions.map((submission) => (
                    <div key={submission._id} className="submission-card">
                      <div className="submission-header">
                        <div>
                          <strong>{submission.student.name}</strong>
                          <br />
                          <small>{submission.student.email}</small>
                        </div>
                        <div>
                          {submission.reviewed ? (
                            <span className="reviewed-badge">Reviewed</span>
                          ) : (
                            <span className="not-reviewed-badge">Not Reviewed</span>
                          )}
                        </div>
                      </div>

                      <p className="submission-answer">{submission.answer}</p>

                      <div style={{ fontSize: '0.85rem', color: '#666' }}>
                        Submitted: {new Date(submission.createdAt).toLocaleString()}
                      </div>

                      {!submission.reviewed && (
                        <button
                          className="btn btn-success"
                          style={{ marginTop: '1rem' }}
                          onClick={() => handleMarkAsReviewed(submission._id)}
                        >
                          Mark as Reviewed
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="modal-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowSubmissionsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default TeacherDashboard;
