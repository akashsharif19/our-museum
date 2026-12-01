export const DEFAULT_CONFIG = {
  museumTitle: 'Our Museum',
  fromName: 'Akash',
  toName: 'Maria',
  girlTagName: 'Anni',
  plaqueTitle: 'For Maria',
  plaqueText:
    'Every mile between us only made every moment together feel like art. I built this quiet gallery so we can always walk through our favorite memories hand in hand — and I saved one last surprise at the end of the hall.',
  proposalQuestion: 'Can we stop fighting and hug? 🥺❤️',
  speechBubbleText: 'please say yes 🥺',
  noPrompts: [
    'are you sure? 👀',
    'think again ❤️',
    'pretty please 🥺',
    "don't break my heart 💔",
    'just press yes already 😭❤️',
  ],
  yesFinalMessage: 'forever starts now ❤️',
  kissPromptSuffix: 'wants to kiss you',
  boyAvatar: {
    skin: '#e7a680',
    hair: '#241c17',
    shirtBody: '#f7f5f2',
    shirtSleeves: '#e59aa8',
    pants: '#222226',
    shoes: '#f4f4f6',
    faceImage: '/photos/face-akash.jpg',
  },
  girlAvatar: {
    skin: '#f1ba9b',
    hair: '#2b1e18',
    top: '#e79aa9',
    pants: '#f3f1ed',
    shoes: '#f6f6f8',
    faceImage: '/photos/face-maria.jpg',
  },
  exhibits: [
    {
      id: 'hero-front',
      title: 'Us, Always',
      date: 'Our Favorite Photo',
      caption: 'The way you look at me makes every ordinary day feel like magic.',
      theme: 'couple-selfie',
      customImage: '/photos/hero-front.jpg',
    },
    {
      id: 'hero-back',
      title: 'Forever Begins',
      date: 'Our Sacred Moment',
      caption: 'Seeing your smile in the mirror was the happiest moment of my life.',
      theme: 'starry-night',
      customImage: '/photos/hero-back.jpg',
    },
    {
      id: 'left-1',
      title: 'By the Sea Breeze',
      date: 'Chapter I',
      caption: 'Ocean wind, sandy shores, and my favorite person right beside me.',
      theme: 'sunset-beach',
      customImage: '/photos/left-1.jpg',
    },
    {
      id: 'left-2',
      title: 'Coffee & Smiles',
      date: 'Chapter II',
      caption: 'Mehndi on your hands, coffee nearby, and laughter that never stops.',
      theme: 'cafe-date',
      customImage: '/photos/left-2.jpg',
    },
    {
      id: 'left-3',
      title: 'Breeze by the Water',
      date: 'Chapter III',
      caption: 'A little flower in your hair and the brightest smile in the world.',
      theme: 'autumn-park',
      customImage: '/photos/left-3.jpg',
    },
    {
      id: 'left-4',
      title: 'Safe in My Arms',
      date: 'Chapter IV',
      caption: 'Right here with your hands in mine is my favorite place on earth.',
      theme: 'rainy-umbrella',
      customImage: '/photos/left-4.jpg',
    },
    {
      id: 'right-1',
      title: 'Midnight Over the Water',
      date: 'Chapter V',
      caption: 'Quiet night lights shimmering on the water while we talked for hours.',
      theme: 'ferris-wheel',
      customImage: '/photos/right-1.jpg',
    },
    {
      id: 'right-2',
      title: 'Coffee Shop Stories',
      date: 'Chapter VI',
      caption: 'Cozy corner table, warm coffee aroma, and endless little conversations.',
      theme: 'fairy-dance',
      customImage: '/photos/right-2.jpg',
    },
    {
      id: 'right-3',
      title: 'Endless Green Skies',
      date: 'Chapter VII',
      caption: 'Wide open fields, soft clouds above, and a heart full of peace with you.',
      theme: 'polaroid-summer',
      customImage: '/photos/right-3.jpg',
    },
    {
      id: 'right-4',
      title: 'Through Every Moment',
      date: 'Chapter VIII',
      caption: 'No matter what life brings, holding onto each other makes everything okay.',
      theme: 'winter-window',
      customImage: '/photos/right-4.jpg',
    },
  ],
};

const STORAGE_KEY = 'our-museum-config-v7';

export function loadConfig() {
  try {
    // Check URL hash config first (for shared links)
    if (window.location.hash && window.location.hash.startsWith('#cfg=')) {
      const encoded = window.location.hash.slice(5);
      const parsed = JSON.parse(decodeURIComponent(atob(encoded)));
      return mergeConfig(DEFAULT_CONFIG, parsed);
    }
  } catch {
    // ignore malformed hash
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    return mergeConfig(DEFAULT_CONFIG, parsed);
  } catch {
    return structuredClone(DEFAULT_CONFIG);
  }
}

export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota issues if huge images were uploaded
  }
}

export function resetStoredConfig() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    if (window.location.hash.startsWith('#cfg=')) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  } catch {
    // ignore
  }
  return structuredClone(DEFAULT_CONFIG);
}

export function buildShareableUrl(config) {
  // Share text + colors (excluding large base64 images so URL stays compact)
  const lightweight = {
    museumTitle: config.museumTitle,
    fromName: config.fromName,
    toName: config.toName,
    plaqueTitle: config.plaqueTitle,
    plaqueText: config.plaqueText,
    proposalQuestion: config.proposalQuestion,
    speechBubbleText: config.speechBubbleText,
    yesFinalMessage: config.yesFinalMessage,
    boyAvatar: config.boyAvatar,
    girlAvatar: config.girlAvatar,
    exhibits: config.exhibits.map((e) => ({
      id: e.id,
      title: e.title,
      date: e.date,
      caption: e.caption,
      theme: e.theme,
    })),
  };
  const encoded = btoa(encodeURIComponent(JSON.stringify(lightweight)));
  return `${window.location.origin}${window.location.pathname}#cfg=${encoded}`;
}

function mergeConfig(base, override) {
  const merged = {
    ...base,
    ...override,
    boyAvatar: { ...base.boyAvatar, ...(override.boyAvatar || {}) },
    girlAvatar: { ...base.girlAvatar, ...(override.girlAvatar || {}) },
  };
  if (Array.isArray(override.exhibits)) {
    merged.exhibits = base.exhibits.map((ex) => {
      const found = override.exhibits.find((o) => o.id === ex.id);
      return found
        ? { ...ex, ...found, customImage: found.customImage || ex.customImage }
        : { ...ex };
    });
  } else {
    merged.exhibits = base.exhibits.map((e) => ({ ...e }));
  }
  return merged;
}
