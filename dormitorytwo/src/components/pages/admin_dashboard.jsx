import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './admin_dashboard.css';
import Header from '../navbar/header.jsx';
import NotificationSystem from './NotificationSystem';
import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = ({ admin, onNavigate }) => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Mock data for demonstration
  const API_BASE = '/backend';

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRooms: 0,
    totalBlocks: 0,
    totalProctors: 0,
    occupiedRooms: 0,
    availableRooms: 0,
    pendingRequests: 0,
    unassignedStudents: 0,
    complaints: 0
  });

  const [students, setStudents] = useState([]);
  const [recentSearchTerm, setRecentSearchTerm] = useState('');
  const [debouncedRecentSearchTerm, setDebouncedRecentSearchTerm] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentForm, setStudentForm] = useState({
    id: '',
    fullname: '',
    username: '',
    email: '',
    phone: '',
    sex: '',
    college: '',
    department: '',
    year: '1',
    level: '',
    password: ''
  });
  const [studentFormErrors, setStudentFormErrors] = useState({});
  const [studentFormLoading, setStudentFormLoading] = useState(false);
  const [assignRoomId, setAssignRoomId] = useState('');
  const [departments, setDepartments] = useState([]);
  const [bulkUploadFile, setBulkUploadFile] = useState(null);
  const [bulkUploadError, setBulkUploadError] = useState(null);

  const [rooms, setRooms] = useState([]);
  const [proctors, setProctors] = useState([]);
  const [visitors] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);
  const [announcementsError, setAnnouncementsError] = useState(null);

  // Feedback management state
  const [incomingFeedback, setIncomingFeedback] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState(null);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [pendingStudents, setPendingStudents] = useState([]);
  const [pendingStudentsLoading, setPendingStudentsLoading] = useState(false);
  const [pendingStudentsError, setPendingStudentsError] = useState(null);

  const [_loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/get_dashboard_stats.php`);
      const data = await res.json();
      if (!res.ok) {
        console.error('Failed to load stats:', res.status, data);
        return;
      }
      if (data.success && data.stats) {
        setStats(prev => ({
          ...prev,
          totalStudents: data.stats.total_students ?? prev.totalStudents,
          availableRooms: data.stats.available_rooms ?? prev.availableRooms,
          occupiedRooms: data.stats.occupied_rooms ?? prev.occupiedRooms,
          totalProctors: data.stats.total_proctors ?? prev.totalProctors,
          complaints: data.stats.complaints ?? prev.complaints,
          pendingRequests: data.stats.pending_requests ?? prev.pendingRequests,
          unassignedStudents: data.stats.unassigned_students ?? prev.unassignedStudents,
          totalRooms: data.stats.total_rooms ?? prev.totalRooms,
        }));
      } else {
        console.error('get_dashboard_stats API returned unexpected payload:', data);
      }
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  };

  const fetchStudents = async (search = '') => {
    try {
      const params = new URLSearchParams();
      if (search.trim()) {
        params.set('search', search.trim());
      }
      const url = `${API_BASE}/api/get_recent_students.php${params.toString() ? `?${params.toString()}` : ''}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        console.error('Failed to load students:', res.status, data);
        return;
      }
      if (data.success) {
        setStudents(data.students || []);
      } else {
        console.error('get_recent_students API returned unexpected payload:', data);
      }
    } catch (err) {
      console.error('Failed to load students', err);
    }
  };

  const fetchRooms = async () => {
    try {
      const res = await fetch(`${API_BASE}/list_dorms.php`);
      const data = await res.json();
      if (data.success) {
        setRooms(data.dorms || []);
      }
    } catch (err) {
      console.error('Failed to load rooms', err);
    }
  };

  const fetchProctors = async () => {
    try {
      const res = await fetch(`${API_BASE}/list_proctors.php`);
      const data = await res.json();
      if (data.success) {
        setProctors(data.proctors || []);
      }
    } catch (err) {
      console.error('Failed to load proctors', err);
    }
  };

  const fetchComplaints = async () => {
    if (!admin?.id) return;
    try {
      const res = await fetch(`${API_BASE}/list_feedback.php?user_type=admin&user_id=${admin.id}`);
      const data = await res.json();
      if (!res.ok) {
        console.error('Failed to load complaints:', data.error || data);
        setComplaints([]);
        return;
      }
      if (data.success) {
        setComplaints(data.feedback || []);
      } else {
        console.error('Failed to load complaints:', data.error || 'Unknown error');
        setComplaints([]);
      }
    } catch (err) {
      console.error('Failed to load complaints', err);
      setComplaints([]);
    }
  };

  const fetchAnnouncements = async () => {
    setAnnouncementsLoading(true);
    setAnnouncementsError(null);

    try {
      const res = await fetch(`${API_BASE}/list_announcements.php`);
      const data = await res.json();

      if (res.ok && data.success) {
        setAnnouncements(data.announcements || []);
      } else {
        console.error('Failed to load announcements:', data.error || data);
        setAnnouncements([]);
        setAnnouncementsError(data.error || 'Unable to load announcements');
      }
    } catch (err) {
      console.error('Failed to load announcements', err);
      setAnnouncements([]);
      setAnnouncementsError('Unable to load announcements');
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  const fetchPendingStudents = async () => {
    setPendingStudentsLoading(true);
    setPendingStudentsError(null);

    try {
      const res = await fetch(`${API_BASE}/list_pending_students.php`);
      const data = await res.json();

      if (res.ok && data.success) {
        setPendingStudents(data.students || []);
      } else {
        console.error('Failed to load pending students:', data.error || data);
        setPendingStudents([]);
        setPendingStudentsError(data.error || 'Unable to load pending students');
      }
    } catch (err) {
      console.error('Failed to load pending students', err);
      setPendingStudents([]);
      setPendingStudentsError('Unable to load pending students');
    } finally {
      setPendingStudentsLoading(false);
    }
  };

  const approveStudent = async (studentId) => {
    try {
      const response = await fetch(`${API_BASE}/approve_student.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: studentId }),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to approve student');
      }

      // Refresh the pending students list
      await fetchPendingStudents();
      alert('Student approved successfully!');
    } catch (err) {
      console.error('Failed to approve student:', err);
      alert('Failed to approve student: ' + err.message);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    console.log('handleDeleteStudent called with studentId:', studentId);
    if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      return;
    }
    try {
      const body = { id: studentId };
      console.log('Sending delete request body:', body);

      const response = await fetch(`${API_BASE}/delete_student.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      console.log('Delete response data:', data);
      if (!data.success) {
        throw new Error(data.message || 'Failed to delete student');
      }

      // Refresh the students list and related dashboard state
      await loadAllData();
      closeModal();
      alert('Student deleted successfully!');
    } catch (err) {
      console.error('Failed to delete student:', err);
      alert('Failed to delete student: ' + err.message);
    }
  };

  const fetchMaleAndFemaleBlocks = async () => {
    try {
      const res = await fetch(`${API_BASE}/list_dorms.php`);
      const data = await res.json();
      if (data.success) {
        const maleAndFemaleBlocks = (data.dorms || []).filter(block => block.gender === 'Male' || block.gender === 'Female');
        setRooms(maleAndFemaleBlocks);
      } else {
        console.error('Failed to load male and female blocks:', data.error || 'Unknown error');
        setRooms([]);
      }
    } catch (err) {
      console.error('Failed to load male and female blocks', err);
      setRooms([]);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    setError(null);

    try {
      await Promise.all([fetchStats(), fetchStudents(), fetchRooms(), fetchProctors(), fetchComplaints(), fetchAnnouncements(), fetchMaleAndFemaleBlocks()]);
    } catch (err) {
      console.error('Load data error:', err);
      setError('Failed to load some data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedRecentSearchTerm(recentSearchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [recentSearchTerm]);

  useEffect(() => {
    if (activeSection === 'students') {
      fetchStudents(debouncedRecentSearchTerm);
    }
  }, [debouncedRecentSearchTerm, activeSection]);

  useEffect(() => {
    if (activeSection === 'feedback') {
      loadIncomingFeedback();
    }
    if (activeSection === 'student-approvals') {
      fetchPendingStudents();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSection]);

  const getOrdinalSuffix = (n) => {
    const v = n % 100;
    if (v >= 11 && v <= 13) return 'th';
    switch (n % 10) {
      case 1:
        return 'st';
      case 2:
        return 'nd';
      case 3:
        return 'rd';
      default:
        return 'th';
    }
  };

  const colleges = {
    'Collage of  Computing and informatics': ['information technology', 'computer science', 'Software Engineering'],
    'collge of Agriculture and natural resources': ['Agricultural Economics', 'Agricultural Business', 'Animal science', 'Plant science', 'Forestry', 'Horticulture', 'Natural Resources management', 'rural development and agricultural extension', 'Others'],
    'college of Natural and Computational sciences': ['Chemistry', 'Biology', 'Physics', 'Geology', 'mathematics', 'statistics', 'sports science', 'Others'],
    'college of social science and humanities': ['Amharic language and literature', 'english language and literature', 'History', 'Geography', 'Political Science', 'Others'],
    'college of business and economics': ['Accounting', 'Economics', 'Management', 'Marketing', 'Others'],
    'college of law': ['Law', 'Legal Studies', 'Others']
  };

  const handleAutoAssign = async (reset = false) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/auto_assign.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset })
      });
      const data = await res.json();

      if (data.success) {
        const assigned = data.assigned?.length ?? 0;
        const unassigned = data.unassigned_count ?? 0;
        alert(`AI assignment finished. Assigned: ${assigned}. Unassigned: ${unassigned}.`);
        await loadAllData();
      } else {
        setError(data.message || 'Auto assignment failed');
      }
    } catch (err) {
      console.error('Auto assign error', err);
      setError('Auto assignment request failed');
    } finally {
      setLoading(false);
    }
  };

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [currentItem, setCurrentItem] = useState(null);

  // Proctor form state
  const [proctorForm, setProctorForm] = useState({
    fullName: '',
    idNumber: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    level: 'Junior'
  });
  const [proctorFormErrors, setProctorFormErrors] = useState({});
  const [proctorFormLoading, setProctorFormLoading] = useState(false);

//admin dashbored

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: 'bi-house-door' },
    { id: 'student_approvals', label: 'Student Approvals', icon: 'bi-check-circle' },
    { id: 'notifications', label: 'Notifications', icon: 'bi-bell' },
    { id: 'feedback', label: 'Feedback Management', icon: 'bi-chat-dots' },
    { id: 'students', label: 'Student Management', icon: 'bi-people' },
    { id: 'rooms', label: 'Room Allocation', icon: 'bi-house' },
    { id: 'proctors', label: 'Proctor Management', icon: 'bi-person-badge' },
    { id: 'complaints', label: 'Complaint System', icon: 'bi-exclamation-triangle' },
    { id: 'visitors', label: 'Visitor Management', icon: 'bi-person-plus' },
    { id: 'security', label: 'Security Monitoring', icon: 'bi-shield-check' },
    { id: 'announcements', label: 'Announcements', icon: 'bi-megaphone' },
  ];

  const handleMenuClick = (sectionId) => {
    setActiveSection(sectionId);
  };

  const resetStudentForm = () => {
    setStudentForm({
      id: '',
      fullname: '',
      username: '',
      email: '',
      phone: '',
      sex: '',
      college: '',
      department: '',
      year: '1',
      level: '',
      password: ''
    });
    setStudentFormErrors({});
    setDepartments([]);
  };

  const openModal = (type, item = null) => {
    setModalType(type);
    setCurrentItem(item);

    // Setup initial values for forms
    if (type === 'addStudent') {
      resetStudentForm();
      setAssignRoomId('');
      setBulkUploadFile(null);
      setBulkUploadError(null);
    }

    if (type === 'editStudent' && item) {
      setStudentForm({
        id: item.id,
        fullname: item.fullname || item.name || '',
        username: item.username || '',
        email: item.email || '',
        phone: item.phone || '',
        sex: item.sex || '',
        college: item.college || '',
        department: item.department || '',
        year: item.year || '1',
        level: item.level || '',
        password: ''
      });
      setDepartments(colleges[item.college] || []);
      setStudentFormErrors({});
    }

    if (type === 'assignStudent' && item) {
      setAssignRoomId(item.dorm_id || '');
    }

    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType('');
    setCurrentItem(null);
    // Reset forms
    resetStudentForm();
    setAssignRoomId('');
    setBulkUploadFile(null);
    setBulkUploadError(null);
    if (modalType.includes('Proctor')) {
      setProctorForm({
        fullName: '',
        idNumber: '',
        email: '',
        phoneNumber: '',
        password: '',
        confirmPassword: '',
        level: 'Junior'
      });
      setProctorFormErrors({});
    }
  };

  const handleProctorFormChange = (e) => {
    const { name, value } = e.target;
    setProctorForm(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (proctorFormErrors[name]) {
      setProctorFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateProctorForm = () => {
    const errors = {};

    if (!proctorForm.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (proctorForm.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }

    if (!proctorForm.idNumber.trim()) {
      errors.idNumber = 'ID number is required';
    } else if (!/^[A-Z0-9]{6,10}$/i.test(proctorForm.idNumber)) {
      errors.idNumber = 'ID number must be 6-10 alphanumeric characters';
    }

    if (!proctorForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(proctorForm.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!proctorForm.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required';
    } else if (!/^(\+251|0)[9]\d{8}$|^(\+251|0)[1-5]\d{7}$/.test(proctorForm.phoneNumber.replace(/\s+/g, ''))) {
      errors.phoneNumber = 'Please enter a valid Ethiopian phone number (e.g., +251911234567 or 0911234567)';
    }

    if (!proctorForm.password) {
      errors.password = 'Password is required';
    } else if (proctorForm.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(proctorForm.password)) {
      errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    if (!proctorForm.confirmPassword) {
      errors.confirmPassword = 'Please confirm your password';
    } else if (proctorForm.password !== proctorForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    return errors;
  };

  const handleProctorFormSubmit = async (e) => {
    e.preventDefault();
    const errors = validateProctorForm();

    if (Object.keys(errors).length > 0) {
      setProctorFormErrors(errors);
      return;
    }

    setProctorFormLoading(true);
    setProctorFormErrors({});

    try {
      const response = await fetch('/backend/add_proctor.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fullName: proctorForm.fullName,
          idNumber: proctorForm.idNumber,
          email: proctorForm.email,
          phoneNumber: proctorForm.phoneNumber,
          password: proctorForm.password,
          level: proctorForm.level
        }),
      });

      if (!response.ok) {
        throw new Error('HTTP error ' + response.status);
      }

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || 'Failed to add proctor');
      }

      // Add new proctor to the local state for immediate UI update
      const newProctor = {
        id: proctorForm.idNumber,
        name: proctorForm.fullName,
        email: proctorForm.email,
        phone: proctorForm.phoneNumber,
        idNumber: proctorForm.idNumber,
        level: proctorForm.level,
        block: 'Unassigned',
        status: 'Active'
      };

      setProctors(prev => [...prev, newProctor]);
      closeModal();
      alert('Proctor added successfully!');
    } catch (error) {
      setProctorFormErrors({ general: error.message || 'Failed to add proctor. Please try again.' });
    } finally {
      setProctorFormLoading(false);
    }
  };

  const handleStudentFormChange = (e) => {
    const { name, value } = e.target;

    setStudentForm(prev => {
      const updated = { ...prev, [name]: value };
      if (name === 'college') {
        setDepartments(colleges[value] || []);
        updated.department = '';
      }
      return updated;
    });

    if (studentFormErrors[name]) {
      setStudentFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStudentForm = () => {
    const errors = {};

    if (!studentForm.fullname.trim()) {
      errors.fullname = 'Full name is required';
    }

    if (!studentForm.username.trim()) {
      errors.username = 'Username is required';
    }

    if (!studentForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(studentForm.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    if (!studentForm.phone.trim()) {
      errors.phone = 'Phone number is required';
    }

    if (!studentForm.sex.trim()) {
      errors.sex = 'Gender is required';
    }

    if (!studentForm.college.trim()) {
      errors.college = 'College is required';
    }

    if (!studentForm.department.trim()) {
      errors.department = 'Department is required';
    }

    if (!studentForm.year.trim()) {
      errors.year = 'Year is required';
    }

    if (!studentForm.level.trim()) {
      errors.level = 'Level is required';
    }

    if (modalType === 'addStudent' && !studentForm.password.trim()) {
      errors.password = 'Password is required';
    }

    return errors;
  };

  const handleStudentFormSubmit = async (e) => {
    e?.preventDefault?.();
    const errors = validateStudentForm();

    if (Object.keys(errors).length > 0) {
      setStudentFormErrors(errors);
      return;
    }

    setStudentFormLoading(true);
    setStudentFormErrors({});

    try {
      const url = modalType === 'editStudent' ? `${API_BASE}/update_student.php` : `${API_BASE}/register_student.php`;

      const payload = {
        fullname: studentForm.fullname,
        username: studentForm.username,
        email: studentForm.email,
        phone: studentForm.phone,
        sex: studentForm.sex,
        college: studentForm.college,
        department: studentForm.department,
        year: studentForm.year,
        level: studentForm.level,
        password: studentForm.password
      };

      if (modalType === 'editStudent') {
        payload.id = studentForm.id;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.error || data.message || 'Failed to save student');
      }

      await loadAllData();
      closeModal();
      alert('Student saved successfully');
    } catch (err) {
      setStudentFormErrors({ general: err.message });
    } finally {
      setStudentFormLoading(false);
    }
  };

  const handleAssignStudent = async () => {
    if (!currentItem) return;
    if (!assignRoomId) {
      setError('Please select a room to assign.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/assign_student_to_dorm.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: currentItem.id, dorm_id: assignRoomId }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to assign student');
      await loadAllData();
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUnassignStudent = async () => {
    if (!currentItem) return;
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/unassign_student.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ student_id: currentItem.id }),
      });
      const data = await response.json();
      if (!data.success) throw new Error(data.message || 'Failed to unassign student');
      await loadAllData();
      closeModal();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleModalConfirm = async () => {
    if (modalType === 'deleteStudent') {
      if (!currentItem) return;
      await handleDeleteStudent(currentItem.id);
      return;
    }

    if (modalType === 'addStudent' || modalType === 'editStudent') {
      await handleStudentFormSubmit();
      return;
    }

    // If delete modal types for other entities are opened, just close for now.
    if (modalType.includes('delete')) {
      closeModal();
      return;
    }
  };

  const handleBulkUploadFileChange = (e) => {
    setBulkUploadError(null);
    setBulkUploadFile(e.target.files?.[0] || null);
  };

  const handleBulkUploadSubmit = async () => {
    if (!bulkUploadFile) {
      setBulkUploadError('Please select a CSV file to upload.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const text = await bulkUploadFile.text();
      const lines = text.split(/\r?\n/).filter(Boolean);
      if (lines.length < 2) {
        throw new Error('CSV file must have a header and at least one row');
      }

      const header = lines[0].split(',').map(h => h.trim().toLowerCase());
      const required = ['fullname', 'username', 'email', 'phone', 'sex', 'college', 'department', 'year', 'level', 'password'];
      const missing = required.filter(h => !header.includes(h));
      if (missing.length) {
        throw new Error(`Missing required columns: ${missing.join(', ')}`);
      }

      const rows = lines.slice(1).map(line => {
        const parts = line.split(',').map(p => p.trim());
        const row = {};
        header.forEach((key, idx) => {
          row[key] = parts[idx] || '';
        });
        return row;
      });

      for (const row of rows) {
        // attempt register each student (silently continue on errors)
        await fetch(`${API_BASE}/register_student.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(row)
        });
      }

      await loadAllData();
      closeModal();
      alert('Bulk upload completed. Check student list for imported entries.');
    } catch (err) {
      setBulkUploadError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Feedback management functions
  const loadIncomingFeedback = async () => {
    setFeedbackLoading(true);
    setFeedbackError(null);

    try {
      const response = await fetch(`${API_BASE}/notifications.php?incoming=1&user_id=${admin.id}&role=admin&limit=50&offset=0`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (data.success) {
        setIncomingFeedback(Array.isArray(data.feedback) ? data.feedback : []);
      } else {
        setIncomingFeedback([]);
        throw new Error(data.error || 'Failed to load feedback');
      }
    } catch (err) {
      setFeedbackError(err.message);
      console.error('Load feedback error:', err);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleReplySubmit = async () => {
    if (!selectedFeedback || !replyMessage.trim()) return;

    try {
      const response = await fetch(`${API_BASE}/notifications.php`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender_id: admin.id,
          sender_role: 'admin',
          receiver_id: selectedFeedback.sender_id,
          receiver_role: selectedFeedback.sender_role,
          subject: `Re: ${selectedFeedback.subject}`,
          message: replyMessage,
          priority: selectedFeedback.priority,
          category: 'feedback',
          parent_id: selectedFeedback.id
        }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();
      if (data.success) {
        alert('Reply sent successfully!');
        setShowReplyModal(false);
        setReplyMessage('');
        setSelectedFeedback(null);
        // Reload feedback to show updated status
        loadIncomingFeedback();
      } else {
        throw new Error(data.error || 'Failed to send reply');
      }
    } catch (err) {
      alert('Failed to send reply: ' + err.message);
      console.error('Reply error:', err);
    }
  };

  const renderNotifications = () => (
    <div className="container-fluid">
      <NotificationSystem user={admin} role="admin" onUnreadCountChange={setUnreadNotifications} />
    </div>
  );

  const renderFeedbackManagement = () => (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="mb-0">Feedback Management</h2>
        <button
          className="btn btn-primary"
          onClick={loadIncomingFeedback}
          disabled={feedbackLoading}
        >
          {feedbackLoading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Loading...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </>
          )}
        </button>
      </div>

      {feedbackError && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {feedbackError}
        </div>
      )}

      <div className="card">
        <div className="card-body">
          {!(incomingFeedback?.length) ? (
            <div className="text-center py-5">
              <i className="bi bi-chat-dots display-4 text-muted mb-3"></i>
              <h5 className="text-muted">No incoming feedback</h5>
              <p className="text-muted">Feedback from students and proctors will appear here.</p>
            </div>
          ) : (
            <div className="list-group list-group-flush">
              {(Array.isArray(incomingFeedback) ? incomingFeedback : []).map((feedback) => (
                <div key={feedback.id} className="list-group-item px-0">
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <div className="d-flex align-items-center mb-2">
                        <h6 className="mb-0 me-3">{feedback.subject}</h6>
                        <span className={`badge ${feedback.priority === 'high' ? 'bg-danger' : feedback.priority === 'medium' ? 'bg-warning' : 'bg-secondary'}`}>
                          {feedback.priority}
                        </span>
                        <small className="text-muted ms-3">
                          From: {feedback.sender_name} ({feedback.sender_role})
                        </small>
                      </div>
                      <p className="mb-2 text-muted">{feedback.message}</p>
                      <small className="text-muted">
                        {new Date(feedback.created_at).toLocaleString()}
                      </small>
                    </div>
                    <div className="ms-3">
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => {
                          setSelectedFeedback(feedback);
                          setShowReplyModal(true);
                        }}
                      >
                        <i className="bi bi-reply me-1"></i>
                        Reply
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reply Modal */}
      {showReplyModal && selectedFeedback && (
        <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Reply to Feedback</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedFeedback(null);
                    setReplyMessage('');
                  }}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label fw-bold">Original Message:</label>
                  <div className="border rounded p-3 bg-light">
                    <div className="mb-2">
                      <strong>From:</strong> {selectedFeedback.sender_name} ({selectedFeedback.sender_role})
                    </div>
                    <div className="mb-2">
                      <strong>Subject:</strong> {selectedFeedback.subject}
                    </div>
                    <div>
                      <strong>Message:</strong>
                      <p className="mb-0 mt-2">{selectedFeedback.message}</p>
                    </div>
                  </div>
                </div>
                <div className="mb-3">
                  <label htmlFor="replyMessage" className="form-label">Your Reply:</label>
                  <textarea
                    className="form-control"
                    id="replyMessage"
                    rows="5"
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    placeholder="Type your reply here..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedFeedback(null);
                    setReplyMessage('');
                  }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleReplySubmit}
                  disabled={!replyMessage.trim()}
                >
                  Send Reply
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStudents = () => {
    const search = studentSearch.toLowerCase().trim();
    const filteredStudents = students.filter(s => {
      if (!search) return true;
      return (
        (s.fullname || s.name || '').toLowerCase().includes(search) ||
        (s.email || '').toLowerCase().includes(search) ||
        (s.phone || '').toLowerCase().includes(search) ||
        (s.department || '').toLowerCase().includes(search) ||
        (s.year || '').toString().toLowerCase().includes(search) ||
        (s.room || '').toLowerCase().includes(search)
      );
    });

    const maxVisible = 10;
    const showAll = Boolean(search);
    const visibleStudents = showAll ? filteredStudents : filteredStudents.slice(0, maxVisible);

    return (
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div className="d-flex align-items-center">
            <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
              <i className="bi bi-arrow-left me-1"></i>Back
            </button>
            <h3 className="mb-0">Student Management</h3>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <div className="input-group">
              <span className="input-group-text"><i className="bi bi-search"></i></span>
              <input
                type="text"
                className="form-control"
                placeholder="Search students..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
              />
            </div>
            <button className="btn btn-outline-primary" onClick={() => openModal('bulkUploadStudents')}>
              <i className="bi bi-upload me-1"></i>Bulk Upload
            </button>
            <button className="btn btn-primary" onClick={() => openModal('addStudent')}>
              <i className="bi bi-plus-circle me-2"></i>Add Student
            </button>
          </div>
        </div>

        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <div>
                <small className="text-muted">
                  Showing {visibleStudents.length} of {filteredStudents.length} students
                  {!showAll && filteredStudents.length > maxVisible &&
                    <> (search to see more)</>
                  }
                </small>
              </div>
              {showAll && (
                <button className="btn btn-sm btn-outline-secondary" onClick={() => setStudentSearch('')}>
                  Clear search
                </button>
              )}
            </div>

            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Email</th>
                    <th>Assigned Room</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleStudents.map(student => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.fullname || student.name}</td>
                      <td>{student.phone}</td>
                      <td>{student.department}</td>
                      <td>{student.year}</td>
                      <td>{student.email}</td>
                      <td>{student.room || 'Not Assigned'}</td>
                      <td>
                        <span className={`badge ${student.status === 'approved' || student.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                          {student.status || 'Unknown'}
                        </span>
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          <button
                            className="btn btn-sm btn-outline-success"
                            onClick={() => openModal('assignStudent', student)}
                            disabled={Boolean(student.dorm_id || (student.room && student.room !== 'Not Assigned'))}
                            title={student.room && student.room !== 'Not Assigned' ? 'Already assigned' : 'Assign room'}
                          >
                            <i className="bi bi-door-open"></i>
                          </button>
                          {(student.dorm_id || (student.room && student.room !== 'Not Assigned')) && (
                            <button
                              className="btn btn-sm btn-outline-warning"
                              onClick={() => openModal('unassignStudent', student)}
                              title="Remove assignment"
                            >
                              <i className="bi bi-door-closed"></i>
                            </button>
                          )}
                          <button className="btn btn-sm btn-outline-primary" onClick={() => openModal('editStudent', student)}>
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteStudent(student.id)}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderRooms = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Room Allocation</h3>
        </div>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-success" onClick={() => handleAutoAssign(false)}>
            <i className="bi bi-robot me-1"></i>Auto Assign
          </button>
          <button className="btn btn-outline-danger" onClick={() => handleAutoAssign(true)}>
            <i className="bi bi-trash me-1"></i>Reset Assignments
          </button>
          <button className="btn btn-outline-primary" onClick={() => setActiveSection('add_block')}>
            <i className="bi bi-plus-circle me-1"></i>Add Block
          </button>
        </div>
      </div>
      <div className="row">
        {rooms.map((room) => {
          const occupied = room.occupied || 0;
          const status = occupied === room.capacity ? 'Full' : occupied === 0 ? 'Empty' : 'Partial';
          const badgeClass = status === 'Full' ? 'bg-danger' : status === 'Empty' ? 'bg-success' : 'bg-warning';

          return (
            <div className="col-md-4 mb-4" key={room.id}>
              <div className="card h-100">
                <div className="card-body">
                  <h5 className="card-title">{room.name}</h5>
                  <p className="card-text">
                    Capacity: {room.capacity}<br />
                    Occupied: {occupied}<br />
                    Status: <span className={`badge ${badgeClass}`}>{status}</span>
                  </p>
                  <div className="progress mb-3" style={{ height: '10px' }}>
                    <div
                      className="progress-bar"
                      role="progressbar"
                      style={{ width: `${(occupied / room.capacity) * 100}%` }}
                      aria-valuenow={occupied}
                      aria-valuemin="0"
                      aria-valuemax={room.capacity}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between">
                    <button className="btn btn-outline-primary">View Details</button>
                    <button className="btn btn-outline-secondary">Edit</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderProctors = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Proctor Management</h3>
        </div>
        <button className="btn btn-primary" onClick={() => openModal('addProctor')}>
          <i className="bi bi-plus-circle me-2"></i>Add Proctor
        </button>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Block</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {proctors.map(proctor => (
                  <tr key={proctor.id}>
                    <td>{proctor.id}</td>
                    <td>{proctor.fullname || proctor.name}</td>
                    <td>{proctor.email}</td>
                    <td>{proctor.block || 'Unassigned'}</td>
                    <td>
                      <span className={`badge ${proctor.status === 'Active' ? 'bg-success' : 'bg-secondary'}`}>
                        {proctor.status || 'Active'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-2" onClick={() => openModal('editProctor', proctor)}>
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => openModal('deleteProctor', proctor)}>
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderComplaints = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Complaints & Requests</h3>
        </div>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Student</th>
                  <th>Issue</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map(complaint => (
                  <tr key={complaint.id}>
                    <td>{complaint.id}</td>
                    <td>{complaint.student}</td>
                    <td>{complaint.issue}</td>
                    <td>
                      <span className={`badge ${complaint.status === 'Resolved' ? 'bg-success' : complaint.status === 'In Progress' ? 'bg-warning' : 'bg-danger'}`}>
                        {complaint.status}
                      </span>
                    </td>
                    <td>{complaint.date}</td>
                    <td>
                      {!complaint.checkOut && (
                        <button className="btn btn-sm btn-outline-success" onClick={() => openModal('checkOutVisitor', complaint)}>
                          <i className="bi bi-box-arrow-right"></i> Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVisitors = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Visitor Management</h3>
        </div>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>ID</th>
                  <th>Visitor Name</th>
                  <th>Student</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {(visitors || []).map(visitor => (
                  <tr key={visitor.id}>
                    <td>{visitor.id}</td>
                    <td>{visitor.name}</td>
                    <td>{visitor.student}</td>
                    <td>{visitor.checkIn}</td>
                    <td>{visitor.checkOut || 'Not checked out'}</td>
                    <td>
                      {!visitor.checkOut && (
                        <button className="btn btn-sm btn-outline-success" onClick={() => openModal('checkOutVisitor', visitor)}>
                          <i className="bi bi-box-arrow-right"></i> Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSecurity = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Security Monitoring</h3>
        </div>
      </div>
      <div className="row g-4">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="mb-0">Recent Activity</h5>
            </div>
            <div className="card-body">
              <div className="list-group list-group-flush">
                <div className="list-group-item">
                  <div className="d-flex w-100 justify-content-between">
                    <h6 className="mb-1">Visitor Check-in</h6>
                    <small>2 hours ago</small>
                  </div>
                  <p className="mb-1">John Doe checked in visitor Parent A</p>
                </div>
                <div className="list-group-item">
                  <div className="d-flex w-100 justify-content-between">
                    <h6 className="mb-1">Security Alert</h6>
                    <small>4 hours ago</small>
                  </div>
                  <p className="mb-1">Unauthorized access attempt in Block B</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-light">
              <h5 className="mb-0">Security Status</h5>
            </div>
            <div className="card-body">
              <div className="row g-3">
                <div className="col-6">
                  <div className="text-center">
                    <div className="display-4 text-success mb-2">
                      <i className="bi bi-shield-check"></i>
                    </div>
                    <h6>All Systems</h6>
                    <span className="badge bg-success">Secure</span>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-center">
                    <div className="display-4 text-info mb-2">
                      <i className="bi bi-camera"></i>
                    </div>
                    <h6>Cameras</h6>
                    <span className="badge bg-info">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnnouncements = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Announcements</h3>
        </div>
        <button className="btn btn-primary" onClick={() => openModal('addAnnouncement')}>
          <i className="bi bi-plus-circle me-2"></i>Add Announcement
        </button>
      </div>
      <div className="row g-4">
        {announcementsLoading ? (
          <div className="col-12">
            <div className="alert alert-secondary">Loading announcements...</div>
          </div>
        ) : announcementsError ? (
          <div className="col-12">
            <div className="alert alert-danger">{announcementsError}</div>
          </div>
        ) : announcements?.length > 0 ? (
          announcements.map(announcement => (
            <div key={announcement.id} className="col-md-6 col-lg-4">
              <div className="card h-100 border-0 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{announcement.title}</h5>
                  <p className="card-text">{announcement.content}</p>
                  <small className="text-muted">Posted on {announcement.date}</small>
                  <div className="mt-3">
                    <button className="btn btn-outline-primary btn-sm me-2" onClick={() => openModal('editAnnouncement', announcement)}>
                      <i className="bi bi-pencil me-1"></i>Edit
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => openModal('deleteAnnouncement', announcement)}>
                      <i className="bi bi-trash me-1"></i>Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-12">
            <div className="alert alert-info">No announcements available yet.</div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStudentApprovals = () => (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="d-flex align-items-center">
          <button className="btn btn-secondary me-3" onClick={() => setActiveSection('dashboard')}>
            <i className="bi bi-arrow-left me-1"></i>Back
          </button>
          <h3 className="mb-0">Student Approvals</h3>
        </div>
        <button
          className="btn btn-primary"
          onClick={fetchPendingStudents}
          disabled={pendingStudentsLoading}
        >
          {pendingStudentsLoading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Loading...
            </>
          ) : (
            <>
              <i className="bi bi-arrow-clockwise me-2"></i>
              Refresh
            </>
          )}
        </button>
      </div>

      {pendingStudentsError && (
        <div className="alert alert-danger">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {pendingStudentsError}
        </div>
      )}

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          {pendingStudentsLoading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2 text-muted">Loading pending students...</p>
            </div>
          ) : !pendingStudents || pendingStudents.length === 0 ? (
            <div className="text-center py-5">
              <i className="bi bi-check-circle display-4 text-success mb-3"></i>
              <h5 className="text-muted">No pending approvals</h5>
              <p className="text-muted">All student registrations have been processed.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Year</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingStudents.map(student => (
                    <tr key={student.id}>
                      <td>{student.username || student.id}</td>
                      <td>{student.fullname || student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.department || 'N/A'}</td>
                      <td>{student.year || 'N/A'}</td>
                      <td>
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => approveStudent(student.id)}
                        >
                          <i className="bi bi-check-circle me-1"></i>
                          Approve
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return renderOverview();
      case 'student-approvals':
        return renderStudentApprovals();
      case 'students':
        return renderStudents();
      case 'rooms':
        return renderRoomAllocation();
      case 'proctors':
        return renderProctorManagement();
      case 'complaints':
        return renderComplaintSystem();
      case 'announcements':
        return renderAnnouncements();
      case 'notifications':
        return renderNotifications();
      default:
        return renderOverview();
    }
  };

  const renderOverview = () => (
    <div className="dashboard-overview">
      <div className="stats-grid">
        <div className="stat-card total-students">
          <div className="stat-icon">
            <i className="bi bi-people"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.totalStudents ?? 0}</h3>
            <p>Total Students</p>
          </div>
        </div>

        <div className="stat-card available-rooms">
          <div className="stat-icon">
            <i className="bi bi-house-door"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.availableRooms ?? 0}</h3>
            <p>Available Rooms</p>
          </div>
        </div>

        <div className="stat-card pending-requests">
          <div className="stat-icon">
            <i className="bi bi-clock"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.pendingRequests ?? 0}</h3>
            <p>Pending Requests</p>
          </div>
        </div>

        <div className="stat-card occupied-rooms">
          <div className="stat-icon">
            <i className="bi bi-check-circle"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.occupiedRooms ?? 0}</h3>
            <p>Occupied Rooms</p>
          </div>
        </div>

        <div className="stat-card total-proctors">
          <div className="stat-icon">
            <i className="bi bi-person-badge"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.totalProctors ?? 0}</h3>
            <p>Total Proctors</p>
          </div>
        </div>

        <div className="stat-card complaints">
          <div className="stat-icon">
            <i className="bi bi-exclamation-triangle"></i>
          </div>
          <div className="stat-content">
            <h3>{stats.complaints ?? 0}</h3>
            <p>Active Complaints</p>
          </div>
        </div>
      </div>

      {/* Data Visualization Charts */}
      <div className="charts-section">
        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Room Occupancy Overview</h3>
            <div className="chart-legend">
              <div className="legend-item">
                <div className="legend-color" style={{ background: 'var(--status-green)' }}></div>
                <span>Occupied</span>
              </div>
              <div className="legend-item">
                <div className="legend-color" style={{ background: 'var(--status-yellow)' }}></div>
                <span>Available</span>
              </div>
            </div>
          </div>
          <div className="chart-container">
            <div className="bar-chart">
              {stats.totalRooms > 0 ? (
                <>
                  <div className="bar" style={{ height: `${(stats.occupiedRooms / stats.totalRooms) * 100}%` }}>
                    <div className="bar-label">Occupied</div>
                    <div className="bar-value">{stats.occupiedRooms}</div>
                  </div>
                  <div className="bar" style={{ height: `${(stats.availableRooms / stats.totalRooms) * 100}%` }}>
                    <div className="bar-label">Available</div>
                    <div className="bar-value">{stats.availableRooms}</div>
                  </div>
                </>
              ) : (
                <div className="no-data">No rooms data available</div>
              )}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3 className="chart-title">Student Status Distribution</h3>
          </div>
          <div className="chart-container">
            <div className="pie-chart">
              {stats.totalStudents > 0 ? (
                <>
                  <div className="pie-container">
                    <div className="pie-segment" style={{
                      background: `conic-gradient(
                        var(--status-green) 0% ${(stats.totalStudents - stats.pendingRequests - stats.unassignedStudents) / stats.totalStudents * 100}%,
                        var(--status-yellow) ${(stats.totalStudents - stats.pendingRequests - stats.unassignedStudents) / stats.totalStudents * 100}% ${(stats.totalStudents - stats.pendingRequests - stats.unassignedStudents) / stats.totalStudents * 100 + stats.pendingRequests / stats.totalStudents * 100}%,
                        var(--status-red) ${(stats.totalStudents - stats.pendingRequests - stats.unassignedStudents) / stats.totalStudents * 100 + stats.pendingRequests / stats.totalStudents * 100}% 100%)`,
                      transform: 'rotate(0deg)'
                    }}></div>
                    <div className="pie-center">
                      <div>{stats.totalStudents}</div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>Total</div>
                    </div>
                  </div>
                  <div className="legend">
                    <div className="legend-item">
                      <div className="legend-color" style={{ background: 'var(--status-green)' }}></div>
                      <span>Active ({Math.round((stats.totalStudents - stats.pendingRequests - stats.unassignedStudents) / stats.totalStudents * 100)}%)</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color" style={{ background: 'var(--status-yellow)' }}></div>
                      <span>Pending ({Math.round(stats.pendingRequests / stats.totalStudents * 100)}%)</span>
                    </div>
                    <div className="legend-item">
                      <div className="legend-color" style={{ background: 'var(--status-red)' }}></div>
                      <span>Unassigned ({Math.round(stats.unassignedStudents / stats.totalStudents * 100)}%)</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="no-data">No student data available</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="data-table-container">
        <div className="table-header">
          <h4>Recent Student Registrations</h4>
          <div className="table-actions">
            <input
              type="text"
              placeholder="Search students..."
              value={recentSearchTerm}
              onChange={(e) => setRecentSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>ID</th>
                <th>Email</th>
                <th>Room</th>
                <th>Status</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {students.slice(0, 8).map(student => (
                <tr key={student.id}>
                  <td>{student.fullname}</td>
                  <td>{student.id}</td>
                  <td>{student.email}</td>
                  <td>{student.room ?? 'Not Assigned'}</td>
                  <td>
                    <span className={`status-badge ${student.status?.toLowerCase() || 'active'}`}>
                      {student.status || 'Active'}
                    </span>
                  </td>
                  <td>{student.registration_date ? new Date(student.registration_date).toLocaleDateString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderStudentManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <h4>Student Management</h4>
        <button className="btn-primary" onClick={() => openModal('addStudent')}>
          <i className="bi bi-plus"></i> Add Student
        </button>
      </div>
      <div className="data-table-container">
        <div className="table-header">
          <h5>All Students</h5>
          <div className="table-actions">
            <input
              type="text"
              placeholder="Search students..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="data-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>ID</th>
                <th>Email</th>
                <th>Room</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map(student => (
                <tr key={student.id}>
                  <td>{student.fullname}</td>
                  <td>{student.username}</td>
                  <td>{student.email}</td>
                  <td>{student.room || 'Not Assigned'}</td>
                  <td>
                    <span className={`status-badge ${student.status?.toLowerCase() || 'active'}`}>
                      {student.status || 'Active'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon edit"
                        onClick={() => openModal('editStudent', student)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn-icon delete"
                        onClick={() => openModal('deleteStudent', student)}
                        title="Delete"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderRoomAllocation = () => (
    <div className="management-section">
      <div className="section-header">
        <h4>Room Allocation</h4>
        <button className="btn-primary" onClick={() => openModal('addBlock')}>
          <i className="bi bi-plus"></i> Add Block
        </button>
      </div>
      <p>Room allocation functionality will be implemented here.</p>
    </div>
  );

  const renderProctorManagement = () => (
    <div className="management-section">
      <div className="section-header">
        <h4>Proctor Management</h4>
        <button className="btn-primary" onClick={() => openModal('addProctor')}>
          <i className="bi bi-plus"></i> Add Proctor
        </button>
      </div>
      <p>Proctor management functionality will be implemented here.</p>
    </div>
  );

  const renderComplaintSystem = () => (
    <div className="management-section">
      <div className="section-header">
        <h4>Complaint System</h4>
      </div>
      <p>Complaint system functionality will be implemented here.</p>
    </div>
  );

  const renderModals = () => {
    if (!showModal) return null;

    return (
      <div className="modal-overlay" onClick={closeModal}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h5 className="modal-title">
              {modalType === 'addStudent' && 'Add New Student'}
              {modalType === 'editStudent' && 'Edit Student'}
              {modalType === 'deleteStudent' && 'Delete Student'}
              {modalType === 'addProctor' && 'Add New Proctor'}
              {modalType === 'editProctor' && 'Edit Proctor'}
              {modalType === 'deleteProctor' && 'Delete Proctor'}
              {modalType === 'addAnnouncement' && 'Add Announcement'}
              {modalType === 'editAnnouncement' && 'Edit Announcement'}
              {modalType === 'deleteAnnouncement' && 'Delete Announcement'}
            </h5>
            <button type="button" className="btn-close" onClick={closeModal}></button>
          </div>
          <div className="modal-body">
            {modalType === 'deleteStudent' && currentItem && (
              <div>
                <p>Are you sure you want to delete student <strong>{currentItem.fullname}</strong>?</p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
            )}
            {modalType === 'deleteProctor' && currentItem && (
              <div>
                <p>Are you sure you want to delete proctor <strong>{currentItem.name}</strong>?</p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
            )}
            {modalType === 'deleteAnnouncement' && currentItem && (
              <div>
                <p>Are you sure you want to delete announcement <strong>"{currentItem.title}"</strong>?</p>
                <p className="text-muted">This action cannot be undone.</p>
              </div>
            )}
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={closeModal}>Cancel</button>
            <button
              type="button"
              className={`btn ${modalType.includes('delete') ? 'btn-danger' : 'btn-primary'}`}
              onClick={handleModalConfirm}
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : (modalType.includes('delete') ? 'Delete' : 'Save')}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="admin-dashboard" style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header flex items-center justify-between border-b border-slate-800 px-4 py-4">
          <h4 className="mb-0 text-lg font-semibold">MAU Dormitory</h4>
          <button
            className="toggle-btn inline-flex items-center justify-center rounded-full border border-slate-700 p-2 text-slate-200 transition hover:bg-slate-800"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label="Toggle sidebar"
          >
            <i className={`bi ${sidebarCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'}`}></i>
          </button>
        </div>
        <nav className="nav-menu mt-6 space-y-2 px-2">
          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              <i className="bi bi-house-door"></i>
              <span>Dashboard</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'student-approvals' ? 'active' : ''}`}
              onClick={() => setActiveSection('student-approvals')}
            >
              <i className="bi bi-check-circle"></i>
              <span>Student Approvals</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'students' ? 'active' : ''}`}
              onClick={() => setActiveSection('students')}
            >
              <i className="bi bi-people"></i>
              <span>Student Management</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'rooms' ? 'active' : ''}`}
              onClick={() => setActiveSection('rooms')}
            >
              <i className="bi bi-door-open"></i>
              <span>Room Allocation</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'proctors' ? 'active' : ''}`}
              onClick={() => setActiveSection('proctors')}
            >
              <i className="bi bi-person-badge"></i>
              <span>Proctor Management</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'complaints' ? 'active' : ''}`}
              onClick={() => setActiveSection('complaints')}
            >
              <i className="bi bi-chat-dots"></i>
              <span>Complaint System</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'announcements' ? 'active' : ''}`}
              onClick={() => setActiveSection('announcements')}
            >
              <i className="bi bi-megaphone"></i>
              <span>Announcements</span>
            </button>
          </div>

          <div className="nav-item">
            <button
              className={`nav-link flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${activeSection === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveSection('notifications')}
            >
              <i className="bi bi-bell"></i>
              <span>Notifications</span>
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ marginLeft: '280px', flex: '1', display: 'flex', flexDirection: 'column' }}>
        <div className="content-wrapper" style={{ flex: '1', padding: '30px' }}>
          {renderContent()}
        </div>

        <footer className="dashboard-footer" style={{ marginTop: 'auto', borderTop: '1px solid #374151', padding: '1rem 1.5rem', fontSize: '0.875rem', color: '#9ca3af' }}>
          <div className="max-w-7xl mx-auto">MAU Dormitory Admin Panel</div>
        </footer>
      </main>

      {/* Mobile Overlay */}
      {mobileSidebarOpen && (
        <div
          className="mobile-overlay active"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Modal for forms */}
      {renderModals()}
    </div>
  );
};

export default AdminDashboard;
