export const DEFAULT_CONFIG = {
  museumTitle: 'Our Museum',
  fromName: 'Akash',
  toName: 'Maria',
  plaqueTitle: 'For Maria',
  plaqueText:
    'Every mile between us only made every moment together feel like art. I built this quiet gallery so we can always walk through our favorite memories hand in hand — and I saved one last surprise at the end of the hall.',
  proposalQuestion: 'Will you marry me? 🥺❤️',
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
    skin: '#f2c7a5',
    hair: '#1f1a18',
    shirtBody: '#f7f5f2',
    shirtSleeves: '#e59aa8',
    pants: '#222226',
    shoes: '#f4f4f6',
  },
  girlAvatar: {
    skin: '#f3ccb0',
    hair: '#1a1514',
    top: '#e79aa9',
    pants: '#f3f1ed',
    shoes: '#f6f6f8',
  },
  exhibits: [
    {
      id: 'hero-front',
      title: 'Us, Always',
      date: 'Our Favorite Photo',
      caption: 'The smile I fall in love with every single morning.',
      theme: 'couple-selfie',
      customImage: null,
    },
    {
      id: 'hero-back',
      title: 'Midnight Rooftop',
      date: 'Under City Lights',
      caption: 'Talking until 3 AM like the rest of the world disappeared.',
      theme: 'starry-night',
      customImage: null,
    },
    {
      id: 'left-1',
      title: 'Golden Hour Walk',
      date: 'Chapter I',
      caption: 'When the whole sky turned rose-gold just for us.',
      theme: 'sunset-beach',
      customImage: null,
    },
    {
      id: 'left-2',
      title: 'Coffee & Rain',
      date: 'Chapter II',
      caption: 'Two warm cups, one tiny table, endless laughter.',
      theme: 'cafe-date',
      customImage: null,
    },
    {
      id: 'left-3',
      title: 'Autumn Park Bench',
      date: 'Chapter III',
      caption: 'Falling leaves and your head resting on my shoulder.',
      theme: 'autumn-park',
      customImage: null,
    },
    {
      id: 'left-4',
      title: 'Under One Umbrella',
      date: 'Chapter IV',
      caption: 'Even rainy evenings feel warm when you hold my arm.',
      theme: 'rainy-umbrella',
      customImage: null,
    },
    {
      id: 'right-1',
      title: 'Ferris Wheel Lights',
      date: 'Chapter V',
      caption: 'At the very top of the wheel, looking only at you.',
      theme: 'ferris-wheel',
      customImage: null,
    },
    {
      id: 'right-2',
      title: 'Dancing in Fairy Lights',
      date: 'Chapter VI',
      caption: 'No music needed — just your hand in mine.',
      theme: 'fairy-dance',
      customImage: null,
    },
    {
      id: 'right-3',
      title: 'Polaroid Summer',
      date: 'Chapter VII',
      caption: 'Sun-kissed cheeks and the happiest afternoon of my life.',
      theme: 'polaroid-summer',
      customImage: null,
    },
    {
      id: 'right-4',
      title: 'Cozy Winter Evening',
      date: 'Chapter VIII',
      caption: 'Snow outside the window, home right next to me.',
      theme: 'winter-window',
      customImage: null,
    },
  ],
};

const STORAGE_KEY = 'our-museum-config-v2';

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
      return found ? { ...ex, ...found } : { ...ex };
    });
  } else {
    merged.exhibits = base.exhibits.map((e) => ({ ...e }));
  }
  return merged;
}
