// Background music controller:
// 1. Primary: Official YouTube IFrame Player streaming "Ed Sheeran - Perfect"
//    (starts cleanly on user's "Enter" click gesture, loops automatically).
// 2. Fallback: Soft Web Audio API 6/8 acoustic piano/guitar arrangement in Ab major
//    if YouTube is blocked/unavailable on the viewer's network.

const YT_VIDEO_IDS = ['2Vv-BfVoq4g', 'cNGjD0VG4R8'];

class PerfectMusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.wantPlay = false;

    // YouTube IFrame player state
    this.ytPlayer = null;
    this.ytReady = false;
    this.ytPlaying = false;
    this.ytVideoIndex = 0;
    this.ytApiPromise = null;
    this.fallbackCheckTimer = null;

    // Web Audio fallback state (Ab major 6/8 progression: Ab -> Fm -> Db -> Eb)
    this.synthTimer = null;
    this.synthStep = 0;
    this.chords = [
      [207.65, 261.63, 311.13, 415.3], // Ab
      [174.61, 207.65, 261.63, 349.23], // Fm
      [138.59, 174.61, 207.65, 277.18], // Db
      [155.56, 196.0, 233.08, 311.13], // Eb
    ];
    this.arpeggioPattern = [0, 1, 2, 3, 2, 1];
  }

  ensureAudioContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.2;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  loadYouTubeAPI() {
    if (window.YT && window.YT.Player) {
      return Promise.resolve(window.YT);
    }
    if (this.ytApiPromise) return this.ytApiPromise;

    this.ytApiPromise = new Promise((resolve, reject) => {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (prevReady) prevReady();
        resolve(window.YT);
      };

      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => reject(new Error('YouTube API failed to load'));
      document.head.appendChild(script);
    });

    return this.ytApiPromise;
  }

  ensureYTContainer() {
    let el = document.getElementById('yt-perfect-bg-host');
    if (!el) {
      el = document.createElement('div');
      el.id = 'yt-perfect-bg-host';
      el.style.cssText =
        'position:fixed;width:2px;height:2px;bottom:0;left:0;opacity:0.001;pointer-events:none;overflow:hidden;z-index:-1;';
      const inner = document.createElement('div');
      inner.id = 'yt-perfect-player';
      el.appendChild(inner);
      document.body.appendChild(el);
    }
    return el;
  }

  async initYouTubePlayer() {
    this.ensureYTContainer();
    try {
      const YT = await this.loadYouTubeAPI();
      if (this.ytPlayer) return;

      const videoId = YT_VIDEO_IDS[this.ytVideoIndex];
      this.ytPlayer = new YT.Player('yt-perfect-player', {
        height: '2',
        width: '2',
        videoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          loop: 1,
          playlist: videoId,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            this.ytReady = true;
            e.target.setVolume(78);
            if (this.wantPlay) {
              e.target.unMute();
              e.target.playVideo();
            }
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              this.ytPlaying = true;
              clearTimeout(this.fallbackCheckTimer);
              this.stopSynthFallback();
            } else if (e.data === window.YT.PlayerState.ENDED && this.wantPlay) {
              e.target.seekTo(0);
              e.target.playVideo();
            }
          },
          onError: () => {
            // Try backup official/lyric video ID first, otherwise use synth fallback
            if (this.ytVideoIndex + 1 < YT_VIDEO_IDS.length && this.ytPlayer) {
              this.ytVideoIndex += 1;
              const nextId = YT_VIDEO_IDS[this.ytVideoIndex];
              this.ytPlayer.loadVideoById({ videoId: nextId });
            } else if (this.wantPlay) {
              this.startSynthFallback();
            }
          },
        },
      });
    } catch {
      if (this.wantPlay) {
        this.startSynthFallback();
      }
    }
  }

  preload() {
    this.loadYouTubeAPI().catch(() => {});
  }

  start() {
    this.wantPlay = true;
    this.isPlaying = true;

    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.unMute();
        this.ytPlayer.setVolume(78);
        this.ytPlayer.playVideo();
      } catch {
        this.startSynthFallback();
      }
    } else {
      this.initYouTubePlayer();
    }

    // If YouTube hasn't begun playing within 4.5s (e.g., offline or blocked), start gentle fallback
    clearTimeout(this.fallbackCheckTimer);
    this.fallbackCheckTimer = window.setTimeout(() => {
      if (this.wantPlay && !this.ytPlaying) {
        this.startSynthFallback();
      }
    }, 4500);
  }

  stop() {
    this.wantPlay = false;
    this.isPlaying = false;
    clearTimeout(this.fallbackCheckTimer);
    this.stopSynthFallback();

    if (this.ytPlayer && this.ytReady) {
      try {
        this.ytPlayer.pauseVideo();
      } catch {
        // ignore
      }
    }
    this.ytPlaying = false;
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  // Soft 6/8 acoustic fallback in Ab major (only used if YouTube cannot stream)
  startSynthFallback() {
    if (this.synthTimer) return;
    if (!this.ensureAudioContext()) return;
    this.tickSynth();
    this.synthTimer = window.setInterval(() => this.tickSynth(), 440);
  }

  stopSynthFallback() {
    if (this.synthTimer) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
  }

  tickSynth() {
    if (!this.wantPlay) return;
    const barIdx = Math.floor(this.synthStep / 12) % this.chords.length;
    const beatIn6 = this.synthStep % 6;
    const chord = this.chords[barIdx];
    const note = chord[this.arpeggioPattern[beatIn6]];

    if (beatIn6 === 0) {
      this.playNote(chord[0] / 2, 0, 2.4, 0.055, 'sine');
    }
    this.playNote(note, 0, 1.35, 0.05, 'triangle');
    this.synthStep++;
  }

  playNote(freq, startOffset, duration, volume = 0.08, type = 'sine') {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + startOffset;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1500, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playCelebrationChime() {
    if (!this.ensureAudioContext()) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      this.playNote(f, i * 0.09, 1.4, 0.09, 'sine');
    });
  }

  playSoftPop() {
    if (!this.ensureAudioContext()) return;
    this.playNote(440, 0, 0.22, 0.05, 'triangle');
  }
}

export const audioEngine = new PerfectMusicEngine();
