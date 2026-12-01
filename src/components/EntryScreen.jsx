import React from 'react';
import { Maximize2, SlidersHorizontal } from 'lucide-react';

export default function EntryScreen({ config, onEnter, onEnterFullscreen, onOpenCustomize }) {
  return (
    <div className="entry-overlay">
      <div className="entry-topbar">
        <button
          type="button"
          className="ghost-pill-btn"
          onClick={onOpenCustomize}
          title="Personalize names, photos, and surprise"
        >
          <SlidersHorizontal size={15} />
          <span>Customize</span>
        </button>
      </div>

      <div className="entry-card">
        <h1 className="entry-title">{config.museumTitle || 'Our Museum'}</h1>
        <p className="entry-subtitle">
          <span className="entry-label">From</span>{' '}
          <strong className="entry-name">{config.fromName}</strong>
          <span className="entry-spacer" />
          <span className="entry-label">To</span>{' '}
          <strong className="entry-name">{config.toName}</strong>
        </p>

        <button type="button" className="entry-enter-btn" onClick={onEnter}>
          Enter
        </button>

        <button type="button" className="entry-fs-btn" onClick={onEnterFullscreen}>
          <Maximize2 size={14} />
          <span>Open in full screen</span>
        </button>
      </div>
    </div>
  );
}
