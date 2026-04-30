import React, { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './register.css';
import { API_ENDPOINTS } from '../../utils/api';

const Register = ({ onNavigate }) => {
  // 1. ስቴቶች (States) የግድ እዚህ ፋንክሽን ውስጥ መሆን አለባቸው
  const [alertInfo, setAlertInfo] = useState({ show: false, message: '', type: '' });
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    email: '',
    phone: '',
    sex: 'Male',
    college: '',
    department: '',
    year: '1',
    levels: { undergraduate: false, postgraduate: false, other: false },
    password: '',
    confirmPassword: ''
  });

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);

  // 2. መልዕክት ማሳያ ፋንክሽን
  const showAlert = (msg, type) => {
    setAlertInfo({ show: true, message: msg, type: type });
    setTimeout(() => setAlertInfo({ show: false, message: '', type: '' }), 4000);
  };

  const colleges = {
    'Collage of  Computing and informatics': ['information technology', 'computer science', 'Software Engineering'],
    'collge of Agriculture and natural resources': ['Agricultural Economics', 'Animal science', 'Plant science', 'Forestry', 'Others'],
    'college of Natural and Computational sciences': ['Chemistry', 'Biology', 'Physics', 'Statistics', 'Others'],
    'college of social science and humanities': ['Amharic', 'English', 'History', 'Geography', 'Others'],
    'college of business and economics': ['Accounting', 'Economics', 'Management', 'Others'],
    'college of law': ['Law', 'Others']
  };

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    if (name.startsWith('levels.')) {
      const key = name.split('.')[1];
      setFormData(prev => ({ ...prev, levels: { ...prev.levels, [key]: checked } }));
    } else {
      setFormData({ ...formData, [name]: value });
    }
    if (name === 'college') {
      setDepartments(colleges[value] || []);
      setFormData(prev => ({ ...prev, department: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    const selectedLevels = Object.keys(formData.levels).filter(l => formData.levels[l]);
    const missingFields = [];

    if (!formData.fullName.trim()) missingFields.push('Name');
    if (!formData.username.trim()) missingFields.push('Student ID');
    if (!formData.email.trim()) missingFields.push('Email');
    if (!formData.phone.trim()) missingFields.push('Phone');
    if (!formData.sex.trim()) missingFields.push('Sex');
    if (!formData.college.trim()) missingFields.push('College');
    if (!formData.department.trim()) missingFields.push('Department');
    if (!selectedLevels.length) missingFields.push('Academic Level');
    if (!formData.password.trim()) missingFields.push('Password');

    let errorMessage = '';
    if (missingFields.length > 1) {
      errorMessage = 'All fields are required';
    } else if (missingFields.length === 1) {
      const field = missingFields[0];
      errorMessage = `Please fill ${field}`;
      if (field === 'Email') errorMessage = 'Please fill Email address';
      if (field === 'Student ID') errorMessage = 'Please fill Student ID';
    } else if (!formData.email.includes('@')) {
      errorMessage = 'Please enter a valid email address';
    } else if (!/^[0-9+\s()-]{7,}$/.test(formData.phone.trim())) {
      errorMessage = 'Please enter a valid phone number';
    }

    if (errorMessage) {
      setLoading(false);
      showAlert(errorMessage, 'danger');
      return;
    }

    const payload = {
      fullname: formData.fullName,
      username: formData.username,
      email: formData.email,
      phone: formData.phone,
      sex: formData.sex,
      college: formData.college,
      department: formData.department,
      year: formData.year,
      level: selectedLevels.join(','),
      password: formData.password
    };

    fetch(API_ENDPOINTS.REGISTER_STUDENT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(res => res.json())
    .then(data => {
      setLoading(false);
      if (data.success) { 
        // በ alert() ፋንታshowAlert እንጠቀማለን
        showAlert(data.message, 'success'); 
        setTimeout(() => onNavigate('login'), 2500); 
      }
      else { 
        showAlert(data.error || "ምዝገባው አልተሳካም", 'danger'); 
      }
    })
    .catch(() => { 
      setLoading(false); 
      showAlert("ከBackend ጋር መገናኘት አልተቻለም። XAMPP ክፍት መሆኑን ያረጋግጡ!", 'danger'); 
    });
  };

  return (
    <div className="register-page">
      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>

      <div className="container d-flex justify-content-center">
        <div className="col-lg-10 col-xl-9 register-card">
          <div className="card shadow-lg border-0">
            <div className="card-body p-4 p-md-5">
              <h2 className="card-title text-center mb-4 fw-bold">Create an Account</h2>

              {/* 3. Pop-up መልዕክት እዚህ ጋር ይታያል */}
              {alertInfo.show && alertInfo.type === 'success' && (
                <div className="success-popup-overlay">
                  <div className="success-popup">
                    <div className="success-popup-icon">
                      <span>✓</span>
                    </div>
                    <h3>Registration Successful</h3>
                    <p>{alertInfo.message || 'Your account has been created successfully.'}</p>
                    <button type="button" className="btn success-popup-btn" onClick={() => onNavigate('login')}>
                      Go to Login
                    </button>
                  </div>
                </div>
              )}
              {alertInfo.show && alertInfo.type !== 'success' && (
                <div className="error-popup-overlay">
                  <div className="error-popup">
                    <div className="error-popup-icon">
                      <span>✕</span>
                    </div>
                    <h3>Registration Error</h3>
                    <p>{alertInfo.message}</p>
                    <button type="button" className="btn error-popup-btn" onClick={() => setAlertInfo({ ...alertInfo, show: false })}>
                      Try Again
                    </button>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="row g-4">
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Full Name</label>
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} className="form-control" placeholder="Enter full name" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Student ID</label>
                    <input type="text" name="username" value={formData.username} onChange={handleChange} className="form-control" placeholder="Enter student ID" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-control" placeholder="example@mail.com" />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Phone (+251...)</label>
                    <input type="text" name="phone" value={formData.phone} onChange={handleChange} className="form-control" placeholder="+251..." />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">Sex</label>
                    <select name="sex" value={formData.sex} onChange={handleChange} className="form-select">
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">College</label>
                    <select name="college" value={formData.college} onChange={handleChange} className="form-select">
                      <option value="">Select College</option>
                      {Object.keys(colleges).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <label className="form-label fw-semibold">Department</label>
                    <select name="department" value={formData.department} onChange={handleChange} className="form-select" disabled={!formData.college}>
                      <option value="">Select Dept</option>
                      {departments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Academic Level</label>
                    <div className="d-flex gap-3 mt-2">
                      <div className="form-check"><input type="checkbox" name="levels.undergraduate" checked={formData.levels.undergraduate} onChange={handleChange} className="form-check-input" /> Undergraduate</div>
                      <div className="form-check"><input type="checkbox" name="levels.postgraduate" checked={formData.levels.postgraduate} onChange={handleChange} className="form-check-input" /> Postgraduate</div>
                    </div>
                  </div>
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Password</label>
                    <input type="password" name="password" value={formData.password} onChange={handleChange} className="form-control" />
                  </div>
                </div>

                <div className="d-grid mt-5">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                    {loading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Processing...
                      </>
                    ) : 'Create Account'}
                  </button>
                </div>
              </form>

              <div className="text-center mt-4">
                <p>Already have an account? <button onClick={() => onNavigate('login')} className="btn btn-link p-0 text-decoration-none">Login here</button></p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;