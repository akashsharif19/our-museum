import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Sparkles,
  RotateCcw,
  Heart,
  Music,
} from 'lucide-react';
import { loadConfig, saveConfig, resetStoredConfig } from './data/defaultConfig';
import { MuseumScene } from './scene/MuseumScene';
import { audioEngine } from './utils/audioEngine';
import EntryScreen from './components/EntryScreen';
import ProposalModal from './components/ProposalModal';
import KissPrompt from './components/KissPrompt';
import PhotoLightbox from './components/PhotoLightbox';
import CustomizeDrawer from './components/CustomizeDrawer';
import FloatingHeartsOverlay from './components/FloatingHeartsOverlay';
import MobileJoystick from './components/MobileJoystick';

function compressUploadedImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const nameTagRef = useRef(null);
  const girlNameTagRef = useRef(null);
  const speechBubbleRef = useRef(null);
  const autoOpenTimerRef = useRef(null);
  const autoReturnTimerRef = useRef(null);

  const [config, setConfig] = useState(() => loadConfig());
  const configRef = useRef(config);
  configRef.current = config;

  // Main experience stage: 'entry' | 'explore' | 'propose' | 'celebrate' | 'kiss'
  const [stage, setStage] = useState('entry');
  const [proposalOpen, setProposalOpen] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [showKissPrompt, setShowKissPrompt] = useState(false);
  const [lightboxItem, setLightboxItem] = useState(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);

  // Sync config updates to localStorage & live 3D scene
  useEffect(() => {
    saveConfig(config);
    document.title = config.museumTitle || 'Our Museum';
    if (sceneRef.current) {
      sceneRef.current.updateConfig(config);
      sceneRef.current.updateProposalScreen({ accepted, noCount });
    }
  }, [config, accepted, noCount]);

  // Preload YouTube IFrame API so "Perfect - Ed Sheeran" starts instantly on Enter click
  useEffect(() => {
    audioEngine.preload();
  }, []);

  // Listen to fullscreen changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Initialize Three.js Museum Scene once
  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new MuseumScene(containerRef.current, configRef.current, {
      onAnchorsUpdate: (namePos, bubblePos, girlNamePos) => {
        if (nameTagRef.current) {
          if (namePos.visible) {
            nameTagRef.current.style.opacity = '1';
            nameTagRef.current.style.transform = `translate3d(${namePos.x}px, ${namePos.y}px, 0) translate(-50%, -100%)`;
          } else {
            nameTagRef.current.style.opacity = '0';
          }
        }
        if (girlNameTagRef.current && girlNamePos) {
          if (girlNamePos.visible) {
            girlNameTagRef.current.style.opacity = '1';
            girlNameTagRef.current.style.transform = `translate3d(${girlNamePos.x}px, ${girlNamePos.y}px, 0) translate(-50%, -100%)`;
          } else {
            girlNameTagRef.current.style.opacity = '0';
          }
        }
        if (speechBubbleRef.current) {
          if (bubblePos.visible) {
            speechBubbleRef.current.style.transform = `translate3d(${bubblePos.x}px, ${bubblePos.y}px, 0) translate(-50%, -100%)`;
          }
        }
      },
      onUserMoved: () => setHasMoved(true),
      onSelectExhibit: (exhibitId) => {
        const found = configRef.current.exhibits.find((e) => e.id === exhibitId);
        if (found) setLightboxItem({ type: 'exhibit', ...found });
      },
      onOpenPlaque: () => {
        setLightboxItem({
          type: 'plaque',
          title: configRef.current.plaqueTitle,
          text: configRef.current.plaqueText,
          fromName: configRef.current.fromName,
        });
      },
      onReachProposal: () => {
        setStage('propose');
        scene.setStage('propose');
        audioEngine.playSoftPop();
      },
      onOpenProposal: () => {
        setStage((prev) => {
          if (prev === 'explore') {
            scene.setStage('propose');
            return 'propose';
          }
          return prev;
        });
        setProposalOpen(true);
      },
    });

    sceneRef.current = scene;
    return () => {
      clearTimeout(autoOpenTimerRef.current);
      clearTimeout(autoReturnTimerRef.current);
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  const enterMuseum = useCallback((withFullscreen = false) => {
    if (withFullscreen && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    setStage('explore');
    sceneRef.current?.setStage('explore');
    // Start gentle romantic piano music upon user interaction
    audioEngine.start();
    setMusicOn(true);
  }, []);

  const handleToggleMusic = () => {
    const playing = audioEngine.toggle();
    setMusicOn(playing);
  };

  const handleToggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  };

  const handleClickNo = () => {
    audioEngine.playSoftPop();
    setNoCount((prev) => {
      const next = prev + 1;
      sceneRef.current?.updateProposalScreen({ accepted: false, noCount: next });
      return next;
    });
  };

  const handleClickYes = () => {
    setAccepted(true);
    audioEngine.playCelebrationChime();
    sceneRef.current?.updateProposalScreen({ accepted: true, noCount });
    sceneRef.current?.setStage('celebrate');
    setStage('celebrate');

    // After enjoying the "forever starts now ❤️" kitty screen, smoothly return to 3D with Kiss Prompt (matching 00:22-00:23!)
    clearTimeout(autoReturnTimerRef.current);
    autoReturnTimerRef.current = setTimeout(() => {
      setProposalOpen(false);
      setShowKissPrompt(true);
    }, 2800);
  };

  const handleCloseProposal = () => {
    clearTimeout(autoReturnTimerRef.current);
    setProposalOpen(false);
    if (accepted) {
      setShowKissPrompt(true);
    }
  };

  const handleAcceptKiss = () => {
    setShowKissPrompt(false);
    setStage('kiss');
    sceneRef.current?.setStage('kiss');
    audioEngine.playCelebrationChime();
  };

  const handleNotNowKiss = () => {
    setShowKissPrompt(false);
    setStage('explore');
    sceneRef.current?.setStage('explore');
  };

  const handleWalkToSurprise = () => {
    if (stage === 'propose') {
      setProposalOpen(true);
      return;
    }
    if (stage === 'celebrate' || stage === 'kiss') {
      setProposalOpen(true);
      return;
    }
    sceneRef.current?.startGuidedWalkToSurprise();
  };

  const handleReplay = () => {
    clearTimeout(autoOpenTimerRef.current);
    clearTimeout(autoReturnTimerRef.current);
    setProposalOpen(false);
    setAccepted(false);
    setNoCount(0);
    setShowKissPrompt(false);
    setStage('explore');
    sceneRef.current?.updateProposalScreen({ accepted: false, noCount: 0 });
    sceneRef.current?.replayFromStart();
  };

  const handleUploadExhibitImage = async (exhibitId, file) => {
    try {
      const dataUrl = await compressUploadedImage(file);
      setConfig((prev) => ({
        ...prev,
        exhibits: prev.exhibits.map((ex) =>
          ex.id === exhibitId ? { ...ex, customImage: dataUrl } : ex
        ),
      }));
      setLightboxItem((prev) =>
        prev && prev.id === exhibitId ? { ...prev, customImage: dataUrl } : prev
      );
    } catch {
      // ignore invalid image
    }
  };

  const handleResetConfig = () => {
    const fresh = resetStoredConfig();
    setConfig(fresh);
  };

  return (
    <div className="app-root">
      {/* Live 3D WebGL Museum Canvas */}
      <div
        ref={containerRef}
        className={`museum-canvas-wrap ${stage === 'entry' ? 'is-blurred' : ''}`}
      />

      {/* Floating 3D-tracked Name Tags ("• Akash" & "• Anni") */}
      {stage !== 'entry' && !proposalOpen && (
        <>
          <div ref={nameTagRef} className="floating-name-tag">
            <span className="status-dot" />
            <span>{config.fromName}</span>
          </div>
          <div ref={girlNameTagRef} className="floating-name-tag">
            <span className="status-dot status-dot-pink" />
            <span>{config.girlTagName || 'Anni'}</span>
          </div>
        </>
      )}

      {/* Floating 3D-tracked Speech Bubble ("please say yes 🥺") while kneeling! */}
      {stage === 'propose' && !proposalOpen && (
        <div ref={speechBubbleRef} className="floating-speech-bubble">
          <span>{config.speechBubbleText}</span>
        </div>
      )}

      {/* Celebratory 2D foreground drifting hearts (00:23 - 00:25) */}
      <FloatingHeartsOverlay
        active={stage === 'celebrate' || stage === 'kiss'}
        intense={stage === 'kiss'}
      />

      {/* Entry Welcome Overlay (00:08) */}
      {stage === 'entry' && (
        <EntryScreen
          config={config}
          onEnter={() => enterMuseum(false)}
          onEnterFullscreen={() => enterMuseum(true)}
          onOpenCustomize={() => setCustomizeOpen(true)}
        />
      )}

      {/* Minimal In-Gallery HUD */}
      {stage !== 'entry' && !proposalOpen && (
        <>
          <button
            type="button"
            className={`hud-music-badge ${musicOn ? 'is-playing' : ''}`}
            onClick={handleToggleMusic}
            title={musicOn ? 'Pause Ed Sheeran - Perfect' : 'Play Ed Sheeran - Perfect'}
          >
            <Music size={14} className="hud-music-icon" />
            <span>Perfect — Ed Sheeran</span>
          </button>

          <div className="hud-top-right">
            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleToggleMusic}
              title={musicOn ? 'Mute romantic music' : 'Play romantic music'}
              aria-label="Toggle music"
            >
              {musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleToggleFullscreen}
              title="Toggle fullscreen"
              aria-label="Toggle fullscreen"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button
              type="button"
              className="hud-icon-btn"
              onClick={() => setCustomizeOpen(true)}
              title="Customize names, photos & avatars"
              aria-label="Customize"
            >
              <SlidersHorizontal size={16} />
            </button>
            <button
              type="button"
              className="hud-icon-btn"
              onClick={handleReplay}
              title="Walk again from entrance"
              aria-label="Replay"
            >
              <RotateCcw size={16} />
            </button>
          </div>

          {/* Subtle navigation hint (fades after user walks) */}
          {stage === 'explore' && !hasMoved && (
            <div className="hud-hint-pill">
              Use <strong>WASD</strong> / <strong>Arrows</strong> or click floor to walk • Drag to look • Click frames
            </div>
          )}

          {/* Action CTA pill depending on stage */}
          {stage === 'explore' && (
            <button type="button" className="hud-surprise-btn" onClick={handleWalkToSurprise}>
              <Sparkles size={15} />
              <span>Walk to the Surprise</span>
            </button>
          )}

          {stage === 'propose' && (
            <button
              type="button"
              className="hud-surprise-btn pulse"
              onClick={() => setProposalOpen(true)}
            >
              <Heart size={15} fill="currentColor" />
              <span>Answer the Surprise</span>
            </button>
          )}

          {stage === 'kiss' && (
            <div className="kiss-banner-pill">
              <span>{config.yesFinalMessage}</span>
              <button type="button" className="kiss-replay-link" onClick={handleReplay}>
                Walk again
              </button>
            </div>
          )}

          {/* Mobile Touch Joystick in explore mode */}
          {stage === 'explore' && (
            <MobileJoystick onMove={(x, y) => sceneRef.current?.setJoystick(x, y)} />
          )}
        </>
      )}

      {/* Bottom Kiss Prompt ("Theo wants to kiss you" | Not now | Yes) */}
      {showKissPrompt && !proposalOpen && (
        <KissPrompt
          fromName={config.fromName}
          suffix={config.kissPromptSuffix}
          onNotNow={handleNotNowKiss}
          onAcceptKiss={handleAcceptKiss}
        />
      )}

      {/* Interactive Proposal Board Modal (00:16 - 00:22) */}
      {proposalOpen && (
        <ProposalModal
          config={config}
          noCount={noCount}
          accepted={accepted}
          onClickNo={handleClickNo}
          onClickYes={handleClickYes}
          onClose={handleCloseProposal}
        />
      )}

      {/* Museum Photo & Plaque Lightbox */}
      <PhotoLightbox
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
        onReplacePhoto={handleUploadExhibitImage}
      />

      {/* Personalization / Creator Studio Drawer */}
      <CustomizeDrawer
        open={customizeOpen}
        config={config}
        onChangeConfig={setConfig}
        onUploadExhibitImage={handleUploadExhibitImage}
        onReset={handleResetConfig}
        onClose={() => setCustomizeOpen(false)}
      />
    </div>
  );
}
