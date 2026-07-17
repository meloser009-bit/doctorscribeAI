import React from 'react';

export default function SymptomsCard({ symptoms }) {
  return (
    <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
      <h3 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>Extracted Symptoms</h3>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {symptoms.length === 0 ? (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>None captured</span>
        ) : (
          symptoms.map((symptom, i) => (
            <span key={i} style={{ background: '#eff6ff', color: 'var(--accent-blue)', border: '1px solid #bfdbfe', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 500 }}>
              {symptom} ✓
            </span>
          ))
        )}
      </div>
    </div>
  );
}