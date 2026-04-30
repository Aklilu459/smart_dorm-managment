import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './proctor_dashboard.css';
import NotificationSystem from './NotificationSystem';

const FeedbackNotifications = ({
  feedbackError, feedbackRecipientType, feedbackRecipientId, feedbackSubject, feedbackMessage,
  sendingFeedback, studentsList, feedbackList, responseTexts, respondingTo, proctor,
  setFeedbackRecipientType, setFeedbackRecipientId, setFeedbackSubject, setFeedbackMessage,
  setResponseTexts, sendFeedbackRequest, respondToFeedback
}) => (
  <div>
    <h4>Send Feedback Request</h4>
    {feedbackError && <div className="error-message">{feedbackError}</div>}
    <div className="feedback-form">
      <div className="form-group">
        <label>Recipient Type</label>
        <select value={feedbackRecipientType} onChange={e => { setFeedbackRecipientType(e.target.value); setFeedbackRecipientId(''); }}>
          <option value="student">Student</option>
          <option value="admin">Admin</option>
        </select>
      </div>
      <div className="form-group">
        <label>Recipient</label>
        <select value={feedbackRecipientId} onChange={e => setFeedbackRecipientId(e.target.value)}>
          <option value="">Select recipient</option>
          {feedbackRecipientType === 'student' && studentsList.map(s => (
            <option key={s.id} value={s.id}>{s.fullname || s.name || s.username} ({s.id})</option>
          ))}
          {feedbackRecipientType === 'admin' && <option value="A0001">System Administrator</option>}
        </select>
      </div>
      <div className="form-group">
        <label>Subject</label>
        <input type="text" value={feedbackSubject} onChange={e => setFeedbackSubject(e.target.value)} placeholder="Optional subject" />
      </div>
      <div className="form-group">
        <label>Message</label>
        <textarea value={feedbackMessage} onChange={e => setFeedbackMessage(e.target.value)} rows={4} placeholder="Describe the request or issue..." />
      </div>
      <button className="admin-btn" onClick={sendFeedbackRequest} disabled={sendingFeedback}>{sendingFeedback ? 'Sending...' : 'Send Request'}</button>
    </div>
    <hr />
    <h4>Your Feedback Requests</h4>
    {feedbackList.length === 0 && <p>No requests yet.</p>}
    {feedbackList.length > 0 && (
      <ul className="feedback-list">
        {feedbackList.filter(f => !f.parent_id).map(f => {
            const replies = feedbackList.filter(r => r.parent_id === f.id);
            return (
              <li key={f.id} className="feedback-item">
                <div className="feedback-content">
                  <div><strong>{f.subject || 'Feedback Request'}</strong><span className="text-muted"> — {new Date(f.created_at).toLocaleString()}</span></div>
                  <div>{f.message}</div>
                </div>
                {replies.length > 0 && (
                  <div className="feedback-replies">
                    {replies.map(reply => (
                      <div key={reply.id} className="feedback-reply">
                        <div><strong>Reply:</strong> {new Date(reply.created_at).toLocaleString()}</div>
                        <div>{reply.message}</div>
                      </div>
                    ))}
                  </div>
                )}
                {f.recipient_type === 'proctor' && f.recipient_id === proctor.id && f.status !== 'replied' && (
                  <div className="response-form">
                    <textarea placeholder="Enter your response..." value={responseTexts[f.id] || ''} onChange={e => setResponseTexts({ ...responseTexts, [f.id]: e.target.value })} disabled={respondingTo === f.id} rows={4} />
                    <button className="admin-btn" onClick={() => respondToFeedback(f.id)} disabled={respondingTo === f.id || !responseTexts[f.id]?.trim()}>{respondingTo === f.id ? 'Sending...' : 'Send Response'}</button>
                  </div>
                )}
              </li>
            );
          })}
      </ul>
    )}
  </div>
);

