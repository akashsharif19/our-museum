import React, { useState } from 'react';
import { X, Upload, Trash2, Link2, RotateCcw, Check } from 'lucide-react';
import { buildShareableUrl } from '../data/defaultConfig';

export default function CustomizeDrawer({
  open,
  config,
  onChangeConfig,
  onUploadExhibitImage,
  onReset,
  onClose,
}) {
  const [tab, setTab] = useState('story');
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const updateField = (key, value) => {
    onChangeConfig({ ...config, [key]: value });
  };

  const updateAvatar = (who, key, value) => {
    onChangeConfig({
      ...config,
      [who]: {
        ...config[who],
        [key]: value,
      },
    });
  };

  const updateExhibitMeta = (id, key, value) => {
    onChangeConfig({
      ...config,
      exhibits: config.exhibits.map((ex) => (ex.id === id ? { ...ex, [key]: value } : ex)),
    });
  };

  const handleCopyShareLink = async () => {
    const url = buildShareableUrl(config);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copy your personalized museum link:', url);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Customize Museum</h2>
            <p className="drawer-subtitle">Personalize names, photos, avatars &amp; surprise</p>
          </div>
          <button type="button" className="drawer-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-tabs">
          <button
            type="button"
            className={`drawer-tab ${tab === 'story' ? 'active' : ''}`}
            onClick={() => setTab('story')}
          >
            Names &amp; Surprise
          </button>
          <button
            type="button"
            className={`drawer-tab ${tab === 'photos' ? 'active' : ''}`}
            onClick={() => setTab('photos')}
          >
            Photos ({config.exhibits.length})
          </button>
          <button
            type="button"
            className={`drawer-tab ${tab === 'avatars' ? 'active' : ''}`}
            onClick={() => setTab('avatars')}
          >
            Avatars
          </button>
        </div>

        <div className="drawer-body">
          {tab === 'story' && (
            <div className="drawer-section">
              <div className="field-row">
                <label className="field">
                  <span>From (Sender)</span>
                  <input
                    type="text"
                    value={config.fromName}
                    onChange={(e) => updateField('fromName', e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>To (Receiver)</span>
                  <input
                    type="text"
                    value={config.toName}
                    onChange={(e) => updateField('toName', e.target.value)}
                  />
                </label>
              </div>

              <label className="field">
                <span>Museum Title</span>
                <input
                  type="text"
                  value={config.museumTitle}
                  onChange={(e) => updateField('museumTitle', e.target.value)}
                />
              </label>

              <label className="field">
                <span>Pedestal Plaque Heading</span>
                <input
                  type="text"
                  value={config.plaqueTitle}
                  onChange={(e) => updateField('plaqueTitle', e.target.value)}
                />
              </label>

              <label className="field">
                <span>Pedestal Love Letter</span>
                <textarea
                  rows={3}
                  value={config.plaqueText}
                  onChange={(e) => updateField('plaqueText', e.target.value)}
                />
              </label>

              <div className="drawer-divider" />

              <label className="field">
                <span>Proposal Wall Question</span>
                <input
                  type="text"
                  value={config.proposalQuestion}
                  onChange={(e) => updateField('proposalQuestion', e.target.value)}
                />
              </label>

              <label className="field">
                <span>Kneeling Speech Bubble</span>
                <input
                  type="text"
                  value={config.speechBubbleText}
                  onChange={(e) => updateField('speechBubbleText', e.target.value)}
                />
              </label>

              <label className="field">
                <span>After Saying &quot;Yes&quot; Message</span>
                <input
                  type="text"
                  value={config.yesFinalMessage}
                  onChange={(e) => updateField('yesFinalMessage', e.target.value)}
                />
              </label>
            </div>
          )}

          {tab === 'photos' && (
            <div className="drawer-section">
              <p className="drawer-hint">
                Upload your own couple photos for any frame. Changes appear live on the museum walls!
              </p>
              {config.exhibits.map((ex, idx) => (
                <div key={ex.id} className="photo-edit-card">
                  <div className="photo-edit-top">
                    <span className="photo-slot-badge">
                      {idx === 0 ? 'Hero Center Frame' : `Frame #${idx + 1}`}
                    </span>
                    <div className="photo-edit-actions">
                      <label className="mini-btn">
                        <Upload size={13} />
                        <span>{ex.customImage ? 'Change' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onUploadExhibitImage(ex.id, file);
                          }}
                        />
                      </label>
                      {ex.customImage && (
                        <button
                          type="button"
                          className="mini-btn danger"
                          onClick={() => updateExhibitMeta(ex.id, 'customImage', null)}
                          title="Reset to illustrated art"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="text"
                    className="mini-input"
                    value={ex.title}
                    placeholder="Frame title"
                    onChange={(e) => updateExhibitMeta(ex.id, 'title', e.target.value)}
                  />
                  <input
                    type="text"
                    className="mini-input"
                    value={ex.caption}
                    placeholder="Memory caption"
                    onChange={(e) => updateExhibitMeta(ex.id, 'caption', e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          {tab === 'avatars' && (
            <div className="drawer-section">
              <h3 className="avatar-group-title">{config.fromName || 'Boy'}&apos;s Style</h3>
              <div className="color-grid">
                <ColorPicker
                  label="Hair"
                  value={config.boyAvatar.hair}
                  onChange={(v) => updateAvatar('boyAvatar', 'hair', v)}
                />
                <ColorPicker
                  label="Skin"
                  value={config.boyAvatar.skin}
                  onChange={(v) => updateAvatar('boyAvatar', 'skin', v)}
                />
                <ColorPicker
                  label="Vest / Shirt"
                  value={config.boyAvatar.shirtBody}
                  onChange={(v) => updateAvatar('boyAvatar', 'shirtBody', v)}
                />
                <ColorPicker
                  label="Sleeves"
                  value={config.boyAvatar.shirtSleeves}
                  onChange={(v) => updateAvatar('boyAvatar', 'shirtSleeves', v)}
                />
                <ColorPicker
                  label="Pants"
                  value={config.boyAvatar.pants}
                  onChange={(v) => updateAvatar('boyAvatar', 'pants', v)}
                />
              </div>

              <div className="drawer-divider" />

              <h3 className="avatar-group-title">{config.toName || 'Girl'}&apos;s Style</h3>
              <div className="color-grid">
                <ColorPicker
                  label="Hair"
                  value={config.girlAvatar.hair}
                  onChange={(v) => updateAvatar('girlAvatar', 'hair', v)}
                />
                <ColorPicker
                  label="Skin"
                  value={config.girlAvatar.skin}
                  onChange={(v) => updateAvatar('girlAvatar', 'skin', v)}
                />
                <ColorPicker
                  label="Top"
                  value={config.girlAvatar.top}
                  onChange={(v) => updateAvatar('girlAvatar', 'top', v)}
                />
                <ColorPicker
                  label="Pants"
                  value={config.girlAvatar.pants}
                  onChange={(v) => updateAvatar('girlAvatar', 'pants', v)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <button type="button" className="footer-btn secondary" onClick={onReset}>
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
          <button type="button" className="footer-btn primary" onClick={handleCopyShareLink}>
            {copied ? <Check size={14} /> : <Link2 size={14} />}
            <span>{copied ? 'Link Copied!' : 'Copy Share Link'}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}

function ColorPicker({ label, value, onChange }) {
  return (
    <label className="color-field">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} />
      <span>{label}</span>
    </label>
  );
}
