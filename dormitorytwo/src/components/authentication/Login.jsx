import React, { useState } from 'react';
import './login.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { loginUser, handleApiError } from '../../utils/api';
import LoginErrorModal from './LoginErrorModal';

const Login = ({ onNavigate, onLoginSuccess }) => {
  const [formData, setFormData] = useState({
    identifier: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.identifier) {
      newErrors.identifier = 'Email, username or ID is required';
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setLoading(true);

    try {
      const response = await loginUser({
        identifier: formData.identifier,
        password: formData.password
      });

      // Parse response if it's a string
      let data = response.data;
      if (typeof data === 'string') {
        // Remove BOM if present
        data = data.replace(/^\uFEFF/, '');
        try {
          data = JSON.parse(data);
        } catch (e) {
          console.error('Failed to parse response:', e);
          setErrorMessage('Invalid response from server');
          setShowErrorModal(true);
          return;
        }
      }

      if (data?.success) {
        onLoginSuccess?.(data.user);
      } else {
        setErrorMessage(data?.error || 'Login failed: Invalid credentials');
        setShowErrorModal(true);
      }
    } catch (error) {
      console.error('Login request failed:', error);
      setErrorMessage(handleApiError(error));
      setShowErrorModal(true);
    } finally {
      setLoading(false);
    }
  };

  const handleErrorModalClose = () => {
    setShowErrorModal(false);
    setErrorMessage('');
  };

  const handleTryAgain = () => {
    setShowErrorModal(false);
    setErrorMessage('');
    // Optionally clear the form or focus on first field
    document.getElementById('identifier')?.focus();
  };

  return (
    <div className="login">
      <div className="login-container">
        <div className="login-header">
          <h2>Welcome Back!</h2>
          <p>Sign in to access your dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="identifier">Email, Username or ID</label>
            <input
              type="text"
              id="identifier"
              name="identifier"
              placeholder="Enter your email, username or ID"
              value={formData.identifier}
              onChange={handleChange}
              className={errors.identifier ? 'error' : ''}
            />
            {errors.identifier && <span className="error-message">{errors.identifier}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'error' : ''}
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="forgot-password">
            <button 
              type="button" 
              className="link-btn"
              onClick={() => onNavigate && onNavigate('forgot_password')}
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Signing In...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {errors.general && (
            <div className="alert alert-danger mt-3" role="alert">
              {errors.general}
            </div>
          )}
        </form>

        <div className="login-footer">
          <p>If you don't have an account, please register.</p>
          <button
            type="button"
            className="link-btn"
            onClick={() => onNavigate && onNavigate('register')}
          >
            Register here
          </button>
        </div>
      </div>

      {/* Login Error Modal */}
      {showErrorModal && (
        <LoginErrorModal
          errorMessage={errorMessage}
          onTryAgain={handleTryAgain}
          onClose={handleErrorModalClose}
        />
      )}
    </div>
  );
};

export default Login;