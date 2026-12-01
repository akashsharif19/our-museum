import React from 'react';
import { X, Upload } from 'lucide-react';

export default function PhotoLightbox({ item, onClose, onReplacePhoto }) {
  if (!item) return null;

  const isPlaque = item.type === 'plaque';

  return (
    <div className="lightbox-backdrop" onClick={onClose}>
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lightbox-close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>

        {isPlaque ? (
          <div className="plaque-modal-body">
            <span className="plaque-kicker">CURATOR&apos;S NOTE</span>
            <h2 className="plaque-modal-title">{item.title}</h2>
            <div className="plaque-divider" />
            <p className="plaque-modal-text">{item.text}</p>
            <p className="plaque-modal-sign">— {item.fromName}</p>
          </div>
        ) : (
          <div className="exhibit-modal-body">
            {item.customImage ? (
              <div className="exhibit-img-frame">
                <img src={item.customImage} alt={item.title} />
              </div>
            ) : (
              <div className="exhibit-art-badge">
                <span>Museum Exhibit • {item.date}</span>
              </div>
            )}
            <div className="exhibit-meta">
              <span className="exhibit-date">{item.date}</span>
              <h2 className="exhibit-title">{item.title}</h2>
              <p className="exhibit-caption">{item.caption}</p>
              <label className="exhibit-upload-btn">
                <Upload size={14} />
                <span>{item.customImage ? 'Replace this photo' : 'Upload your own photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && onReplacePhoto) onReplacePhoto(item.id, file);
                  }}
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
