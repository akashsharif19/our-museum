import * as THREE from 'three';

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Builds a seamless 1024x512 equirectangular head texture with the real cropped face
 * feathered organically into the matching skin tone at u = 0.25 (+Z front of head).
 */
function createBlendedFaceTexture(faceUrl, skinHex) {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let loadedImg = null;

  function redraw(nextSkinHex) {
    // Smooth warm skin base across entire sphere
    ctx.fillStyle = nextSkinHex || skinHex || '#e5b293';
    ctx.fillRect(0, 0, W, H);

    if (!loadedImg) {
      texture.needsUpdate = true;
      return;
    }

    // Prepare feathered oval cutout of the real face on an offscreen canvas
    const fw = 360;
    const fh = 360;
    const off = document.createElement('canvas');
    off.width = fw;
    off.height = fh;
    const octx = off.getContext('2d');

    // Draw face image cleanly centered
    octx.drawImage(loadedImg, 0, 0, fw, fh);

    // Apply soft elliptical alpha feather so edges dissolve seamlessly into 3D skin!
    octx.globalCompositeOperation = 'destination-in';
    octx.save();
    octx.translate(fw / 2, fh / 2);
    octx.scale(0.86, 1.0); // Natural oval face contour
    const maskGrad = octx.createRadialGradient(0, 0, fw * 0.28, 0, 0, fw * 0.48);
    maskGrad.addColorStop(0, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(0.68, 'rgba(0,0,0,0.98)');
    maskGrad.addColorStop(0.88, 'rgba(0,0,0,0.45)');
    maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
    octx.fillStyle = maskGrad;
    octx.fillRect(-fw, -fh, fw * 2, fh * 2);
    octx.restore();

    // Composite onto front (+Z) of equirectangular sphere (u = 0.25 -> cx = 256)
    // Using 1:1 draw dimensions so 1:1 Pixar face crops have zero aspect distortion!
    const drawW = 286;
    const drawH = 286;
    const cx = W * 0.25;
    const cy = H * 0.505;
    ctx.drawImage(off, cx - drawW / 2, cy - drawH / 2, drawW, drawH);

    texture.needsUpdate = true;
  }

  redraw(skinHex);

  if (faceUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      loadedImg = img;
      redraw(skinHex);
    };
    img.src = faceUrl;
  }

  return { texture, redraw };
}

/**
 * Builds an articulated stylized humanoid avatar (boy or girl)
 * with smooth connected joints, optional real face photo projection,
 * tailored hairstyle, and velvet diamond ring box for the proposal.
 */
