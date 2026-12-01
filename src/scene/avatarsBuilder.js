import * as THREE from 'three';

function damp(current, target, lambda, dt) {
  return THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
}

/**
 * Builds an articulated stylized humanoid avatar (boy or girl)
 * with smooth capsules, expressive face, detailed hair, and optional ring box.
 */
function createAvatar(gender, palette) {
  const isBoy = gender === 'boy';
  const root = new THREE.Group();

  // Materials stored so colors can update live from Customize drawer
  const mats = {
    skin: new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.65, metalness: 0.02 }),
    hair: new THREE.MeshStandardMaterial({ color: palette.hair, roughness: 0.78, metalness: 0.04 }),
    torso: new THREE.MeshStandardMaterial({
      color: isBoy ? palette.shirtBody : palette.top,
      roughness: 0.72,
      metalness: 0.03,
    }),
    sleeve: new THREE.MeshStandardMaterial({
      color: isBoy ? palette.shirtSleeves : palette.top,
      roughness: 0.72,
      metalness: 0.03,
    }),
    pants: new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.75, metalness: 0.03 }),
    shoes: new THREE.MeshStandardMaterial({ color: palette.shoes, roughness: 0.45, metalness: 0.05 }),
    eye: new THREE.MeshStandardMaterial({ color: 0x1b1514, roughness: 0.2 }),
    white: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    blush: new THREE.MeshBasicMaterial({ color: 0xee8598, transparent: true, opacity: 0.36 }),
    sole: new THREE.MeshStandardMaterial({ color: 0xd8d5cf, roughness: 0.8 }),
  };

  const hipHeight = isBoy ? 0.88 : 0.83;
  const hips = new THREE.Group();
  hips.position.y = hipHeight;
  root.add(hips);

  // Pelvis / Waist
  const pelvis = new THREE.Mesh(
    new THREE.CapsuleGeometry(isBoy ? 0.135 : 0.13, 0.07, 8, 16),
    mats.pants
  );
  pelvis.scale.set(1.12, 1, 0.84);
  pelvis.castShadow = true;
  hips.add(pelvis);

  // Torso pivot
  const torso = new THREE.Group();
  torso.position.y = 0.06;
  hips.add(torso);

  const chestH = isBoy ? 0.38 : 0.33;
  const chest = new THREE.Mesh(
    new THREE.CapsuleGeometry(isBoy ? 0.155 : 0.135, chestH * 0.56, 10, 18),
    mats.torso
  );
  chest.position.y = chestH * 0.56;
  chest.scale.set(isBoy ? 1.12 : 1.04, 1, 0.76);
  chest.castShadow = true;
  torso.add(chest);

  // Subtle pink collar trim on boy's raglan shirt or waist band on girl
  if (isBoy) {
    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.014, 8, 20),
      mats.sleeve
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.y = chestH + 0.06;
    torso.add(collar);
  } else {
    const waistBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.125, 0.132, 0.04, 16),
      mats.pants
    );
    waistBand.scale.set(1.06, 1, 0.78);
    waistBand.position.y = 0.02;
    torso.add(waistBand);
  }

  // Neck + Head pivot
  const head = new THREE.Group();
  head.position.y = chestH + 0.12;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.1, 12), mats.skin);
  neck.position.y = 0.01;
  head.add(neck);

  const headRadius = isBoy ? 0.145 : 0.138;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 24, 24), mats.skin);
  skull.position.y = 0.16;
  skull.scale.set(0.95, 1.04, 0.96);
  skull.castShadow = true;
  head.add(skull);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), mats.skin);
    ear.position.set(side * (headRadius * 0.92), 0.15, -0.01);
    head.add(ear);
  });

  // Cute Face (facing +Z in local space!)
  const faceZ = headRadius * 0.89;
  [-0.046, 0.046].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.017, 12, 12), mats.eye);
    eye.position.set(ex, 0.168, faceZ);
    eye.scale.set(1, 1.15, 0.6);
    head.add(eye);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 8, 8), mats.white);
    shine.position.set(ex - 0.005, 0.175, faceZ + 0.01);
    head.add(shine);

    // Subtle rosy cheek blush
    const blush = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), mats.blush);
    blush.position.set(ex * 1.48, 0.132, faceZ + 0.002);
    head.add(blush);
  });

  // Little nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 10), mats.skin);
  nose.position.set(0, 0.142, faceZ + 0.014);
  head.add(nose);

  // Gentle smile
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.022, 0.0045, 6, 14, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x8c4749 })
  );
  smile.position.set(0, 0.115, faceZ + 0.003);
  smile.rotation.z = Math.PI;
  head.add(smile);

  // HAIR
  const hairGroup = new THREE.Group();
  hairGroup.position.y = 0.16;
  head.add(hairGroup);

  if (isBoy) {
    // Voluminous fluffy curly dark hair (matches Theo in 00:09 - 00:25!)
    const curlOffsets = [
      [0, 0.11, 0.01, 0.088],
      [-0.075, 0.09, 0.04, 0.072],
      [0.075, 0.09, 0.04, 0.072],
      [-0.035, 0.125, 0.065, 0.064],
      [0.04, 0.12, 0.065, 0.064],
      [0, 0.095, 0.098, 0.056],
      [-0.095, 0.045, 0.045, 0.058],
      [0.095, 0.045, 0.045, 0.058],
      [-0.108, 0.01, -0.02, 0.062],
      [0.108, 0.01, -0.02, 0.062],
      [-0.07, 0.075, -0.08, 0.078],
      [0.07, 0.075, -0.08, 0.078],
      [0, 0.06, -0.105, 0.084],
      [-0.06, -0.01, -0.105, 0.064],
      [0.06, -0.01, -0.105, 0.064],
      [0, -0.025, -0.112, 0.065],
    ];
    curlOffsets.forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), mats.hair);
      puff.position.set(cx, cy, cz);
      puff.castShadow = true;
      hairGroup.add(puff);
    });
  } else {
    // Sleek long dark hair with cute bangs (matches Luna in 00:09 - 00:25!)
    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(headRadius * 1.07, 22, 22),
      mats.hair
    );
    crown.position.set(0, 0.02, -0.018);
    crown.scale.set(1.01, 1.05, 1.03);
    crown.castShadow = true;
    hairGroup.add(crown);

    // Cute front bangs
    for (let i = -2; i <= 2; i++) {
      const bang = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.048, 6, 10), mats.hair);
      bang.position.set(i * 0.036, 0.078, headRadius * 0.82 - Math.abs(i) * 0.014);
      bang.rotation.x = 0.22;
      bang.rotation.z = -i * 0.08;
      hairGroup.add(bang);
    }

    // Side locks framing face
    [-1, 1].forEach((side) => {
      const lock = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 8, 12), mats.hair);
      lock.position.set(side * 0.12, -0.09, 0.015);
      lock.rotation.z = side * 0.08;
      lock.castShadow = true;
      hairGroup.add(lock);
    });

    // Flowing long back hair curtain
    const backHair = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.135, 0.34, 10, 18),
      mats.hair
    );
    backHair.position.set(0, -0.19, -0.088);
    backHair.scale.set(1.1, 1, 0.52);
    backHair.rotation.x = 0.1;
    backHair.castShadow = true;
    hairGroup.add(backHair);
  }

  // ARMS (Upper arm + Elbow + Forearm + Hand)
  const buildArm = (side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * (isBoy ? 0.205 : 0.172), chestH + 0.01, 0);
    torso.add(shoulder);

    const upperLen = isBoy ? 0.26 : 0.235;
    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(isBoy ? 0.044 : 0.037, upperLen * 0.68, 8, 12),
      mats.sleeve
    );
    upper.position.y = -upperLen * 0.5;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -upperLen;
    shoulder.add(elbow);

    const lowerLen = isBoy ? 0.24 : 0.22;
    const lower = new THREE.Mesh(
      new THREE.CapsuleGeometry(isBoy ? 0.038 : 0.033, lowerLen * 0.68, 8, 12),
      mats.sleeve
    );
    lower.position.y = -lowerLen * 0.5;
    lower.castShadow = true;
    elbow.add(lower);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(isBoy ? 0.038 : 0.033, 12, 12), mats.skin);
    hand.position.y = -lowerLen - 0.025;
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
    ringLid.rotation.x = -1.75; // Open!

    // Gold band + sparkling diamond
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

  // LEGS (Hip -> Thigh -> Knee -> Shin -> Sneaker)
  const buildLeg = (side) => {
    const hip = new THREE.Group();
    hip.position.set(side * (isBoy ? 0.088 : 0.078), -0.04, 0);
    hips.add(hip);

    const thighLen = isBoy ? 0.40 : 0.375;
    const thigh = new THREE.Mesh(
      new THREE.CapsuleGeometry(isBoy ? 0.062 : 0.056, thighLen * 0.72, 8, 14),
      mats.pants
    );
    thigh.position.y = -thighLen * 0.5;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -thighLen;
    hip.add(knee);

    const shinLen = isBoy ? 0.38 : 0.36;
    const shin = new THREE.Mesh(
      new THREE.CapsuleGeometry(isBoy ? 0.052 : 0.047, shinLen * 0.72, 8, 14),
      mats.pants
    );
    shin.position.y = -shinLen * 0.5;
    shin.castShadow = true;
    knee.add(shin);

    // Clean White Sneaker
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -shinLen - 0.02, 0.038);
    knee.add(footGroup);

    const sneaker = new THREE.Mesh(
      new THREE.BoxGeometry(isBoy ? 0.092 : 0.082, 0.068, isBoy ? 0.21 : 0.19),
      mats.shoes
    );
    sneaker.castShadow = true;
    footGroup.add(sneaker);

    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(isBoy ? 0.096 : 0.086, 0.022, isBoy ? 0.216 : 0.196),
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
      mats.hair.color.set(nextPalette.hair);
      mats.torso.color.set(isBoy ? nextPalette.shirtBody : nextPalette.top);
      mats.sleeve.color.set(isBoy ? nextPalette.shirtSleeves : nextPalette.top);
      mats.pants.color.set(nextPalette.pants);
      mats.shoes.color.set(nextPalette.shoes);
    },
  };
}

