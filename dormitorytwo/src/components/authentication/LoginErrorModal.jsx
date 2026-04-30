import React, { useEffect } from 'react';
import './LoginErrorModal.css';

const LoginErrorModal = ({ errorMessage, onTryAgain, onClose }) => {
  useEffect(() => {
    // Auto-close after 5 seconds if no interaction
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="login-error-modal-overlay">
      <div className="login-error-modal">
        <div className="error-icon-container">
          <div className="error-icon">
            <svg
              className="error-x"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 52 52"
            >
              <circle
                className="error-circle"
                cx="26"
                cy="26"
                r="25"
                fill="none"
              />
              <path
                className="error-cross"
                fill="none"
                d="m16 16 20 20m0-20-20 20"
              />
            </svg>
          </div>
        </div>

        <div className="error-content">
          <h1 className="error-heading">Login Failed</h1>
          <p className="error-message">
            {errorMessage || 'Please check your credentials and try again.'}
          </p>
        </div>

        <div className="error-actions">
          <button
            className="try-again-btn"
            onClick={onTryAgain}
            autoFocus
          >
            Try Again
          </button>
          <button
            className="cancel-btn"
            onClick={onClose}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default LoginErrorModal;