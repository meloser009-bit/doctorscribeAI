import React from 'react';

export default function SummaryCard({ summary, soapNote }) {
  return (
    <div className="summary-card-container">
      <h3 className="card-title">LIVE CLINICAL SUMMARY</h3>
      <p className="summary-text">{summary || "Awaiting intake data..."}</p>

      {soapNote && (
        <div className="soap-note-box">
          <h4 className="soap-title">★ COMPILED SOAP DOCUMENTATION</h4>
          
          <div className="soap-section">
            <span className="soap-label">[S]ubjective:</span> 
            <span className="soap-content">
              {soapNote.subjective || soapNote.S || soapNote.s || "No subjective data compiled."}
            </span>
          </div>
          
          <div className="soap-section">
            <span className="soap-label">[O]bjective:</span> 
            <span className="soap-content">
              {soapNote.objective || soapNote.O || soapNote.o || "No objective data compiled."}
            </span>
          </div>
          
          <div className="soap-section">
            <span className="soap-label">[A]ssessment:</span> 
            <span className="soap-content">
              {soapNote.assessment || soapNote.A || soapNote.a || "No assessment data compiled."}
            </span>
          </div>
          
          <div className="soap-section">
            <span className="soap-label">[P]lan:</span> 
            <span className="soap-content">
              {soapNote.plan || soapNote.P || soapNote.p || "No treatment plan compiled."}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}