function createAvatar(gender, palette) {
  const isBoy = gender === 'boy';
  const root = new THREE.Group();
  const hasRealFace = Boolean(palette.faceImage);

  const faceTexCtrl = hasRealFace
    ? createBlendedFaceTexture(palette.faceImage, palette.skin)
    : null;

  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.62, metalness: 0.02 }),
    headSkin: hasRealFace
      ? new THREE.MeshStandardMaterial({
          map: faceTexCtrl.texture,
          roughness: 0.52,
          metalness: 0.01,
        })
      : new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.62, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.78, metalness: 0.04 }),
    torso: new THREE.MeshStandardMaterial({
      color: isBoy ? palette.shirtBody : palette.top,
      roughness: 0.7,
      metalness: 0.03,
    }),
    sleeve: new THREE.MeshStandardMaterial({
      color: isBoy ? palette.shirtSleeves : palette.top,
      roughness: 0.7,
      metalness: 0.03,
    }),
    pants: new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.74, metalness: 0.03 }),
    shoes: new THREE.MeshStandardMaterial({ color: palette.shoes, roughness: 0.42, metalness: 0.05 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x1b1514, roughness: 0.2 }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    blush: new THREE.MeshBasicMaterial({ color: 0xee8598, transparent: true, opacity: 0.36 }),
    sole: new THREE.MeshStandardMaterial({ color: 0xd8d5cf, roughness: 0.8 }),
  };

  const hipHeight = isBoy ? 0.88 : 0.83;
  const hips = new THREE.Group();
  hips.position.y = hipHeight;
  root.add(hips);

  // Smooth connected Pelvis / Waist
  const pelvis = new THREE.Mesh(
    new THREE.CapsuleGeometry(isBoy ? 0.135 : 0.128, 0.09, 10, 18),
    mats.pants
  );
  pelvis.scale.set(1.12, 1, 0.82);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Torso pivot
  const torso = new THREE.Group();
  torso.position.y = 0.04;
  hips.add(torso);

  const chestH = isBoy ? 0.40 : 0.35;
  const chest = new THREE.Mesh(
    new THREE.CapsuleGeometry(isBoy ? 0.15 : 0.132, chestH * 0.64, 12, 20),
    mats.torso
  );
  chest.position.y = chestH * 0.56;
  chest.scale.set(isBoy ? 1.12 : 1.04, 1, 0.76);
  chest.castShadow = true;
  torso.add(chest);

  // Collar trim / high-waisted band
  if (isBoy) {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.014, 8, 20),
      mats.sleeve
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = chestH + 0.065;
    torso.add(collar);
  } else {
    const waistBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.136, 0.05, 18),
      mats.pants
    );
    waistBand.scale.set(1.06, 1, 0.78);
    waistBand.position.y = 0.025;
    torso.add(waistBand);
  }

  // Neck + Head pivot
  const head = new THREE.Group();
  head.position.y = chestH + 0.11;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 0.12, 14), mats.skin);
  neck.position.y = 0.015;
  head.add(neck);

  // Slightly larger charming stylized head so real faces read super clearly!
  const headRadius = isBoy ? 0.168 : 0.158;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 36, 32), mats.headSkin);
  skull.position.y = 0.178;
  skull.scale.set(0.95, 1.06, 0.94);
  skull.castShadow = true;
  head.add(skull);

  // Ears (positioned naturally at sides)
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 12), mats.skin);
    ear.position.set(side * (headRadius * 0.92), 0.17, -0.015);
    ear.scale.set(0.65, 1.1, 0.85);
    head.add(ear);
  });

  // Fallback stylized face features ONLY if no real face photo is configured
  if (!hasRealFace) {
    const faceZ = headRadius * 0.89;
    [-0.046, 0.046].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 12), mats.eye);
      eye.position.set(ex, 0.185, faceZ);
      eye.scale.set(1, 1.15, 0.6);
      head.add(eye);

      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), mats.white);
      shine.position.set(ex - 0.005, 0.192, faceZ + 0.01);
      head.add(shine);

      const blush = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), mats.blush);
      blush.position.set(ex * 1.48, 0.148, faceZ + 0.002);
      head.add(blush);
    });

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.022, 0.0045, 6, 14, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x8c4749 })
    );
    smile.position.set(0, 0.132, faceZ + 0.003);
    smile.rotation.z = Math.PI;
    head.add(smile);
  }

  // HAIR — carefully sculpted to frame Akash's & Maria's real faces cleanly!
  const hairGroup = new THREE.Group();
  hairGroup.position.y = 0.178;
  head.add(hairGroup);

  if (isBoy) {
    // Neat styled dark hair (short clean sides, soft textured top crown, clear forehead!)
    const backCap = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.03, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.68),
      mats.hair
    );
    backCap.position.set(0, 0.025, -0.025);
    backCap.rotation.x = -0.34;
    backCap.scale.set(0.97, 1.04, 0.96);
    backCap.castShadow = true;
    hairGroup.add(backCap);

    // Subtle textured styled top tuft (matching Akash's real hairstyle!)
    const topTufts = [
      [0, 0.155, 0.02, 0.068],
      [-0.055, 0.14, 0.01, 0.058],
      [0.055, 0.14, 0.01, 0.058],
      [0, 0.13, -0.055, 0.078],
      [-0.085, 0.085, -0.04, 0.062],
      [0.085, 0.085, -0.04, 0.062],
      [-0.085, 0.025, -0.085, 0.066],
      [0.085, 0.025, -0.085, 0.066],
      [0, 0.035, -0.11, 0.082],
      [0, -0.03, -0.112, 0.068],
    ];
    topTufts.forEach(([cx, cy, cz, r]) => {
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), mats.hair);
      tuft.position.set(cx, cy, cz);
      tuft.castShadow = true;
      hairGroup.add(tuft);
    });
  } else {
    // Soft wavy shoulder-length dark hair with center/side part framing Maria's face cleanly!
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.05, 26, 24),
      mats.hair
    );
    crown.position.set(0, 0.028, -0.038);
    crown.scale.set(1.02, 1.05, 0.98);
    crown.castShadow = true;
    hairGroup.add(crown);

    // Soft side-parted framing sweeps above temples (keeps forehead, bindi & eyes 100% clear!)
    [-1, 1].forEach((side) => {
      const templeSweep = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.036, 0.11, 8, 12),
        mats.hair
      );
      templeSweep.position.set(side * 0.102, 0.102, 0.048);
      templeSweep.rotation.z = side * 0.58;
      templeSweep.rotation.x = 0.16;
      hairGroup.add(templeSweep);

      // Soft wavy cheek-framing side locks flowing to shoulders
      const sideLock = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.044, 0.24, 10, 14),
        mats.hair
      );
      sideLock.position.set(side * 0.145, -0.085, -0.012);
      sideLock.rotation.z = side * 0.12;
      sideLock.castShadow = true;
      hairGroup.add(sideLock);
    });

    // Flowing wavy back hair cascade
    const backHair = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.152, 0.34, 12, 20),
      mats.hair
    );
    backHair.position.set(0, -0.185, -0.095);
    backHair.scale.set(1.14, 1, 0.56);
    backHair.rotation.x = 0.09;
    backHair.castShadow = true;
    hairGroup.add(backHair);
  }

  // ARMS — with seamless Shoulder, Elbow, and Wrist joint spheres (zero gaps!)
  const buildArm = (side) => {
    const armRadius = isBoy ? 0.046 : 0.039;
    const forearmRadius = isBoy ? 0.040 : 0.034;

    const shoulder = new THREE.Group();
    shoulder.position.set(side * (isBoy ? 0.168 : 0.142), chestH + 0.005, 0);
    torso.add(shoulder);

    // Rounded shoulder cap seamlessly merging into torso
    const shoulderCap = new THREE.Mesh(
      new THREE.SphereGeometry(armRadius * 1.15, 14, 14),
      mats.sleeve
    );
    shoulderCap.castShadow = true;
    shoulder.add(shoulderCap);

    const upperLen = isBoy ? 0.25 : 0.225;
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(armRadius, forearmRadius * 1.05, upperLen, 14),
      mats.sleeve
    );
    upper.position.y = -upperLen * 0.5;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen;
    shoulder.add(elbow);

    // Seamless elbow joint sphere
    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(forearmRadius * 1.06, 12, 12),
      mats.sleeve
    );
    elbow.add(elbowCap);

    const lowerLen = isBoy ? 0.23 : 0.21;
    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(forearmRadius, forearmRadius * 0.85, lowerLen, 14),
      mats.sleeve
    );
    lower.position.y = -lowerLen * 0.5;
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(
      new THREE.SphereGeometry(isBoy ? 0.039 : 0.034, 14, 14),
      mats.skin
    );
    hand.position.y = -lowerLen - 0.022;
    hand.scale.set(0.95, 1.1, 0.85);
    elbow.add(hand);

    return { shoulder, elbow, hand };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // RING BOX + SPARKLING DIAMOND RING (attached to boy's right hand!)
  let ringBox = null;
  let ringLid = null;
  let diamondGlow = null;

  if (isBoy) {
    ringBox = new THREE.Group();
    ringBox.position.set(-0.04, -0.03, 0.08);
    ringBox.visible = false;
    rightArm.hand.add(ringBox);

    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x3b111c,
      roughness: 0.85,
      metalness: 0.05,
    });
    const innerVelvetMat = new THREE.MeshStandardMaterial({
      color: 0xf7eef0,
      roughness: 0.9,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf0c96e,
      roughness: 0.2,
      metalness: 0.9,
    });
    const diamondMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xdff5ff,
      emissiveIntensity: 0.9,
      roughness: 0.05,
      metalness: 0.3,
    });

    const boxBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.055, 0.11), velvetMat);
    ringBox.add(boxBase);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.09), innerVelvetMat);
    cushion.position.y = 0.026;
    ringBox.add(cushion);

    ringLid = new THREE.Group();
    ringLid.position.set(0, 0.028, -0.055);
    ringBox.add(ringLid);
    const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.11), velvetMat);
    lidMesh.position.set(0, 0.014, 0.055);
    ringLid.add(lidMesh);
    ringLid.rotation.x = -1.75;

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0045, 8, 18), goldMat);
    band.position.set(0, 0.05, 0);
    ringBox.add(band);

    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.016, 0), diamondMat);
    diamond.position.set(0, 0.075, 0);
    ringBox.add(diamond);

    diamondGlow = new THREE.PointLight(0xfff4d6, 0.8, 1.5);
    diamondGlow.position.set(0, 0.12, 0.05);
    ringBox.add(diamondGlow);
  }

  // LEGS — with seamless Hip & Knee joint spheres (zero gaps!)
  const buildLeg = (side) => {
    const thighR = isBoy ? 0.068 : 0.062;
    const kneeR = isBoy ? 0.056 : 0.051;
    const ankleR = isBoy ? 0.048 : 0.044;

    const hip = new THREE.Group();
    hip.position.set(side * (isBoy ? 0.082 : 0.074), -0.03, 0);
    hips.add(hip);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(thighR, 14, 14), mats.pants);
    hip.add(hipJoint);

    const thighLen = isBoy ? 0.41 : 0.385;
    const thigh = new THREE.Mesh(
      new THREE.CylinderGeometry(thighR, kneeR, thighLen, 16),
      mats.pants
    );
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    hip.add(knee);

    // Seamless knee joint sphere
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(kneeR * 1.02, 14, 14), mats.pants);
    knee.add(kneeJoint);

    const shinLen = isBoy ? 0.39 : 0.365;
    const shin = new THREE.Mesh(
      new THREE.CylinderGeometry(kneeR, ankleR, shinLen, 16),
      mats.pants
    );
    shin.position.y = -shinLen * 0.5;
    shin.castShadow = true;
    knee.add(shin);

    // Clean White Sneaker
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -shinLen - 0.015, 0.038);
    knee.add(footGroup);

    const sneaker = new THREE.Mesh(
      new THREE.BoxGeometry(isBoy ? 0.094 : 0.084, 0.068, isBoy ? 0.21 : 0.19),
      mats.shoes
    );
    sneaker.castShadow = true;
    footGroup.add(sneaker);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(isBoy ? 0.098 : 0.088, 0.022, isBoy ? 0.216 : 0.196),
      mats.sole
    );
    sole.position.y = -0.032;
    footGroup.add(sole);

    return { hip, knee, footGroup };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    root,
    hips,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    ringBox,
    ringLid,
    diamondGlow,
    hipHeight,
    mats,
    updateColors(nextPalette) {
      mats.skin.color.set(nextPalette.skin);
      if (faceTexCtrl) {
        faceTexCtrl.redraw(nextPalette.skin);
      } else {
        mats.headSkin.color.set(nextPalette.skin);
      }
      mats.hair.color.set(nextPalette.hair);
      mats.torso.color.set(isBoy ? nextPalette.shirtBody : nextPalette.top);
      mats.sleeve.color.set(isBoy ? nextPalette.shirtSleeves : nextPalette.top);
      mats.pants.color.set(nextPalette.pants);
      mats.shoes.color.set(nextPalette.shoes);
    },
  };
}