/**
 * Builds the Couple controller combining Boy (left) and Girl (right),
 * smoothly handling idle, hand-in-hand walking, proposal kneel, celebration, and kiss!
 */
export function buildCouple(scene, config) {
  const group = new THREE.Group();
  scene.add(group);

  const boy = createAvatar('boy', config.boyAvatar);
  const girl = createAvatar('girl', config.girlAvatar);

  // Local facing direction: +Z is forward for avatar faces;
  // When couple.group.rotation.y = Math.PI (walking toward -Z),
  // local +X is screen LEFT (Boy) and local -X is screen RIGHT (Girl)!
  boy.root.position.set(0.34, 0, 0);
  girl.root.position.set(-0.34, 0, 0);

  group.add(boy.root);
  group.add(girl.root);

  // Anchor markers for floating UI badges ("• Theo" & "please say yes 🥺")
  const boyNameAnchor = new THREE.Object3D();
  boyNameAnchor.position.set(0, 0.44, 0);
  boy.head.add(boyNameAnchor);

  const boyBubbleAnchor = new THREE.Object3D();
  boyBubbleAnchor.position.set(0, 0.66, 0);
  boy.head.add(boyBubbleAnchor);

  let walkPhase = 0;

  function applyPose(dt, elapsed, state) {
    // state: { mode: 'idle'|'walk'|'propose'|'celebrate'|'kiss', speed: number }
    const mode = state.mode || 'idle';
    const spd = state.speed || 0;
    const k = 7.5;

    if (mode === 'walk' && spd > 0.02) {
      walkPhase += dt * (4.2 + spd * 1.4);
    }

    const swing = mode === 'walk' ? Math.sin(walkPhase) : 0;
    const bounce = mode === 'walk' ? Math.abs(Math.cos(walkPhase)) * 0.032 : Math.sin(elapsed * 2.1) * 0.008;

    // Default target transforms (Boy at local +X = screen left, Girl at local -X = screen right)
    let boyX = 0.34;
    let boyZ = 0;
    let boyRotY = 0;
    let girlX = -0.34;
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

    // Arms: leftArm is at local -X (boy's inner hand toward girl), rightArm is at local +X (girl's inner hand toward boy)
    let bLA = { sx: -0.06, sz: -0.22, ex: -0.18 }; // Boy's inner hand clasped with Girl!
    let bRA = { sx: 0, sz: -0.08, ex: -0.12 }; // Boy's outer arm
    let gLA = { sx: 0, sz: 0.08, ex: -0.12 }; // Girl's outer arm
    let gRA = { sx: -0.06, sz: 0.22, ex: -0.18 }; // Girl's inner hand clasped with Boy!

    // Legs
    let bLL = { hx: 0, kx: 0 };
    let bRL = { hx: 0, kx: 0 };
    let gLL = { hx: 0, kx: 0 };
    let gRL = { hx: 0, kx: 0 };

    if (mode === 'walk') {
      // Natural hand-in-hand stride!
      // Outer arms swing, inner clasped arms swing gently together
      bLA = { sx: -0.1 + swing * 0.08, sz: -0.25, ex: -0.22 };
      bRA = { sx: swing * 0.45, sz: -0.08, ex: -0.18 - Math.max(0, -swing) * 0.2 };
      gLA = { sx: -swing * 0.45, sz: 0.08, ex: -0.18 - Math.max(0, swing) * 0.2 };
      gRA = { sx: -0.1 + swing * 0.08, sz: 0.25, ex: -0.22 };

      bLL = { hx: -swing * 0.52, kx: Math.max(0, swing) * 0.55 };
      bRL = { hx: swing * 0.52, kx: Math.max(0, -swing) * 0.55 };
      gLL = { hx: swing * 0.5, kx: Math.max(0, -swing) * 0.52 };
      gRL = { hx: -swing * 0.5, kx: Math.max(0, swing) * 0.52 };
    } else if (mode === 'propose') {
      // Exact proposal scene matching 00:12 - 00:15!
      // Couple is in front of wall facing camera/each other:
      // Note: group.rotation.y = Math.PI means local +X is world -X (screen left!).
      // So boy on screen LEFT = local +X (+0.85), facing screen RIGHT (local -X -> rotY = -Math.PI/2)
      // Girl on screen RIGHT = local -X (-0.58), facing screen LEFT (local +X -> rotY = +Math.PI/2)
      boyX = 0.85;
      boyZ = 0.05;
      boyRotY = -Math.PI / 2;
      girlX = -0.58;
      girlZ = 0.05;
      girlRotY = Math.PI / 2;

      // Boy drops smoothly onto one knee!
      boyHipY = 0.52;
      boyTorsoX = 0.08;
      boyHeadX = -0.22; // Looking lovingly up at Luna
      // Left leg forward bent 90 deg, right knee down on floor
      bLL = { hx: -1.42, kx: 1.44 };
      bRL = { hx: 0.24, kx: 1.48 };
      // Presenting the velvet ring box with both hands
      bRA = { sx: -1.08, sz: -0.12, ex: -0.52 };
      bLA = { sx: -0.96, sz: 0.16, ex: -0.62 };

      // Girl standing in surprised/emotional pose (hand raised near mouth!)
      girlHipY = girl.hipHeight + Math.sin(elapsed * 2.5) * 0.008;
      girlTorsoX = 0.04;
      girlHeadX = 0.16; // Looking warmly down at Theo
      gRA = { sx: -1.35, sz: -0.28, ex: -1.35 }; // Hand gently covering mouth/cheek!
      gLA = { sx: -0.25, sz: 0.12, ex: -0.45 };
    } else if (mode === 'celebrate') {
      // Theo stands up happily facing Luna as hearts burst! (00:23)
      boyX = 0.66;
      boyZ = 0.05;
      boyRotY = -Math.PI / 2;
      girlX = -0.56;
      girlZ = 0.05;
      girlRotY = Math.PI / 2;

      const joyBob = Math.abs(Math.sin(elapsed * 3.8)) * 0.025;
      boyHipY = boy.hipHeight + joyBob;
      girlHipY = girl.hipHeight + joyBob;
      bLA = { sx: -0.25, sz: 0.18, ex: -0.35 };
      bRA = { sx: -0.25, sz: -0.18, ex: -0.35 };
      gLA = { sx: -0.25, sz: 0.18, ex: -0.35 };
      gRA = { sx: -0.25, sz: -0.18, ex: -0.35 };
    } else if (mode === 'kiss') {
      // Tender close embrace & kiss! (00:24 - 00:25)
      boyX = 0.22;
      boyZ = 0.02;
      boyRotY = -Math.PI / 2;
      girlX = -0.21;
      girlZ = 0.02;
      girlRotY = Math.PI / 2;

      // Boy gently bends slightly forward & dips knees a touch to meet Luna's lips
      boyHipY = boy.hipHeight - 0.055;
      boyTorsoX = 0.15;
      boyHeadX = 0.16;
      boyHeadZ = 0.12;
      bLL = { hx: -0.22, kx: 0.34 };
      bRL = { hx: 0.14, kx: 0.22 };
      // Boy's arms wrapped gently around Luna's waist
      bLA = { sx: -0.82, sz: -0.24, ex: -0.68 };
      bRA = { sx: -0.82, sz: 0.24, ex: -0.68 };

      // Girl leans gently in & tilts head tenderly up, arms around Theo's shoulders/neck!
      girlHipY = girl.hipHeight + 0.01;
      girlTorsoX = 0.08;
      girlHeadX = -0.22;
      girlHeadZ = -0.12;
      gLA = { sx: -1.25, sz: -0.18, ex: -0.95 };
      gRA = { sx: -1.25, sz: 0.18, ex: -0.95 };
    } else {
      // Idle: holding hands softly, occasional glance at each other
      boyHeadY = Math.sin(elapsed * 0.7) * 0.12;
      girlHeadY = -Math.sin(elapsed * 0.7) * 0.12;
    }

    // Smoothly damp all transforms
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

    // Apply arms & legs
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

    // Ring box visibility & sparkle animation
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
    boyBubbleAnchor,
    applyPose,
    updateColors(nextConfig) {
      boy.updateColors(nextConfig.boyAvatar);
      girl.updateColors(nextConfig.girlAvatar);
    },
  };
}
