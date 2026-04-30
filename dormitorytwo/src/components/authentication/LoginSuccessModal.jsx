import React, { useEffect } from 'react';
import './LoginSuccessModal.css';

const LoginSuccessModal = ({ user, onClose }) => {
  useEffect(() => {
    // Auto-close after 3 seconds
    const timer = setTimeout(() => {
      onClose();
    }, 3000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="login-success-modal-overlay">
      <div className="login-success-modal">
        <div className="success-icon-container">
          <div className="success-icon">
            <svg
              className="checkmark"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 52 52"
            >
              <circle
                className="checkmark-circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />
              <path
                className="checkmark-check"
                fill="none"
                d="m14.1 27.2l7.1 7.2 16.7-16.8"
              />
            </svg>
          </div>
        </div>

        <div className="success-content">
          <h1 className="welcome-heading">Welcome Back!</h1>
          <p className="user-greeting">
            Hello, <span className="user-name">{user?.fullname || user?.username || 'User'}</span>
          </p>
          <p className="success-message">
            You have successfully logged in to your dashboard.
          </p>
        </div>

        <div className="success-actions">
          <button
            className="continue-btn"
            onClick={onClose}
            autoFocus
          >
            Continue to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginSuccessModal;