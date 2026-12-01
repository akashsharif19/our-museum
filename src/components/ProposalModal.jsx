import React from 'react';
import { X } from 'lucide-react';
import CuteKitty from './CuteKitty';

export default function ProposalModal({
  config,
  noCount,
  accepted,
  onClickNo,
  onClickYes,
  onClose,
}) {
  const promptText =
    noCount > 0 && config.noPrompts?.length
      ? config.noPrompts[Math.min(noCount - 1, config.noPrompts.length - 1)]
      : null;

  // Match the exact dramatic "Yes" growth & "No" shrink progression from 00:16 - 00:20!
  const yesFontSize = Math.min(20 + noCount * 11, 56);
  const yesPadY = Math.min(14 + noCount * 8, 38);
  const yesPadX = Math.min(52 + noCount * 58, 280);
  const yesMinWidth = Math.min(168 + noCount * 138, 660);

  const noScale = Math.max(1 - noCount * 0.16, 0.36);

  return (
    <div className="proposal-backdrop" role="dialog" aria-modal="true" aria-label="Surprise Proposal">
      <div className="proposal-frame-outer">
        <div className="proposal-board">
          <button
            type="button"
            className="proposal-close-btn"
            onClick={onClose}
            aria-label="Close screen"
          >
            <X size={18} />
          </button>

          <div className="proposal-content">
            <CuteKitty
              mood={accepted ? 'happy' : noCount > 0 ? 'pleading' : 'normal'}
              size={accepted ? 166 : 138}
            />

            {accepted ? (
              <div className="proposal-accepted-block">
                <h2 className="proposal-final-title">{config.yesFinalMessage}</h2>
                <p className="proposal-signature">{config.fromName}</p>
                <button type="button" className="proposal-continue-link" onClick={onClose}>
                  Return to our museum →
                </button>
              </div>
            ) : (
              <>
                <h2 className="proposal-question">{config.proposalQuestion}</h2>
                <div className="proposal-subprompt-slot">
                  {promptText && <p className="proposal-subprompt">{promptText}</p>}
                </div>

                <div className="proposal-actions">
                  <button
                    type="button"
                    className="proposal-yes-btn"
                    onClick={onClickYes}
                    style={{
                      fontSize: `${yesFontSize}px`,
                      padding: `${yesPadY}px ${yesPadX}px`,
                      minWidth: `${Math.min(yesMinWidth, 580)}px`,
                    }}
                  >
                    Yes
                  </button>

                  {noCount < 6 && (
                    <button
                      type="button"
                      className="proposal-no-btn"
                      onClick={onClickNo}
                      style={{
                        transform: `scale(${noScale})`,
                        opacity: Math.max(1 - noCount * 0.1, 0.5),
                      }}
                    >
                      No
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
