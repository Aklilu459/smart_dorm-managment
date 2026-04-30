import React, { useState, useEffect, useCallback } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './StudentDashboard.css';
import NotificationSystem from './NotificationSystem';

const StudentDashboard = ({ user, onUserUpdate }) => {
  const [activePanel, setActivePanel] = useState('profile');
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  const renderPanel = () => {
    switch (activePanel) {
      case 'profile':
        return <Profile key={user?.id || 'profile'} user={user} onUpdate={onUserUpdate} />;
      case 'room':
        return <Room user={user} />;
      case 'notifications':
        return <NotificationSystem user={user} role="student" onUnreadCountChange={setUnreadNotifications} />;
      case 'feedback':
        return <Feedback user={user} />;
      case 'satisfaction':
        return <Satisfaction />;
      default:
        return <Profile user={user} onUpdate={onUserUpdate} />;
    }
  };

  const sidebarItems = [
    { key: 'profile', label: 'Profile', icon: '👤' },
    { key: 'room', label: 'Room View', icon: '🛏️' },
    { key: 'notifications', label: 'Notifications', icon: '🔔' },
    { key: 'feedback', label: 'Feedback Request', icon: '✉️' },
    { key: 'satisfaction', label: 'Dormitory Satisfaction', icon: '⭐' }
  ];

  return (
    <div className="dashboard-wrapper">
      <aside className="sidebar">
        <ul>
          {sidebarItems.map(item => (
            <li
              key={item.key}
              className={activePanel === item.key ? 'active' : ''}
              onClick={() => setActivePanel(item.key)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
              {item.key === 'notifications' && unreadNotifications > 0 && (
                <span className="badge bg-danger ms-2">{unreadNotifications}</span>
              )}
            </li>
          ))}
        </ul>
      </aside>
      <section className="dashboard-main">
        {renderPanel()}
      </section>
    </div>
  );
};

// panel components
const Profile = ({ user, onUpdate }) => {
  const [name, setName] = useState(user?.name || '');
  const [photo, setPhoto] = useState(user?.photo || null);
  const [editMode, setEditMode] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setPhoto(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleNameChange = (e) => {
    setName(e.target.value);
  };

  const handleSave = () => {
    if (onUpdate && user) {
      onUpdate({ ...user, name, photo });
    }
    setEditMode(false);
    alert('Profile changes saved!');
  };

  const handleCancel = () => {
    setName(user?.name || '');
    setPhoto(user?.photo || null);
    setEditMode(false);
  };

  return (
    <div className="panel profile-panel">
      <h2>Your Profile</h2>
      {user && <p className="welcome-text">Hello, {user.name}!</p>}
      {user ? (
        <div className="profile-details">
          <div className="photo-section">
            {photo ? (
              <img src={photo} alt="Profile" className="profile-photo" />
            ) : (
              <div className="photo-placeholder">No Photo</div>
            )}
            {editMode && (
              <input type="file" accept="image/*" onChange={handlePhotoChange} />
            )}
          </div>

          <div className="info-section">
            <label>
              <strong>Full Name:</strong>
              <input
                type="text"
                value={name}
                onChange={handleNameChange}
                disabled={!editMode}
              />
            </label>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Room:</strong> {user.roomNumber || 'N/A'}</p>
          </div>
        </div>
      ) : (
        <p>No user data available.</p>
      )}

      {user && (
        <div className="profile-actions">
          {!editMode ? (
            <button onClick={() => setEditMode(true)}>Edit Profile</button>
          ) : (
            <>
              <button onClick={handleSave}>Save Changes</button>{' '}
              <button onClick={handleCancel}>Cancel</button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const Room = ({ user }) => (
  <div className="panel room-panel">
    <h2>Room Details</h2>
    {user && user.roomNumber ? (
      <p>Your room number is <strong>{user.roomNumber}</strong>.</p>
    ) : (
      <p>Room information not set.</p>
    )}
  </div>
);

const Feedback = ({ user }) => {
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('complaint');
  const [status, setStatus] = useState(null);
  const [feedbackRequests, setFeedbackRequests] = useState([]);
  const [allFeedbackNotifications, setAllFeedbackNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [replyStatus, setReplyStatus] = useState(null);

  const loadFeedbackHistory = useCallback(() => {
    if (!user || !user.id) return;
    setLoading(true);

    // Load all notifications for the student and split original requests from replies.
    fetch(`http://localhost/backend/notifications.php?user_id=${user.id}&role=student`)
      .then(res => {
        if (!res.ok) throw new Error('HTTP error ' + res.status);
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data.notifications)) {
          const notifications = data.notifications;
          setAllFeedbackNotifications(notifications);

          const requests = notifications.filter(n =>
            n.sender_role === 'student' && (!n.parent_id || n.parent_id === null)
          );
          setFeedbackRequests(requests);
        }
      })
      .catch(err => console.error('Load feedback error:', err))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadFeedbackHistory();
  }, [loadFeedbackHistory, user?.id]);

  const submit = () => {
    if (!message.trim()) return;
    setStatus('Sending feedback...');

    fetch('http://localhost/backend/notifications.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_role: 'student',
        sender_id: user.id,
        receiver_role: 'proctor',
        receiver_id: 'all', // Send to all proctors
        subject: subject.trim() || 'Student Feedback',
        message: message.trim(),
        category: category,
        priority: 'normal'
      })
    })
      .then(res => {
        if (!res.ok) throw new Error('HTTP error ' + res.status);
        return res.json();
      })
      .then(data => {
        if (data.success) {
          setStatus('Feedback sent successfully to proctor!');
          setMessage('');
          setSubject('');
          setCategory('complaint');
          setReplyTarget(null);
          setReplyMessage('');
          setReplyStatus(null);
          loadFeedbackHistory(); // Reload history
        } else {
          setStatus('Error: ' + (data.error || 'Failed to send feedback'));
        }
      })
      .catch(err => {
        setStatus('Network error: ' + (err.message || 'Please try again'));
        console.error('Send feedback error:', err);
      });
  };

  const deleteRequest = async (id) => {
    if (!confirm('Are you sure you want to delete this feedback request?')) return;

    try {
      const response = await fetch(`http://localhost/backend/notifications.php?id=${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        loadFeedbackHistory();
      }
    } catch (err) {
      console.error('Delete request error:', err);
    }
  };

  const forwardRequest = async (request) => {
    const roleInput = prompt('Forward to role (admin/proctor):', 'proctor');
    if (!roleInput) return;
    const receiverRole = roleInput.toLowerCase();
    if (!['admin', 'proctor'].includes(receiverRole)) {
      alert('Role must be admin or proctor.');
      return;
    }

    const receiverId = prompt('Enter recipient ID or type all:', 'all');
    if (!receiverId) return;

    try {
      const response = await fetch('http://localhost/backend/notifications.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_role: 'student',
          sender_id: user.id,
          receiver_role: receiverRole,
          receiver_id: receiverId,
          subject: `Fwd: ${request.subject || 'Feedback Request'}`,
          message: `Forwarded message:\n\n${request.message}`,
          category: 'message',
          priority: 'normal',
          forwarded_from: request.id
        })
      });

      const data = await response.json();
      if (data.success) {
        alert('Feedback forwarded successfully.');
        loadFeedbackHistory();
      } else {
        alert('Forward failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Forward request error:', err);
      alert('Network error while forwarding.');
    }
  };

  const sendReply = () => {
    if (!replyTarget || !replyMessage.trim()) return;
    setReplyStatus('Sending reply...');

    fetch('http://localhost/backend/notifications.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender_role: 'student',
        sender_id: user.id,
        receiver_role: replyTarget.receiver_role,
        receiver_id: replyTarget.receiver_id,
        subject: `Re: ${replyTarget.subject}`,
        message: replyMessage.trim(),
        category: 'message',
        priority: 'normal',
        parent_id: replyTarget.threadId
      })
    })
      .then(res => {
        if (!res.ok) throw new Error('HTTP error ' + res.status);
        return res.json();
      })
      .then(data => {
        if (data.success) {
          setReplyStatus('Reply sent successfully.');
          setReplyMessage('');
          setReplyTarget(null);
          loadFeedbackHistory();
        } else {
          setReplyStatus('Error: ' + (data.error || 'Failed to send reply'));
        }
      })
      .catch(err => {
        setReplyStatus('Network error: ' + (err.message || 'Please try again'));
        console.error('Send reply error:', err);
      });
  };

  return (
    <div className="panel feedback-panel">
      <h2>Feedback Request</h2>
      <div className="feedback-form">
        <div className="mb-3">
          <label className="form-label">Subject (Optional)</label>
          <input
            type="text"
            className="form-control"
            placeholder="Brief subject for your feedback"
            value={subject}
            onChange={e => setSubject(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option value="complaint">Complaint</option>
            <option value="message">General Message</option>
            <option value="report">Report Issue</option>
            <option value="reminder">Reminder</option>
          </select>
        </div>

        <div className="mb-3">
          <label className="form-label">Your Feedback</label>
          <textarea
            className="form-control"
            rows={5}
            placeholder="Describe your feedback, complaint, or request here..."
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary"
          onClick={submit}
          disabled={!message.trim() || status === 'Sending feedback...'}
        >
          {status === 'Sending feedback...' ? 'Sending...' : 'Send to Proctor'}
        </button>

        {status && (
          <div className={`alert mt-3 ${status.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>
            {status}
          </div>
        )}
      </div>

      <div className="feedback-history">
        <h3>Your Feedback History</h3>
        {loading && <div className="text-center"><div className="spinner-border spinner-border-sm" role="status"></div> Loading...</div>}
        {!loading && feedbackRequests.length === 0 && <p>No feedback submitted yet.</p>}
        {feedbackRequests.length > 0 && (
          <div className="feedback-list">
            {feedbackRequests.map(req => (
              <div key={req.id} className="card mb-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <h6 className="card-title">{req.subject}</h6>
                      <p className="card-text">{req.message}</p>
                      <small className="text-muted">
                        Sent: {new Date(req.created_at).toLocaleString()} |
                        Status: <span className={`badge ${req.status === 'read' ? 'bg-success' : 'bg-warning'}`}>{req.status === 'read' ? 'Read' : 'Unread'}</span>
                      </small>
                    </div>
                    <div>
                      <span className={`badge ${req.category === 'complaint' ? 'bg-danger' : 'bg-primary'}`}>
                        {req.category}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 d-flex gap-2 flex-wrap">
                    <button
                      className="btn btn-sm btn-outline-warning"
                      onClick={() => forwardRequest(req)}
                    >
                      Forward
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => deleteRequest(req.id)}
                    >
                      Delete
                    </button>
                  </div>

                  {/* Show admin/proctor replies only */}
                  {allFeedbackNotifications
                    .filter(reply => reply.parent_id === req.id && ['admin', 'proctor'].includes(reply.sender_role))
                    .map(reply => (
                      <div key={reply.id} className="mt-3 p-3 bg-light rounded">
                        <strong>{reply.sender_role === 'admin' ? 'Admin' : 'Proctor'} {reply.sender_name || reply.sender_id} responded:</strong>
                        <p className="mb-1">{reply.message}</p>
                        <small className="text-muted">
                          {new Date(reply.created_at).toLocaleString()}
                        </small>
                        <div className="mt-2">
                          <button
                            className="btn btn-sm btn-outline-primary"
                            onClick={() => {
                              setReplyTarget({
                                receiver_role: reply.sender_role,
                                receiver_id: reply.sender_id,
                                subject: reply.subject || req.subject || 'Feedback Reply',
                                threadId: req.id
                              });
                              setReplyStatus(null);
                            }}
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {replyTarget && (
          <div className="mt-4 card p-3 bg-white border">
            <h5>Reply to {replyTarget.receiver_role === 'admin' ? 'Admin' : 'Proctor'}</h5>
            <p className="mb-2"><strong>Subject:</strong> {replyTarget.subject}</p>
            <div className="mb-3">
              <textarea
                className="form-control"
                rows={4}
                value={replyMessage}
                onChange={e => setReplyMessage(e.target.value)}
                placeholder="Type your reply here..."
              />
            </div>
            <div className="d-flex gap-2">
              <button
                className="btn btn-primary"
                onClick={sendReply}
                disabled={!replyMessage.trim() || replyStatus === 'Sending reply...'}
              >
                {replyStatus === 'Sending reply...' ? 'Sending...' : 'Send Reply'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setReplyTarget(null);
                  setReplyMessage('');
                  setReplyStatus(null);
                }}
              >
                Cancel
              </button>
            </div>
            {replyStatus && (
              <div className={`alert mt-3 ${replyStatus.includes('successfully') ? 'alert-success' : 'alert-danger'}`}>
                {replyStatus}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Satisfaction = () => {
  const [rating, setRating] = useState(0);
  return (
    <div className="panel satisfaction-panel">
      <h2>Dormitory Satisfaction</h2>
      <p>Rate your satisfaction:</p>
      {[1,2,3,4,5].map(n => (
        <span
          key={n}
          className={`star ${n <= rating ? 'filled' : ''}`}
          onClick={() => setRating(n)}
        >★</span>
      ))}
      {rating > 0 && <p>You rated: {rating}/5</p>}
    </div>
  );
};

export default StudentDashboard;
