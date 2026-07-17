import React, { useState } from 'react';
import './LoginScreen.css';

export default function LoginScreen({ onLoginSuccess }) {
  const [patientName, setPatientName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLoginSuccess(patientName.trim() ? patientName.trim() : "Anonymous Patient");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2 className="login-title">Doctor's Scribe</h2>
          <p className="login-subtitle">AI-Powered Intake & Documentation Prototype</p>
        </div>
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label">Patient Name or Case ID (Optional)</label>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="form-input"
              placeholder="Enter your name "
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block">
            Launch Case Session
          </button>
          <button type="button" onClick={() => onLoginSuccess("Guest Session")} className="btn btn-secondary-outline btn-block">
            Skip Straight to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}