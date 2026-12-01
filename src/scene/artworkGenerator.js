import * as THREE from 'three';

/**
 * Generates warm, expressive illustrated romantic couple paintings on Canvas
 * when no custom photo is uploaded, or renders the user's uploaded photo.
 */
export function createExhibitTexture(exhibit) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 960;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  if (exhibit.customImage) {
    drawPlaceholderBackdrop(ctx, canvas.width, canvas.height);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      drawImageCover(ctx, img, 0, 0, canvas.width, canvas.height);
      texture.needsUpdate = true;
    };
    img.src = exhibit.customImage;
  } else {
    drawRomanticArtwork(ctx, canvas.width, canvas.height, exhibit.theme);
    texture.needsUpdate = true;
  }

  return texture;
}

function drawImageCover(ctx, img, x, y, w, h) {
  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawPlaceholderBackdrop(ctx, w, h) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#f3e5e8');
  grad.addColorStop(1, '#e6d5d9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function drawCouplePortraitClose(ctx, w, h, palette) {
  // Warm artistic painted couple portrait (matches the hero frame vibe in the video!)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, palette.bg1);
  bg.addColorStop(0.55, palette.bg2);
  bg.addColorStop(1, palette.bg3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft golden bokeh glow
  for (let i = 0; i < 18; i++) {
    const bx = ((i * 137) % w);
    const by = ((i * 91) % (h * 0.7));
    const br = 24 + (i % 4) * 20;
    const rg = ctx.createRadialGradient(bx, by, 2, bx, by, br);
    rg.addColorStop(0, 'rgba(255,244,225,0.28)');
    rg.addColorStop(1, 'rgba(255,244,225,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft sunlit rim halo
  const halo = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.45, 390);
  halo.addColorStop(0, 'rgba(255,220,195,0.45)');
  halo.addColorStop(1, 'rgba(255,220,195,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  // Boyfriend silhouette/portrait (left)
  ctx.save();
  // Shoulders
  ctx.fillStyle = palette.boyShirt;
  ctx.beginPath();
  ctx.ellipse(w * 0.34, h * 0.88, 180, 220, 0.08, Math.PI, Math.PI * 2);
  ctx.fill();
  // Neck
  ctx.fillStyle = '#e4b393';
  ctx.fillRect(w * 0.31, h * 0.54, 64, 90);
  // Head
  ctx.fillStyle = '#f2c5a6';
  ctx.beginPath();
  ctx.ellipse(w * 0.35, h * 0.44, 96, 118, 0.06, 0, Math.PI * 2);
  ctx.fill();
  // Curly hair clusters
  ctx.fillStyle = '#241b18';
  const curls = [
    [-75, -65, 42], [-40, -98, 48], [5, -108, 50], [50, -92, 46],
    [82, -55, 38], [-88, -20, 34], [-15, -75, 44], [35, -72, 42],
  ];
  curls.forEach(([dx, dy, r]) => {
    ctx.beginPath();
    ctx.arc(w * 0.35 + dx, h * 0.44 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  });
  // Warm smile & eyes
  ctx.strokeStyle = '#3b241b';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w * 0.32, h * 0.43, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.39, h * 0.435, 14, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // Blush
  ctx.fillStyle = 'rgba(232,120,130,0.28)';
  ctx.beginPath();
  ctx.ellipse(w * 0.29, h * 0.47, 22, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.42, h * 0.475, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Smile
  ctx.strokeStyle = '#7a3e38';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.36, h * 0.49, 28, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();

  // Girlfriend portrait (right, leaning sweetly in)
  ctx.save();
  // Back hair flow
  ctx.fillStyle = '#1b1414';
  ctx.beginPath();
  ctx.ellipse(w * 0.62, h * 0.57, 130, 210, -0.06, 0, Math.PI * 2);
  ctx.fill();
  // Shoulders
  ctx.fillStyle = palette.girlShirt;
  ctx.beginPath();
  ctx.ellipse(w * 0.64, h * 0.9, 175, 210, -0.1, Math.PI, Math.PI * 2);
  ctx.fill();
  // Neck
  ctx.fillStyle = '#e7b89c';
  ctx.fillRect(w * 0.59, h * 0.59, 52, 84);
  // Head
  ctx.fillStyle = '#f5ccb2';
  ctx.beginPath();
  ctx.ellipse(w * 0.61, h * 0.5, 90, 110, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Top hair & bangs
  ctx.fillStyle = '#1b1414';
  ctx.beginPath();
  ctx.arc(w * 0.615, h * 0.46, 98, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();
  // Soft bangs
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.ellipse(w * 0.61 + i * 24, h * 0.425, 19, 34, -0.1 + i * 0.04, 0, Math.PI * 2);
    ctx.fill();
  }
  // Eyes
  ctx.strokeStyle = '#2d1c16';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(w * 0.565, h * 0.505, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w * 0.64, h * 0.495, 13, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  // Rosy cheeks
  ctx.fillStyle = 'rgba(235,118,136,0.34)';
  ctx.beginPath();
  ctx.ellipse(w * 0.545, h * 0.54, 22, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.665, h * 0.53, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Warm smile
  ctx.strokeStyle = '#9b4448';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w * 0.605, h * 0.548, 24, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.restore();

  // Subtle romantic film vignette & grain shimmer
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(32,12,18,0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawRomanticArtwork(ctx, w, h, theme) {
  switch (theme) {
    case 'couple-selfie': {
      drawCouplePortraitClose(ctx, w, h, {
        bg1: '#e08982',
        bg2: '#b35361',
        bg3: '#5a2433',
        boyShirt: '#f1c2b8',
        girlShirt: '#d96e84',
      });
      return;
    }
    case 'polaroid-summer': {
      drawCouplePortraitClose(ctx, w, h, {
        bg1: '#f5cb9c',
        bg2: '#e78f85',
        bg3: '#a64d68',
        boyShirt: '#f7f3ed',
        girlShirt: '#e795a6',
      });
      return;
    }
    case 'sunset-beach': {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#3a2b58');
      sky.addColorStop(0.35, '#b85c75');
      sky.addColorStop(0.62, '#f4a27e');
      sky.addColorStop(0.75, '#f9d59b');
      sky.addColorStop(1, '#583d52');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // Glowing sun
      const sun = ctx.createRadialGradient(w * 0.5, h * 0.58, 12, w * 0.5, h * 0.58, 160);
      sun.addColorStop(0, '#fff7dc');
      sun.addColorStop(0.35, '#ffd28e');
      sun.addColorStop(1, 'rgba(255,190,130,0)');
      ctx.fillStyle = sun;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.58, 160, 0, Math.PI * 2);
      ctx.fill();
      // Ocean
      const sea = ctx.createLinearGradient(0, h * 0.62, 0, h);
      sea.addColorStop(0, '#a3566d');
      sea.addColorStop(0.5, '#59344c');
      sea.addColorStop(1, '#2a1a28');
      ctx.fillStyle = sea;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      // Sun reflection shimmer on water
      ctx.fillStyle = 'rgba(255,224,166,0.45)';
      for (let i = 0; i < 16; i++) {
        const yy = h * 0.64 + i * 18;
        const ww = 160 - i * 6 + Math.sin(i * 2) * 18;
        ctx.fillRect(w * 0.5 - ww / 2, yy, ww, 5);
      }
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.5, h * 0.88, 1.15);
      return;
    }
    case 'starry-night': {
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0f1329');
      sky.addColorStop(0.55, '#1e274f');
      sky.addColorStop(1, '#3b2e5a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);
      // Stars
      for (let i = 0; i < 140; i++) {
        const sx = (i * 97) % w;
        const sy = (i * 53) % (h * 0.68);
        const r = (i % 5 === 0) ? 3 : 1.5;
        ctx.fillStyle = `rgba(255,250,235,${0.35 + (i % 6) * 0.11})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crescent moon
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(w * 0.76, h * 0.2, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#141b39';
      ctx.beginPath();
      ctx.arc(w * 0.785, h * 0.185, 42, 0, Math.PI * 2);
      ctx.fill();
      // City skyline
      ctx.fillStyle = '#13162b';
      const buildings = [
        [0, 560, 110, 400], [100, 610, 120, 350], [210, 530, 115, 430],
        [315, 620, 130, 340], [435, 550, 110, 410], [535, 595, 130, 365], [655, 540, 120, 420],
      ];
      buildings.forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));
      // Warm city windows
      ctx.fillStyle = 'rgba(255,222,148,0.65)';
      for (let i = 0; i < 75; i++) {
        const wx = ((i * 73) % (w - 30)) + 12;
        const wy = 580 + ((i * 37) % 210);
        ctx.fillRect(wx, wy, 9, 13);
      }
      // Rooftop ledge & couple sitting
      ctx.fillStyle = '#0c0e1d';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.48, h * 0.87, 1.05);
      return;
    }
    case 'cafe-date': {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#4f2c28');
      bg.addColorStop(0.5, '#8a5244');
      bg.addColorStop(1, '#311b19');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Warm cafe pendant lamps
      [0.28, 0.72].forEach((rx) => {
        const glow = ctx.createRadialGradient(w * rx, h * 0.25, 10, w * rx, h * 0.25, 220);
        glow.addColorStop(0, 'rgba(255,232,175,0.85)');
        glow.addColorStop(1, 'rgba(255,190,120,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(w * rx, h * 0.25, 220, 0, Math.PI * 2);
        ctx.fill();
      });
      // Cozy wooden cafe table
      ctx.fillStyle = '#5c3324';
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.78, 300, 140, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#9c664a';
      ctx.lineWidth = 6;
      ctx.stroke();
      // Two latte art cups
      [0.37, 0.63].forEach((cx) => {
        ctx.fillStyle = '#f8f2ea';
        ctx.beginPath();
        ctx.arc(w * cx, h * 0.74, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b47852';
        ctx.beginPath();
        ctx.arc(w * cx, h * 0.74, 48, 0, Math.PI * 2);
        ctx.fill();
        // Foam heart
        drawSmallHeart(ctx, w * cx, h * 0.74, 18, '#fff7ed');
      });
      // Warm floating hearts / steam
      drawSmallHeart(ctx, w * 0.5, h * 0.45, 34, 'rgba(255,175,188,0.85)');
      return;
    }
    case 'autumn-park': {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#f5c088');
      bg.addColorStop(0.55, '#d97652');
      bg.addColorStop(1, '#5d2b2b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Autumn foliage canopy
      const leafColors = ['#e8834a', '#c94c38', '#f2b155', '#a63434'];
      for (let i = 0; i < 65; i++) {
        ctx.fillStyle = leafColors[i % leafColors.length];
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(
          (i * 67) % w,
          (i * 41) % (h * 0.65),
          28 + (i % 4) * 14,
          16 + (i % 3) * 10,
          (i % 6) * 0.5,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Path
      ctx.fillStyle = '#472526';
      ctx.fillRect(0, h * 0.76, w, h * 0.24);
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.5, h * 0.87, 1.15);
      return;
    }
    case 'rainy-umbrella': {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#222b3e');
      bg.addColorStop(0.55, '#3b4a69');
      bg.addColorStop(1, '#1b1d2b');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Warm streetlamp bokeh
      const lamp = ctx.createRadialGradient(w * 0.25, h * 0.28, 12, w * 0.25, h * 0.28, 220);
      lamp.addColorStop(0, 'rgba(255,214,150,0.7)');
      lamp.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, w, h);
      // Rain streaks
      ctx.strokeStyle = 'rgba(215,230,255,0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 120; i++) {
        const rx = (i * 83) % w;
        const ry = (i * 59) % h;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 36);
        ctx.stroke();
      }
      // Red/Rose umbrella dome
      ctx.fillStyle = '#cf4d67';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.48, 175, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#151824';
      ctx.fillRect(w * 0.495, h * 0.48, 8, 180);
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.5, h * 0.88, 1.1);
      return;
    }
    case 'ferris-wheel': {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#1e193b');
      bg.addColorStop(0.5, '#683663');
      bg.addColorStop(1, '#d97a7e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Giant glowing ferris wheel
      const cx = w * 0.52;
      const cy = h * 0.44;
      const r = 240;
      ctx.strokeStyle = 'rgba(255,230,210,0.75)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        ctx.stroke();
        ctx.fillStyle = i % 2 === 0 ? '#ffe49e' : '#ff99b8';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1a1426';
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.48, h * 0.88, 1.1);
      return;
    }
    case 'fairy-dance': {
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#2a1829');
      bg.addColorStop(0.55, '#592c46');
      bg.addColorStop(1, '#1f121e');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Draped fairy lights
      for (let row = 0; row < 3; row++) {
        const baseY = 140 + row * 120;
        ctx.strokeStyle = 'rgba(255,220,170,0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, baseY);
        ctx.quadraticCurveTo(w * 0.5, baseY + 110, w, baseY);
        ctx.stroke();
        for (let i = 1; i < 12; i++) {
          const t = i / 12;
          const lx = w * t;
          const ly = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * (baseY + 110) + t * t * baseY;
          const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
          g.addColorStop(0, '#fff4cf');
          g.addColorStop(0.4, 'rgba(255,205,130,0.5)');
          g.addColorStop(1, 'rgba(255,205,130,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(lx, ly, 26, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawSilhouetteCoupleHoldingHands(ctx, w * 0.5, h * 0.88, 1.18);
      return;
    }
    default: {
      // Cozy winter window
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, '#2a3954');
      bg.addColorStop(0.6, '#6f85a6');
      bg.addColorStop(1, '#d7dfeb');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      // Falling snow
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 90; i++) {
        ctx.beginPath();
        ctx.arc((i * 89) % w, (i * 61) % h, 2.5 + (i % 4), 0, Math.PI * 2);
        ctx.fill();
      }
      // Warm glowing window mullions
      ctx.strokeStyle = '#332220';
      ctx.lineWidth = 24;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.beginPath();
      ctx.moveTo(w / 2, 20);
      ctx.lineTo(w / 2, h - 20);
      ctx.moveTo(20, h * 0.52);
      ctx.lineTo(w - 20, h * 0.52);
      ctx.stroke();
      drawSmallHeart(ctx, w * 0.5, h * 0.42, 46, 'rgba(235,112,135,0.9)');
    }
  }
}

function drawSilhouetteCoupleHoldingHands(ctx, cx, bottomY, scale = 1) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#151019';

  // Boy (left)
  ctx.beginPath();
  ctx.arc(-44, -275, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-78, -238, 68, 130, 24);
  ctx.fill();
  ctx.fillRect(-72, -112, 24, 112);
  ctx.fillRect(-38, -112, 24, 112);

  // Girl (right)
  ctx.beginPath();
  ctx.arc(44, -252, 31, 0, Math.PI * 2);
  ctx.fill();
  // Hair flow
  ctx.beginPath();
  ctx.ellipse(54, -222, 28, 52, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(14, -218, 60, 118, 22);
  ctx.fill();
  ctx.fillRect(19, -104, 21, 104);
  ctx.fillRect(48, -104, 21, 104);

  // Joined hands bridge
  ctx.strokeStyle = '#151019';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -210);
  ctx.quadraticCurveTo(0, -145, 18, -195);
  ctx.stroke();

  // Subtle glowing heart above them
  drawSmallHeart(ctx, 0, -330, 18, 'rgba(255,148,170,0.85)');
  ctx.restore();
}

function drawSmallHeart(ctx, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.35);
  ctx.bezierCurveTo(-size, -size * 0.4, -size * 1.1, size * 0.55, 0, size * 1.15);
  ctx.bezierCurveTo(size * 1.1, size * 0.55, size, -size * 0.4, 0, size * 0.35);
  ctx.fill();
  ctx.restore();
}

/**
 * Generates crisp museum plaque texture ("For Luna" + love message)
 */
export function createPlaqueTexture(title, text) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Thin metallic gold/ivory border
  ctx.strokeStyle = 'rgba(255,248,236,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

  // Title
  ctx.fillStyle = '#f8f5ef';
  ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(title || 'For Maria', canvas.width / 2, 128);

  // Divider line
  ctx.strokeStyle = 'rgba(235, 165, 178, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 75, 158);
  ctx.lineTo(canvas.width / 2 + 75, 158);
  ctx.stroke();

  // Wrapped body text
  ctx.fillStyle = 'rgba(242,238,232,0.82)';
  ctx.font = '400 28px Inter, system-ui, sans-serif';
  wrapText(ctx, text || '', canvas.width / 2, 222, 840, 42);

  // Subtle click cue
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.font = '500 20px Inter, system-ui, sans-serif';
  ctx.fillText('Click to read closer', canvas.width / 2, 446);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
      lines++;
      if (lines >= 5) break;
    } else {
      line = testLine;
    }
  }
  if (lines < 5) ctx.fillText(line.trim(), x, currY);
}

/**
 * Generates and updates the live 3D Proposal Wall Screen texture
 * matching the video (cute kitty + "Will you marry me?" + Yes/No OR "forever starts now ❤️")
 */
export function createProposalScreenController() {
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  function render({ question, fromName, yesFinalMessage, accepted, noCount, noPrompts }) {
    // Warm ivory screen backdrop
    const grad = ctx.createRadialGradient(640, 360, 80, 640, 360, 720);
    grad.addColorStop(0, '#fcfbf8');
    grad.addColorStop(1, '#edeae2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1280, 720);

    // Subtle top-right close circle
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.beginPath();
    ctx.arc(1218, 60, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b6661';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1210, 52);
    ctx.lineTo(1226, 68);
    ctx.moveTo(1226, 52);
    ctx.lineTo(1210, 68);
    ctx.stroke();

    if (accepted) {
      // Halo of joyful colorful hearts around kitty
      const heartColors = ['#e03c68', '#f28aa3', '#f5b857', '#d44c79', '#ff7096'];
      for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2;
        const rad = 165 + (i % 2) * 32;
        const hx = 640 + Math.cos(angle) * rad;
        const hy = 275 + Math.sin(angle) * (rad * 0.85);
        drawSmallHeart(ctx, hx, hy, 12 + (i % 3) * 4, heartColors[i % heartColors.length]);
      }

      drawCanvasKitty(ctx, 640, 278, 1.25, true);

      // "forever starts now ❤️"
      ctx.fillStyle = '#241f1d';
      ctx.font = '500 62px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(yesFinalMessage || 'forever starts now ❤️', 640, 498);

      // Sender signature
      ctx.fillStyle = '#7c7570';
      ctx.font = '400 30px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(fromName || 'Akash', 640, 562);
    } else {
      drawCanvasKitty(ctx, 640, 200, 1.05, false);

      // Question text
      ctx.fillStyle = '#241f1d';
      ctx.font = '500 50px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(question || 'Can we stop fighting and hug? 🥺❤️', 640, 385);

      if (noCount > 0 && Array.isArray(noPrompts) && noPrompts.length > 0) {
        const prompt = noPrompts[Math.min(noCount - 1, noPrompts.length - 1)];
        ctx.fillStyle = '#7f746f';
        ctx.font = '400 32px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(prompt, 640, 438);
      }

      // Yes & No pill buttons (matching video scale progression)
      const yesW = Math.min(250 + noCount * 165, 860);
      const yesH = Math.min(82 + noCount * 18, 154);
      const noW = Math.max(210 - noCount * 35, 92);
      const noH = Math.max(82 - noCount * 10, 48);
      const gap = 36;
      const totalW = yesW + gap + noW;
      const startX = (1280 - totalW) / 2;
      const centerY = 535;

      // Yes button (berry-rose)
      ctx.fillStyle = '#bf3662';
      ctx.beginPath();
      ctx.roundRect(startX, centerY - yesH / 2, yesW, yesH, yesH / 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${Math.min(34 + noCount * 9, 64)}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Yes', startX + yesW / 2, centerY + 2);

      // No button (soft white pill)
      const noX = startX + yesW + gap;
      ctx.fillStyle = '#f8f6f2';
      ctx.strokeStyle = 'rgba(0,0,0,0.12)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(noX, centerY - noH / 2, noW, noH, noH / 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#534c49';
      ctx.font = `500 ${Math.max(28 - noCount * 4, 16)}px Inter, sans-serif`;
      ctx.fillText('No', noX + noW / 2, centerY + 1);
      ctx.textBaseline = 'alphabetic';
    }

    texture.needsUpdate = true;
  }

  return { texture, render };
}

function drawCanvasKitty(ctx, x, y, s, happy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  ctx.lineWidth = 5;
  ctx.strokeStyle = '#4b3b36';
  ctx.fillStyle = '#ffffff';

  // Ears
  ctx.beginPath();
  ctx.moveTo(-58, -32);
  ctx.lineTo(-68, -88);
  ctx.lineTo(-20, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(58, -32);
  ctx.lineTo(68, -88);
  ctx.lineTo(20, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner pink ears
  ctx.fillStyle = '#f6bcc8';
  ctx.beginPath();
  ctx.moveTo(-54, -40);
  ctx.lineTo(-60, -74);
  ctx.lineTo(-30, -56);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(54, -40);
  ctx.lineTo(60, -74);
  ctx.lineTo(30, -56);
  ctx.closePath();
  ctx.fill();

  // Body
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 56, 48, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.beginPath();
  ctx.ellipse(0, -14, 68, 56, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Whiskers
  ctx.lineWidth = 3.5;
  [[-58, -14, -84, -20], [-58, -2, -84, 0], [58, -14, 84, -20], [58, -2, 84, 0]].forEach(
    ([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  );

  // Blush cheeks
  ctx.fillStyle = 'rgba(244,142,163,0.55)';
  ctx.beginPath();
  ctx.ellipse(-40, 2, 13, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(40, 2, 13, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  if (happy) {
    ctx.strokeStyle = '#3b2c27';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-26, -12, 11, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(26, -12, 11, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#3b2c27';
    ctx.beginPath();
    ctx.arc(-26, -14, 7.5, 0, Math.PI * 2);
    ctx.arc(26, -14, 7.5, 0, Math.PI * 2);
    ctx.fill();
    // Cute shine
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-28, -17, 2.5, 0, Math.PI * 2);
    ctx.arc(24, -17, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute cat mouth (:3)
  ctx.strokeStyle = '#4b3b36';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-6, 4, 7, 0, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(6, 4, 7, 0, Math.PI);
  ctx.stroke();

  // Heart held in paws
  drawSmallHeart(ctx, 0, 42, 22, '#df345d');

  // Little white paws holding the heart
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#4b3b36';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(-22, 62, 13, 10, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(22, 62, 13, 10, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Generates subtle polished travertine / warm light-stone floor texture
 */
export function createFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dbd6cc';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle large museum floor tiles
  ctx.strokeStyle = 'rgba(130, 120, 108, 0.16)';
  ctx.lineWidth = 2;
  const step = 128;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle organic stone speckles
  for (let i = 0; i < 650; i++) {
    const x = (i * 193) % 512;
    const y = (i * 137) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,252,245,0.22)' : 'rgba(140,132,120,0.09)';
    ctx.fillRect(x, y, 3 + (i % 6), 2 + (i % 4));
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 14);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Generates "Our Museum" classic golden header sign above entrance doors
 */
export function createEntranceSignTexture(title) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1ede5';
  ctx.fillRect(0, 0, 768, 160);

  ctx.fillStyle = '#332c26';
  ctx.font = '600 66px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title || 'Our Museum', 384, 82);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