/**
 * Builds the Couple controller combining Boy (screen left) and Girl (screen right),
 * smoothly handling idle, hand-in-hand walking, proposal kneel, celebration, and kiss!
 */
export function buildCouple(scene, config) {
  const group = new THREE.Group();
  scene.add(group);

  const boy = createAvatar('boy', config.boyAvatar);
  const girl = createAvatar('girl', config.girlAvatar);

  // When couple.group.rotation.y = Math.PI (walking toward -Z),
  // local +X is screen LEFT (Boy) and local -X is screen RIGHT (Girl)!
  boy.root.position.set(0.32, 0, 0);
  girl.root.position.set(-0.32, 0, 0);

  group.add(boy.root);
  group.add(girl.root);

  // Anchor markers for floating UI badges ("• Akash", "• Anni" & "please say yes 🥺")
  const boyNameAnchor = new THREE.Object3D();
  boyNameAnchor.position.set(0, 0.48, 0);
  boy.head.add(boyNameAnchor);

  const girlNameAnchor = new THREE.Object3D();
  girlNameAnchor.position.set(0, 0.46, 0);
  girl.head.add(girlNameAnchor);

  const boyBubbleAnchor = new THREE.Object3D();
  boyBubbleAnchor.position.set(0, 0.72, 0);
  boy.head.add(boyBubbleAnchor);

  let walkPhase = 0;

  function applyPose(dt, elapsed, state) {
    const mode = state.mode || 'idle';
    const spd = state.speed || 0;
    const k = 7.5;

    if (mode === 'walk' && spd > 0.02) {
      walkPhase += dt * (4.2 + spd * 1.4);
    }

    const swing = mode === 'walk' ? Math.sin(walkPhase) : 0;
    const bounce =
      mode === 'walk'
        ? Math.abs(Math.cos(walkPhase)) * 0.03
        : Math.sin(elapsed * 2.1) * 0.008;

    let boyX = 0.31;
    let boyZ = 0;
    let boyRotY = 0;
    let girlX = -0.31;
    let girlZ = 0;
    let girlRotY = 0;

    let boyHipY = boy.hipHeight + bounce;
    let girlHipY = girl.hipHeight + bounce;

    let boyTorsoX = 0;
    let girlTorsoX = 0;
    let boyHeadX = 0;
    let boyHeadY = 0;
    let boyHeadZ = 0;
    let girlHeadX = 0;
    let girlHeadY = 0;
    let girlHeadZ = 0;

    // Inner hands naturally clasp together!
    let bLA = { sx: -0.05, sz: -0.26, ex: -0.16 }; // Boy's inner arm toward Girl
    let bRA = { sx: 0, sz: 0.06, ex: -0.1 }; // Boy's outer arm
    let gLA = { sx: 0, sz: -0.06, ex: -0.1 }; // Girl's outer arm
    let gRA = { sx: -0.05, sz: 0.26, ex: -0.16 }; // Girl's inner arm toward Boy

    let bLL = { hx: 0, kx: 0 };
    let bRL = { hx: 0, kx: 0 };
    let gLL = { hx: 0, kx: 0 };
    let gRL = { hx: 0, kx: 0 };

    if (mode === 'walk') {
      bLA = { sx: -0.08 + swing * 0.07, sz: -0.28, ex: -0.18 };
      bRA = { sx: swing * 0.42, sz: 0.06, ex: -0.16 - Math.max(0, -swing) * 0.2 };
      gLA = { sx: -swing * 0.42, sz: -0.06, ex: -0.16 - Math.max(0, swing) * 0.2 };
      gRA = { sx: -0.08 + swing * 0.07, sz: 0.28, ex: -0.18 };

      bLL = { hx: -swing * 0.5, kx: Math.max(0, swing) * 0.52 };
      bRL = { hx: swing * 0.5, kx: Math.max(0, -swing) * 0.52 };
      gLL = { hx: swing * 0.48, kx: Math.max(0, -swing) * 0.5 };
      gRL = { hx: -swing * 0.48, kx: Math.max(0, swing) * 0.5 };
    } else if (mode === 'propose') {
      boyX = 0.84;
      boyZ = 0.05;
      boyRotY = -Math.PI / 2;
      girlX = -0.58;
      girlZ = 0.05;
      girlRotY = Math.PI / 2;

      boyHipY = 0.52;
      boyTorsoX = 0.08;
      boyHeadX = -0.22;
      bLL = { hx: -1.42, kx: 1.44 };
      bRL = { hx: 0.24, kx: 1.48 };
      bRA = { sx: -1.08, sz: -0.12, ex: -0.52 };
      bLA = { sx: -0.96, sz: 0.16, ex: -0.62 };

      girlHipY = girl.hipHeight + Math.sin(elapsed * 2.5) * 0.008;
      girlTorsoX = 0.04;
      girlHeadX = 0.16;
      gRA = { sx: -1.35, sz: -0.24, ex: -1.3 };
      gLA = { sx: -0.22, sz: -0.1, ex: -0.4 };
    } else if (mode === 'celebrate') {
      boyX = 0.66;
      boyZ = 0.05;
      boyRotY = -Math.PI / 2;
      girlX = -0.56;
      girlZ = 0.05;
      girlRotY = Math.PI / 2;

      const joyBob = Math.abs(Math.sin(elapsed * 3.8)) * 0.025;
      boyHipY = boy.hipHeight + joyBob;
      girlHipY = girl.hipHeight + joyBob;
      bLA = { sx: -0.25, sz: -0.16, ex: -0.35 };
      bRA = { sx: -0.25, sz: 0.16, ex: -0.35 };
      gLA = { sx: -0.25, sz: -0.16, ex: -0.35 };
      gRA = { sx: -0.25, sz: 0.16, ex: -0.35 };
    } else if (mode === 'kiss') {
      boyX = 0.24;
      boyZ = 0.02;
      boyRotY = -Math.PI / 2;
      girlX = -0.22;
      girlZ = 0.02;
      girlRotY = Math.PI / 2;

      boyHipY = boy.hipHeight - 0.05;
      boyTorsoX = 0.14;
      boyHeadX = 0.15;
      boyHeadZ = 0.12;
      bLL = { hx: -0.2, kx: 0.3 };
      bRL = { hx: 0.12, kx: 0.2 };
      bLA = { sx: -0.82, sz: -0.22, ex: -0.68 };
      bRA = { sx: -0.82, sz: 0.22, ex: -0.68 };

      girlHipY = girl.hipHeight + 0.01;
      girlTorsoX = 0.08;
      girlHeadX = -0.2;
      girlHeadZ = -0.12;
      gLA = { sx: -1.22, sz: -0.18, ex: -0.92 };
      gRA = { sx: -1.22, sz: 0.18, ex: -0.92 };
    } else {
      boyHeadY = Math.sin(elapsed * 0.7) * 0.1;
      girlHeadY = -Math.sin(elapsed * 0.7) * 0.1;
    }

    boy.root.position.x = damp(boy.root.position.x, boyX, k, dt);
    boy.root.position.z = damp(boy.root.position.z, boyZ, k, dt);
    boy.root.rotation.y = damp(boy.root.rotation.y, boyRotY, k, dt);
    boy.hips.position.y = damp(boy.hips.position.y, boyHipY, k, dt);
    boy.torso.rotation.x = damp(boy.torso.rotation.x, boyTorsoX, k, dt);
    boy.head.rotation.x = damp(boy.head.rotation.x, boyHeadX, k, dt);
    boy.head.rotation.y = damp(boy.head.rotation.y, boyHeadY, k, dt);
    boy.head.rotation.z = damp(boy.head.rotation.z, boyHeadZ, k, dt);

    girl.root.position.x = damp(girl.root.position.x, girlX, k, dt);
    girl.root.position.z = damp(girl.root.position.z, girlZ, k, dt);
    girl.root.rotation.y = damp(girl.root.rotation.y, girlRotY, k, dt);
    girl.hips.position.y = damp(girl.hips.position.y, girlHipY, k, dt);
    girl.torso.rotation.x = damp(girl.torso.rotation.x, girlTorsoX, k, dt);
    girl.head.rotation.x = damp(girl.head.rotation.x, girlHeadX, k, dt);
    girl.head.rotation.y = damp(girl.head.rotation.y, girlHeadY, k, dt);
    girl.head.rotation.z = damp(girl.head.rotation.z, girlHeadZ, k, dt);

    const applyLimb = (arm, target) => {
      arm.shoulder.rotation.x = damp(arm.shoulder.rotation.x, target.sx, k, dt);
      arm.shoulder.rotation.z = damp(arm.shoulder.rotation.z, target.sz, k, dt);
      arm.elbow.rotation.x = damp(arm.elbow.rotation.x, target.ex, k, dt);
    };
    const applyLeg = (leg, target) => {
      leg.hip.rotation.x = damp(leg.hip.rotation.x, target.hx, k, dt);
      leg.knee.rotation.x = damp(leg.knee.rotation.x, target.kx, k, dt);
    };

    applyLimb(boy.leftArm, bLA);
    applyLimb(boy.rightArm, bRA);
    applyLimb(girl.leftArm, gLA);
    applyLimb(girl.rightArm, gRA);

    applyLeg(boy.leftLeg, bLL);
    applyLeg(boy.rightLeg, bRL);
    applyLeg(girl.leftLeg, gLL);
    applyLeg(girl.rightLeg, gRL);

    if (boy.ringBox) {
      const showBox = mode === 'propose';
      boy.ringBox.visible = showBox;
      if (showBox && boy.diamondGlow) {
        boy.diamondGlow.intensity = 0.75 + Math.sin(elapsed * 8) * 0.35;
      }
    }
  }

  return {
    group,
    boy,
    girl,
    boyNameAnchor,
    girlNameAnchor,
    boyBubbleAnchor,
    applyPose,
    updateColors(nextConfig) {
      boy.updateColors(nextConfig.boyAvatar);
      girl.updateColors(nextConfig.girlAvatar);
    },
  };
}
