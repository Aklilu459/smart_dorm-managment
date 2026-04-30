import React, { useState, useEffect, useCallback } from 'react';
import { Modal, Button, Form, InputGroup, Badge, Dropdown, Alert, Spinner, Pagination } from 'react-bootstrap';
import { API_BASE_URL, API_ENDPOINTS } from '../../utils/api';

const NotificationSystem = ({ user, role, onUnreadCountChange }) => {
  if (!user || !user.id) {
    return (
      <Alert variant="warning">
        Notification system requires a signed-in user. Please make sure the dashboard passes <code>user</code>.
      </Alert>
    );
  }

  return (
    <NotificationSystemBody
      user={user}
      role={role}
      onUnreadCountChange={onUnreadCountChange}
    />
  );
};

const NotificationSystemBody = ({ user, role, onUnreadCountChange }) => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [showReply, setShowReply] = useState(false);
  const [showForward, setShowForward] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [composeData, setComposeData] = useState({
    receiverRole: '',
    receiverId: '',
    receiverPhone: '',
    subject: '',
    message: '',
    priority: 'normal',
    category: 'message'
  });
  const [replyData, setReplyData] = useState({ message: '' });
  const [forwardData, setForwardData] = useState({
    receiverRole: '',
    receiverId: '',
    message: ''
  });
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
    priority: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
    limit: 20
  });
  const [recipients, setRecipients] = useState([]);

  // Available recipients based on role
  const getRecipientOptions = () => {
    switch (role) {
      case 'student':
        return [
          { role: 'proctor', label: 'Proctor', options: recipients.filter(r => r.role === 'proctor') },
          { role: 'admin', label: 'Admin', options: [{ id: 'all_admins', name: 'All Admins' }] }
        ];
      case 'proctor':
        return [
          { role: 'student', label: 'Student', options: recipients.filter(r => r.role === 'student') },
          { role: 'admin', label: 'Admin', options: [{ id: 'all_admins', name: 'All Admins' }] }
        ];
      case 'admin':
        return [
          { role: 'student', label: 'Student', options: recipients.filter(r => r.role === 'student') },
          { role: 'proctor', label: 'Proctor', options: recipients.filter(r => r.role === 'proctor') }
        ];
      default:
        return [];
    }
  };

  const loadRecipients = useCallback(async () => {
    try {
      let endpoints = [];
      switch (role) {
        case 'student':
          endpoints = [{ url: 'list_proctors.php', role: 'proctor' }];
          break;
        case 'proctor':
          endpoints = [{ url: 'list_students.php', role: 'student' }];
          // Note: Admin listing not implemented yet, proctors can send to 'all' admins
          break;
        case 'admin':
          endpoints = [
            { url: 'list_proctors.php', role: 'proctor' },
            { url: 'list_students.php', role: 'student' }
          ];
          break;
      }

      const allRecipients = [];
      for (const endpoint of endpoints) {
        try {
          const response = await fetch(`${API_BASE_URL}/${endpoint.url}`);
          if (response.ok) {
            const data = await response.json();
            if (data.success) {
              if (data.students) {
                allRecipients.push(...data.students.map(s => ({ ...s, role: endpoint.role })));
              }
              if (data.proctors) {
                allRecipients.push(...data.proctors.map(p => ({ ...p, role: endpoint.role })));
              }
            }
          }
        } catch (err) {
          console.error(`Failed to load from ${endpoint.url}:`, err);
        }
      }
      setRecipients(allRecipients);
    } catch (err) {
      console.error('Load recipients error:', err);
    }
  }, [role]);

  const loadNotifications = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        user_id: user.id,
        role: role,
        limit: pagination.limit,
        offset: (page - 1) * pagination.limit,
        ...filters
      });

      const response = await fetch(`${API_ENDPOINTS.NOTIFICATIONS}?${params}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (data.success) {
        let notifications = data.notifications;
        if (role === 'student') {
          notifications = notifications.filter(n => ['admin', 'proctor'].includes(n.sender_role));
        }

        setNotifications(notifications);
        setFilteredNotifications(notifications);
        setPagination(prev => ({
          ...prev,
          currentPage: page,
          totalPages: Math.ceil(data.total / pagination.limit),
          total: data.total
        }));

        // Update unread count (treat all non-read as unread)
        const unreadCount = notifications.filter(n => isUnread(n.status)).length;
        onUnreadCountChange?.(unreadCount);
      } else {
        throw new Error(data.error || 'Failed to load notifications');
      }
    } catch (err) {
      setError(err.message);
      console.error('Load notifications error:', err);
    } finally {
      setLoading(false);
    }
  }, [user.id, role, filters, pagination.limit, onUnreadCountChange]);

  const markAsRead = async (id) => {
    try {
      const response = await fetch(API_ENDPOINTS.NOTIFICATIONS, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: 'read' })
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => n.id === id ? { ...n, status: 'read' } : n)
        );
        setFilteredNotifications(prev =>
          prev.map(n => n.id === id ? { ...n, status: 'read' } : n)
        );
        loadNotifications(pagination.currentPage); // Refresh to update unread count
      }
    } catch (err) {
      console.error('Mark as read error:', err);
    }
  };

  const sendNotification = async () => {
    if (!composeData.receiverRole || !composeData.receiverId || !composeData.message) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.NOTIFICATIONS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_role: role,
          sender_id: user.id,
          phone_number: composeData.receiverPhone || null,
          ...composeData
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowCompose(false);
        setComposeData({
          receiverRole: '',
          receiverId: '',
          subject: '',
          message: '',
          priority: 'normal',
          category: 'message'
        });
        loadNotifications(1);
      } else {
        throw new Error(data.error || 'Failed to send notification');
      }
    } catch (err) {
      setError(err.message);
      console.error('Send notification error:', err);
    }
  };

  const sendReply = async () => {
    if (!replyData.message.trim()) return;

    try {
      const response = await fetch(API_ENDPOINTS.NOTIFICATIONS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_role: role,
          sender_id: user.id,
          receiver_role: selectedNotification.sender_role,
          receiver_id: selectedNotification.sender_id,
          subject: `Re: ${selectedNotification.subject || 'Reply'}`,
          message: replyData.message,
          parent_id: selectedNotification.id,
          category: selectedNotification.category || 'message'
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowReply(false);
        setReplyData({ message: '' });
        setSelectedNotification(null);
        loadNotifications(pagination.currentPage);
      } else {
        throw new Error(data.error || 'Failed to send reply');
      }
    } catch (err) {
      setError(err.message);
      console.error('Send reply error:', err);
    }
  };

  const forwardNotification = async () => {
    if (!forwardData.receiverRole || !forwardData.receiverId) {
      setError('Please select a recipient');
      return;
    }

    try {
      const response = await fetch(API_ENDPOINTS.NOTIFICATIONS, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender_role: role,
          sender_id: user.id,
          receiver_role: forwardData.receiverRole,
          receiver_id: forwardData.receiverId,
          subject: `Fwd: ${selectedNotification.subject || 'Forwarded Message'}`,
          message: forwardData.message || selectedNotification.message,
          forwarded_from: selectedNotification.id,
          category: 'message'
        })
      });

      const data = await response.json();
      if (data.success) {
        setShowForward(false);
        setForwardData({ receiverRole: '', receiverId: '', message: '' });
        setSelectedNotification(null);
        loadNotifications(pagination.currentPage);
      } else {
        throw new Error(data.error || 'Failed to forward notification');
      }
    } catch (err) {
      setError(err.message);
      console.error('Forward notification error:', err);
    }
  };

  const deleteNotification = async (id) => {
    if (!confirm('Are you sure you want to delete this notification?')) return;

    try {
      const response = await fetch(`${API_ENDPOINTS.NOTIFICATIONS}?id=${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        loadNotifications(pagination.currentPage);
      }
    } catch (err) {
      console.error('Delete notification error:', err);
    }
  };

  const applyFilters = useCallback(() => {
    let filtered = [...notifications];

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(n =>
        n.subject?.toLowerCase().includes(searchTerm) ||
        n.message?.toLowerCase().includes(searchTerm) ||
        n.sender_name?.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.category) {
      filtered = filtered.filter(n => n.category === filters.category);
    }

    if (filters.status) {
      filtered = filtered.filter(n => n.status === filters.status);
    }

    if (filters.priority) {
      filtered = filtered.filter(n => n.priority === filters.priority);
    }

    setFilteredNotifications(filtered);
  }, [filters, notifications]);

  useEffect(() => {
    loadNotifications(1);
    loadRecipients();
    // Real-time updates (optional)
    const interval = setInterval(() => loadNotifications(pagination.currentPage), 30000);
    return () => clearInterval(interval);
  }, [loadNotifications, loadRecipients, pagination.currentPage]);

  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'normal': return 'primary';
      case 'low': return 'secondary';
      default: return 'primary';
    }
  };

  const isUnread = (status) => {
    // Treat any non-read value as unread for backward compatibility
    return !status || status.toLowerCase() !== 'read';
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'announcement': return '📢';
      case 'complaint': return '⚠️';
      case 'report': return '📊';
      case 'reminder': return '⏰';
      default: return '💬';
    }
  };

  return (
    <div className="notification-system">
      {/* Header with controls */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>
          <i className="bi bi-bell-fill me-2"></i>
          Notifications
          {notifications.filter(n => isUnread(n.status)).length > 0 && (
            <Badge bg="danger" className="ms-2">
              {notifications.filter(n => isUnread(n.status)).length}
            </Badge>
          )}
        </h3>
        <Button variant="primary" onClick={() => setShowCompose(true)}>
          <i className="bi bi-pencil-square me-1"></i>
          Compose
        </Button>
      </div>

      {/* Filters */}
      <div className="card mb-3">
        <div className="card-body">
          <div className="row g-2">
            <div className="col-md-3">
              <InputGroup>
                <InputGroup.Text><i className="bi bi-search"></i></InputGroup.Text>
                <Form.Control
                  type="text"
                  placeholder="Search..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </InputGroup>
            </div>
            <div className="col-md-2">
              <Form.Select
                value={filters.category}
                onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="">All Categories</option>
                <option value="message">Message</option>
                <option value="announcement">Announcement</option>
                <option value="complaint">Complaint</option>
                <option value="report">Report</option>
                <option value="reminder">Reminder</option>
              </Form.Select>
            </div>
            <div className="col-md-2">
              <Form.Select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
              >
                <option value="">All Status</option>
                <option value="unread">Unread</option>
                <option value="read">Read</option>
              </Form.Select>
            </div>
            <div className="col-md-2">
              <Form.Select
                value={filters.priority}
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
              >
                <option value="">All Priority</option>
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Form.Select>
            </div>
            <div className="col-md-3">
              <Button variant="outline-secondary" onClick={() => setFilters({ search: '', category: '', status: '', priority: '' })}>
                Clear Filters
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Error display */}
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </Alert>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-4">
          <Spinner animation="border" />
          <p className="mt-2">Loading notifications...</p>
        </div>
      )}

      {/* Notifications list */}
      {!loading && (
        <div className="notifications-list">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-bell-slash display-4"></i>
              <p className="mt-3">No notifications found</p>
            </div>
          ) : (
            filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={`card mb-2 ${isUnread(notification.status) ? 'border-primary shadow-sm' : ''}`}
              >
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center mb-2">
                        <span className="me-2">{getCategoryIcon(notification.category)}</span>
                        <h6 className="card-title mb-0">
                          {notification.subject || 'Message'}
                          {isUnread(notification.status) && (
                            <Badge bg="primary" className="ms-2">New</Badge>
                          )}
                        </h6>
                        <Badge bg={getPriorityColor(notification.priority)} className="ms-2">
                          {notification.priority}
                        </Badge>
                        {notification.message_type !== 'original' && (
                          <Badge bg="info" className="ms-1">
                            {notification.message_type}
                          </Badge>
                        )}
                      </div>
                      <p className="card-text text-truncate">{notification.message}</p>
                      <small className="text-muted">
                        <strong>From:</strong> {notification.sender_name} ({notification.sender_role})
                        • {new Date(notification.created_at).toLocaleString()}
                      </small>
                    </div>
                    <div className="d-flex flex-column gap-1">
                      {isUnread(notification.status) && (
                        <Button
                          size="sm"
                          variant="outline-primary"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark Read
                        </Button>
                      )}
                      <Dropdown>
                        <Dropdown.Toggle variant="outline-secondary" size="sm">
                          <i className="bi bi-three-dots"></i>
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          <Dropdown.Item onClick={() => {
                            setSelectedNotification(notification);
                            setShowReply(true);
                          }}>
                            <i className="bi bi-reply me-2"></i>Reply
                          </Dropdown.Item>
                          <Dropdown.Item onClick={() => {
                            setSelectedNotification(notification);
                            setForwardData({ ...forwardData, message: notification.message });
                            setShowForward(true);
                          }}>
                            <i className="bi bi-arrow-right me-2"></i>Forward
                          </Dropdown.Item>
                          <Dropdown.Divider />
                          <Dropdown.Item
                            className="text-danger"
                            onClick={() => deleteNotification(notification.id)}
                          >
                            <i className="bi bi-trash me-2"></i>Delete
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="d-flex justify-content-center mt-3">
          <Pagination>
            <Pagination.First
              disabled={pagination.currentPage === 1}
              onClick={() => loadNotifications(1)}
            />
            <Pagination.Prev
              disabled={pagination.currentPage === 1}
              onClick={() => loadNotifications(pagination.currentPage - 1)}
            />
            {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => {
              const pageNum = Math.max(1, pagination.currentPage - 2) + i;
              if (pageNum > pagination.totalPages) return null;
              return (
                <Pagination.Item
                  key={pageNum}
                  active={pageNum === pagination.currentPage}
                  onClick={() => loadNotifications(pageNum)}
                >
                  {pageNum}
                </Pagination.Item>
              );
            })}
            <Pagination.Next
              disabled={pagination.currentPage === pagination.totalPages}
              onClick={() => loadNotifications(pagination.currentPage + 1)}
            />
            <Pagination.Last
              disabled={pagination.currentPage === pagination.totalPages}
              onClick={() => loadNotifications(pagination.totalPages)}
            />
          </Pagination>
        </div>
      )}

      {/* Compose Modal */}
      <Modal show={showCompose} onHide={() => setShowCompose(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Compose Message</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Recipient Role</Form.Label>
                  <Form.Select
                    value={composeData.receiverRole}
                    onChange={(e) => setComposeData(prev => ({ ...prev, receiverRole: e.target.value, receiverId: '', receiverPhone: '' }))}
                  >
                    <option value="">Select Role</option>
                    {getRecipientOptions().map(option => (
                      <option key={option.role} value={option.role}>{option.label}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Recipient</Form.Label>
                  <Form.Select
                    value={composeData.receiverId}
                    onChange={(e) => {
                      const selectedReceiverId = e.target.value;
                      const selected = recipients.find(r => r.role === composeData.receiverRole && String(r.id) === selectedReceiverId);
                      setComposeData(prev => ({
                        ...prev,
                        receiverId: selectedReceiverId,
                        receiverPhone: selected?.phone || selected?.phone_number || ''
                      }));
                    }}
                    disabled={!composeData.receiverRole}
                  >
                    <option value="">Select Recipient</option>
                    {composeData.receiverRole === 'admin' ? (
                      <>
                        <option value="all_admins">All Admins</option>
                        {getRecipientOptions().find(opt => opt.role === 'admin')?.options.map(recipient => (
                          <option key={recipient.id} value={recipient.id}>
                            {recipient.fullname || recipient.name} ({recipient.id})
                          </option>
                        ))}
                      </>
                    ) : (
                      <>
                        <option value="all">All {composeData.receiverRole}s</option>
                        {getRecipientOptions().find(opt => opt.role === composeData.receiverRole)?.options.map(recipient => (
                          <option key={recipient.id} value={recipient.id}>
                            {recipient.fullname || recipient.name} ({recipient.id})
                          </option>
                        ))}
                      </>
                    )}
                  </Form.Select>
                </Form.Group>
                {composeData.receiverPhone && (
                  <Form.Group className="mb-3">
                    <Form.Label>Recipient Phone</Form.Label>
                    <Form.Control type="text" value={composeData.receiverPhone} readOnly />
                  </Form.Group>
                )}
              </div>
            </div>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Priority</Form.Label>
                  <Form.Select
                    value={composeData.priority}
                    onChange={(e) => setComposeData(prev => ({ ...prev, priority: e.target.value }))}
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Category</Form.Label>
                  <Form.Select
                    value={composeData.category}
                    onChange={(e) => setComposeData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="message">Message</option>
                    <option value="announcement">Announcement</option>
                    <option value="complaint">Complaint</option>
                    <option value="report">Report</option>
                    <option value="reminder">Reminder</option>
                  </Form.Select>
                </Form.Group>
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>Subject</Form.Label>
              <Form.Control
                type="text"
                value={composeData.subject}
                onChange={(e) => setComposeData(prev => ({ ...prev, subject: e.target.value }))}
                placeholder="Enter subject (optional)"
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Message</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={composeData.message}
                onChange={(e) => setComposeData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Enter your message"
                required
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCompose(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={sendNotification}>
            Send Message
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Reply Modal */}
      <Modal show={showReply} onHide={() => setShowReply(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Reply to {selectedNotification?.sender_name}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="bg-light p-3 mb-3 rounded">
            <strong>Original:</strong> {selectedNotification?.message}
          </div>
          <Form.Group>
            <Form.Label>Your Reply</Form.Label>
            <Form.Control
              as="textarea"
              rows={4}
              value={replyData.message}
              onChange={(e) => setReplyData({ message: e.target.value })}
              placeholder="Type your reply..."
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReply(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={sendReply}>
            Send Reply
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Forward Modal */}
      <Modal show={showForward} onHide={() => setShowForward(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Forward Message</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="bg-light p-3 mb-3 rounded">
            <strong>Original:</strong> {selectedNotification?.message}
          </div>
          <Form>
            <div className="row">
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Forward to Role</Form.Label>
                  <Form.Select
                    value={forwardData.receiverRole}
                    onChange={(e) => setForwardData(prev => ({ ...prev, receiverRole: e.target.value, receiverId: '' }))}
                  >
                    <option value="">Select Role</option>
                    {getRecipientOptions().map(option => (
                      <option key={option.role} value={option.role}>{option.label}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </div>
              <div className="col-md-6">
                <Form.Group className="mb-3">
                  <Form.Label>Recipient</Form.Label>
                  <Form.Select
                    value={forwardData.receiverId}
                    onChange={(e) => setForwardData(prev => ({ ...prev, receiverId: e.target.value }))}
                    disabled={!forwardData.receiverRole}
                  >
                    <option value="">Select Recipient</option>
                    {forwardData.receiverRole === 'admin' && role === 'proctor' ? (
                      <option value="all_admins">All Admins</option>
                    ) : (
                      <>
                        <option value="all">All {forwardData.receiverRole}s</option>
                        {getRecipientOptions().find(opt => opt.role === forwardData.receiverRole)?.options.map(recipient => (
                          <option key={recipient.id} value={recipient.id}>
                            {recipient.fullname || recipient.name} ({recipient.id})
                          </option>
                        ))}
                      </>
                    )}
                  </Form.Select>
                </Form.Group>
              </div>
            </div>
            <Form.Group className="mb-3">
              <Form.Label>Additional Message (optional)</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={forwardData.message}
                onChange={(e) => setForwardData(prev => ({ ...prev, message: e.target.value }))}
                placeholder="Add a message..."
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowForward(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={forwardNotification}>
            Forward
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default NotificationSystem;