const ProctorDashboard = ({ proctor }) => {
  const [showStudents, setShowStudents] = React.useState(false);
  const [studentsList, setStudentsList] = React.useState([]);
  const [studentsError, setStudentsError] = React.useState(null);
  const [showReportForm, setShowReportForm] = React.useState(false);
  const [reportTarget, setReportTarget] = React.useState(null);
  const [reportText, setReportText] = React.useState('');
  const [reportError, setReportError] = React.useState(null);
  const [reportSuccess, setReportSuccess] = React.useState(null);
  const [sidebarSection, setSidebarSection] = React.useState('profile');
  const [feedbackList, setFeedbackList] = React.useState([]);
  const [feedbackError, setFeedbackError] = React.useState(null);
  const [responseTexts, setResponseTexts] = React.useState({});
  const [respondingTo, setRespondingTo] = React.useState(null);
  const [unreadNotifications, setUnreadNotifications] = React.useState(0);
  const [activeProfileTab, setActiveProfileTab] = React.useState('info');
  const [savingProfile, setSavingProfile] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState({ fullname: proctor?.fullname || '', email: proctor?.email || '', phone: proctor?.phone || '', dormitory: proctor?.dormitory || '' });
  const [profilePicPreview, setProfilePicPreview] = React.useState(proctor?.profile || '');
  const [profilePicFile, setProfilePicFile] = React.useState(null);
  const [profileStatus, setProfileStatus] = React.useState({ type: '', message: '' });
  const [passwordForm, setPasswordForm] = React.useState({ current: '', new: '', confirm: '' });

  React.useEffect(() => {
    setProfileForm({ fullname: proctor?.fullname || '', email: proctor?.email || '', phone: proctor?.phone || '', dormitory: proctor?.dormitory || '' });
    setProfilePicPreview(proctor?.profile || '');
  }, [proctor]);

  // --- 1. Approve Student Function ---
  const approveStudent = async (studentId) => {
    if (!window.confirm("እርግጠኛ ነዎት ይህንን ተማሪ ማጽደቅ ይፈልጋሉ?")) return;
    try {
      const response = await fetch('http://localhost/backend/approve_student.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: studentId })
      });
      const data = await response.json();
      if (data.success) {
        alert(data.message);
        loadStudents(); // Refresh the list
      } else {
        alert("ስህተት፡ " + (data.message || data.error));
      }
    } catch (error) {
      alert("ከኔትወርክ ጋር መገናኘት አልተቻለም");
    }
  };

  const loadStudents = () => {
    setStudentsError(null);
    fetch('http://localhost/backend/list_students.php')
      .then(res => res.json())
      .then(data => {
        if (data.success) setStudentsList(data.students);
        else setStudentsError('Unable to fetch students');
      })
      .catch(err => setStudentsError(err.message || 'Network error'));
  };

  const saveProfile = async () => {
    // ... (Your save profile logic stays here)
  };

  const savePassword = () => {
    // ... (Your save password logic stays here)
  };

  const submitReport = () => {
    if (!reportText) { setReportError('Description is required'); return; }
    fetch('http://localhost/backend/add_proctor_report.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ proctor_id: proctor.id, student_id: reportTarget, description: reportText })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) { setReportSuccess('Report submitted'); setShowReportForm(false); }
      else { setReportError(data.error || 'Unable to submit'); }
    });
  };

  const loadFeedback = () => {
    if (!proctor?.id) return;
    fetch(`http://localhost/backend/list_feedback.php?user_type=proctor&user_id=${encodeURIComponent(proctor.id)}`)
      .then(res => res.json())
      .then(data => { if (data.success) setFeedbackList(data.feedback); });
  };

  const respondToFeedback = (feedbackId) => {
    // ... (Your respond feedback logic)
  };

  React.useEffect(() => {
    if (sidebarSection === 'notifications') loadFeedback();
  }, [sidebarSection, proctor?.id]);

  const sendFeedbackRequest = () => {
    // ... (Your send feedback logic)
  };

  const sidebarItems = [
    { key: 'profile', label: 'Profile', icon: '👤' },
    { key: 'notifications', label: 'Notifications', icon: '🔔' },
    { key: 'feedback', label: 'Feedback Requests', icon: '✉️' },
    { key: 'assign', label: 'Assign Student Room', icon: '🛏️' },
  ];

  return (
    <div className="proctor-dashboard">
      <aside className="proctor-sidebar">
        <ul>
          {sidebarItems.map(item => (
            <li key={item.key} className={sidebarSection === item.key ? 'active' : ''} onClick={() => setSidebarSection(item.key)}>
              <span className="sidebar-icon">{item.icon}</span> {item.label}
            </li>
          ))}
        </ul>
      </aside>
      <div className="proctor-content">
        <header className="proctor-header">
          <h2>Proctor Dashboard</h2>
          {proctor && <p>Welcome, {proctor.fullname} ({proctor.email})</p>}
        </header>
        <main className="proctor-main">
          {sidebarSection === 'profile' && <section><h3>Profile Content...</h3></section>}
          {sidebarSection === 'assign' && (
            <section className="proctor-section">
              <h3>Student List</h3>
              <button className="admin-btn" onClick={() => { setShowStudents(!showStudents); if (!showStudents) loadStudents(); }}>
                {showStudents ? 'Hide Students' : 'View Students'}
              </button>
              {showStudents && (
                <div className="students-table mt-3">
                  {studentsError && <div className="error-message">{studentsError}</div>}
                  <table className="table table-hover">
                    <thead className="table-dark">
                      <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Sex</th>
                        <th>Department</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {studentsList.map(s => (
                        <tr key={s.id}>
                          <td>{s.id}</td>
                          <td>{s.fullname}</td>
                          <td>{s.sex}</td>
                          <td>{s.department}</td>
                          <td>
                            <span className={`badge ${s.status === 'approved' ? 'bg-success' : 'bg-warning'}`}>
                              {s.status}
                            </span>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              {/* --- 2. Approve Button Added Here --- */}
                              {s.status !== 'approved' && (
                                <button className="btn btn-success btn-sm" onClick={() => approveStudent(s.id)}>
                                  Approve
                                </button>
                              )}
                              <button className="btn btn-outline-primary btn-sm" onClick={() => { setReportTarget(s.id); setShowReportForm(true); }}>
                                Report
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {showReportForm && (
                <div className="mt-4 p-3 border rounded">
                  <h4>Submit Report for {reportTarget}</h4>
                  <textarea className="form-control" rows="3" value={reportText} onChange={e => setReportText(e.target.value)} />
                  <button className="btn btn-primary mt-2" onClick={submitReport}>Submit</button>
                  <button className="btn btn-secondary mt-2 ms-2" onClick={() => setShowReportForm(false)}>Cancel</button>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProctorDashboard;