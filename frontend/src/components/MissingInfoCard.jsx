import React from 'react';

export default function MissingInfoCard({ list }) {
  return (
    <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)', height: '100%' }}>
      <h3 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px' }}>Missing Information</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {list.length === 0 ? (
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>Intake metrics complete</span>
        ) : (
          list.map((item, i) => (
            <label key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-main)' }}>
              <input type="checkbox" disabled checked={false} style={{ accentColor: 'var(--accent-blue)' }} />
              {item}
            </label>
          ))
        )}
      </div>
    </div>
  );
}