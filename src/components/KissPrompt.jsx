import React from 'react';

export default function KissPrompt({ fromName, suffix, onNotNow, onAcceptKiss }) {
  return (
    <div className="kiss-prompt-bar" role="region" aria-label="Kiss prompt">
      <span className="kiss-prompt-text">
        {fromName} {suffix || 'wants to kiss you'}
      </span>
      <div className="kiss-prompt-actions">
        <button type="button" className="kiss-btn-secondary" onClick={onNotNow}>
          Not now
        </button>
        <button type="button" className="kiss-btn-primary" onClick={onAcceptKiss}>
          Yes
        </button>
      </div>
    </div>
  );
}
