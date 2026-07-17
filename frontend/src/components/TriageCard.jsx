import React from 'react';

export default function TriageCard({ priority }) {
  // 🛡️ Safe check: if priority is missing or null, default to 'Routine'
  const currentPriority = priority ? String(priority).trim() : 'Routine';

  const getBadgeStyle = () => {
    // Case-insensitive comparisons to keep UI classes from breaking
    const lowerPriority = currentPriority.toLowerCase();
    
    if (lowerPriority === 'urgent') {
      return { backgroundColor: '#fff1f2', color: 'var(--color-urgent)', borderColor: '#fecaca' };
    }
    if (lowerPriority === 'priority') {
      return { backgroundColor: '#fffbeb', color: 'var(--color-priority)', borderColor: '#fde68a' };
    }
    // Default fallback styling for 'Routine'
    return { backgroundColor: '#f8fafc', color: 'var(--color-routine)', borderColor: 'var(--border-color)' };
  };

  return (
    <div style={{ background: 'var(--bg-card)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
      <h3 style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
        Triage Level
      </h3>
      <div style={{ ...getBadgeStyle(), display: 'inline-flex', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, border: '1px solid' }}>
        ● {currentPriority.toUpperCase()}
      </div>
    </div>
  );
}