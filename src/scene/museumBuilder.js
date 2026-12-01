import * as THREE from 'three';
import {
  createEntranceSignTexture,
  createExhibitTexture,
  createFloorTexture,
  createPlaqueTexture,
  createProposalScreenController,
} from './artworkGenerator';

export const HALL = {
  width: 16,
  length: 28,
  height: 5.0,
  halfW: 8,
  halfL: 14,
};

/**
 * Builds the entire 3D Museum Gallery matching the reference video.
 * Returns handles to update exhibits, plaque, proposal screen, and heart particles.
 */
export function buildMuseum(scene, config) {
  const museumGroup = new THREE.Group();
  scene.add(museumGroup);

  const interactables = [];
  const exhibitMeshes = new Map();
  const colliders = [];

  // Shared materials
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xeae7e1,
    roughness: 0.88,
    metalness: 0.02,
  });
  const baseboardMat = new THREE.MeshStandardMaterial({
    color: 0x222226,
    roughness: 0.55,
    metalness: 0.15,
  });
  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.92,
    metalness: 0.05,
  });
  const monolithMat = new THREE.MeshStandardMaterial({
    color: 0x121215,
    roughness: 0.78,
    metalness: 0.08,
  });
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0xf0eee9,
    roughness: 0.6,
    metalness: 0.05,
  });
  const frameBlackMat = new THREE.MeshStandardMaterial({
    color: 0x17171a,
    roughness: 0.42,
    metalness: 0.35,
  });
  const matBoardMat = new THREE.MeshStandardMaterial({
    color: 0xf7f5f1,
    roughness: 0.9,
    metalness: 0.0,
  });
  const benchWoodMat = new THREE.MeshStandardMaterial({
    color: 0xcab08f,
    roughness: 0.55,
    metalness: 0.05,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e1e22,
    roughness: 0.35,
    metalness: 0.7,
  });

  // 1. FLOOR (polished warm travertine/terrazzo)
  const floorTex = createFloorTexture();
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.28,
    metalness: 0.06,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, HALL.length), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'museum-floor';
  museumGroup.add(floor);

  // 2. WALLS
  const addWall = (w, h, x, y, z, rotY) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    museumGroup.add(mesh);

    // Baseboard trim
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, 0.04), baseboardMat);
    base.position.set(x, 0.07, z);
    base.rotation.y = rotY;
    museumGroup.add(base);
  };

  // Back wall (Proposal wall at z = -14)
  addWall(HALL.width, HALL.height, 0, HALL.height / 2, -HALL.halfL, 0);
  // Entrance wall (behind player at z = +14)
  addWall(HALL.width, HALL.height, 0, HALL.height / 2, HALL.halfL, Math.PI);
  // Left wall (x = -8)
  addWall(HALL.length, HALL.height, -HALL.halfW, HALL.height / 2, 0, Math.PI / 2);
  // Right wall (x = +8)
  addWall(HALL.length, HALL.height, HALL.halfW, HALL.height / 2, 0, -Math.PI / 2);

  // 3. ARCHITECTURAL DARK GRID CEILING + TRACK LIGHTS (Matches 00:09 - 00:11!)
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALL.width, HALL.length), ceilingMat);
  ceiling.position.y = HALL.height;
  ceiling.rotation.x = Math.PI / 2;
  museumGroup.add(ceiling);

  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x26262b,
    roughness: 0.5,
    metalness: 0.4,
  });
  // Longitudinal ceiling grid beams
  for (let x = -6; x <= 6; x += 2) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, HALL.length), beamMat);
    beam.position.set(x, HALL.height - 0.07, 0);
    museumGroup.add(beam);
  }
  // Cross ceiling grid beams
  for (let z = -12; z <= 12; z += 2.4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(HALL.width, 0.14, 0.08), beamMat);
    beam.position.set(0, HALL.height - 0.07, z);
    museumGroup.add(beam);
  }

  // Subtle recessed warm ceiling light panels along center spine
  const lightPanelMat = new THREE.MeshBasicMaterial({ color: 0xfff8ed });
  [-9.5, -4.5, 0.5, 5.5, 10.5].forEach((z) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.14), lightPanelMat);
    strip.position.set(0, HALL.height - 0.15, z);
    strip.rotation.x = Math.PI / 2;
    museumGroup.add(strip);
  });

  // 4. GRAND MUSEUM ENTRANCE DOORS (Back wall at z = +13.9, matching the link preview!)
  const entranceGroup = new THREE.Group();
  entranceGroup.position.set(0, 0, HALL.halfL - 0.06);
  entranceGroup.rotation.y = Math.PI;
  museumGroup.add(entranceGroup);

  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.35,
    metalness: 0.05,
  });
  const doorWoodMat = new THREE.MeshStandardMaterial({
    color: 0x7b4c2d,
    roughness: 0.48,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af68,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Marble surround architrave
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 0.35), marbleMat);
  lintel.position.set(0, 3.65, 0.12);
  entranceGroup.add(lintel);

  // Classical pilasters/columns flanking doors
  [-2.05, 2.05].forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 0.32), marbleMat);
    col.position.set(cx, 1.7, 0.12);
    entranceGroup.add(col);
  });

  // Double wooden doors with recessed panels
  [-0.78, 0.78].forEach((dx) => {
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.25, 0.12), doorWoodMat);
    door.position.set(dx, 1.63, 0.04);
    entranceGroup.add(door);

    // Decorative panels
    [2.35, 1.0].forEach((py) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.95, 0.04), doorWoodMat);
      panel.position.set(dx, py, 0.1);
      entranceGroup.add(panel);
    });

    // Brass handle
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 12), brassMat);
    handle.position.set(dx > 0 ? dx - 0.56 : dx + 0.56, 1.48, 0.14);
    entranceGroup.add(handle);
  });

  // Entrance sign plaque ("Our Museum")
  const entranceSignMat = new THREE.MeshStandardMaterial({
    map: createEntranceSignTexture(config.museumTitle),
    roughness: 0.5,
  });
  const entranceSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.52), entranceSignMat);
  entranceSign.position.set(0, 3.65, 0.31);
  entranceGroup.add(entranceSign);

  // Warm wall sconces beside the doors
  [-2.65, 2.65].forEach((sx) => {
    const sconce = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe9c2 })
    );
    sconce.position.set(sx, 2.35, 0.16);
    entranceGroup.add(sconce);
  });

  // 5. CENTRAL BLACK MONOLITH WALL (Matching 00:09 - 00:11!)
  const monolithZ = 1.8;
  const monolithW = 4.7;
  const monolithH = 3.65;
  const monolithD = 0.88;

  const monolith = new THREE.Mesh(
    new THREE.BoxGeometry(monolithW, monolithH, monolithD),
    monolithMat
  );
  monolith.position.set(0, monolithH / 2, monolithZ);
  monolith.castShadow = true;
  monolith.receiveShadow = true;
  museumGroup.add(monolith);

  // Crisp white plinth base around central monolith (exactly like 00:09 - 00:11!)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(monolithW + 0.38, 0.28, monolithD + 0.44),
    plinthMat
  );
  plinth.position.set(0, 0.14, monolithZ);
  plinth.receiveShadow = true;
  museumGroup.add(plinth);

  colliders.push({
    minX: -monolithW / 2 - 0.48,
    maxX: monolithW / 2 + 0.48,
    minZ: monolithZ - monolithD / 2 - 0.52,
    maxZ: monolithZ + monolithD / 2 + 0.52,
  });

  // 6. MUSEUM PEDESTAL PLAQUE ("For Luna", next to central monolith like 00:11!)
  const plaqueGroup = new THREE.Group();
  plaqueGroup.position.set(3.25, 0, monolithZ + 0.55);
  plaqueGroup.rotation.y = -0.25;
  museumGroup.add(plaqueGroup);

  const standPost = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.88, 0.36), monolithMat);
  standPost.position.set(0, 0.44, 0);
  standPost.castShadow = true;
  plaqueGroup.add(standPost);

  const plaqueTopHolder = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 0.52), monolithMat);
  plaqueTopHolder.position.set(0, 0.94, 0.04);
  plaqueTopHolder.rotation.x = 0.52;
  plaqueTopHolder.castShadow = true;
  plaqueGroup.add(plaqueTopHolder);

  const plaqueMat = new THREE.MeshStandardMaterial({
    map: createPlaqueTexture(config.plaqueTitle, config.plaqueText),
    roughness: 0.42,
    metalness: 0.08,
  });
  const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.44), plaqueMat);
  plaqueFace.position.set(0, 0.975, 0.06);
  plaqueFace.rotation.x = -Math.PI / 2 + 0.52;
  plaqueFace.userData = { type: 'plaque' };
  plaqueGroup.add(plaqueFace);
  interactables.push(plaqueFace);

  colliders.push({
    minX: 2.6,
    maxX: 3.9,
    minZ: monolithZ - 0.1,
    maxZ: monolithZ + 1.15,
  });

  // 7. GALLERY FRAMED EXHIBITS (10 Spotlighted Memories)
  const addFrame = (exhibit, pos, rotY, size = { w: 1.48, h: 1.85 }) => {
    const frameGroup = new THREE.Group();
    frameGroup.position.copy(pos);
    frameGroup.rotation.y = rotY;
    museumGroup.add(frameGroup);

    const border = 0.075;
    const matPad = 0.13;

    // Outer sleek black frame
    const outer = new THREE.Mesh(
      new THREE.BoxGeometry(size.w + border * 2, size.h + border * 2, 0.075),
      frameBlackMat
    );
    outer.castShadow = true;
    frameGroup.add(outer);

    // Crisp white passe-partout mat
    const matMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size.w, size.h),
      matBoardMat
    );
    matMesh.position.z = 0.04;
    frameGroup.add(matMesh);

    // Artwork canvas
    const artW = size.w - matPad * 2;
    const artH = size.h - matPad * 2;
    const artTex = createExhibitTexture(exhibit);
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.35,
      metalness: 0.02,
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(artW, artH), artMat);
    artMesh.position.z = 0.044;
    artMesh.userData = { type: 'exhibit', exhibitId: exhibit.id };
    frameGroup.add(artMesh);

    interactables.push(artMesh);
    exhibitMeshes.set(exhibit.id, artMesh);

    // Subtle track spotlight fixture mounted near ceiling pointing at frame
    const spotCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.07, 0.22, 12),
      darkMetalMat
    );
    spotCan.position.set(0, HALL.height - pos.y - 0.32, 1.05);
    spotCan.rotation.x = 0.62;
    frameGroup.add(spotCan);

    // Soft glowing warm light wash cone on wall right above frame (zero GPU cost!)
    const wash = new THREE.Mesh(
      new THREE.CircleGeometry(size.w * 0.95, 24),
      new THREE.MeshBasicMaterial({
        color: 0xfff5e4,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
      })
    );
    wash.position.set(0, 0.38, 0.01);
    frameGroup.add(wash);
  };

  const getEx = (id) => config.exhibits.find((e) => e.id === id) || config.exhibits[0];

  // Hero front & back on central black monolith (larger showcase frames!)
  addFrame(
    getEx('hero-front'),
    new THREE.Vector3(0, 2.08, monolithZ + monolithD / 2 + 0.04),
    0,
    { w: 1.72, h: 2.12 }
  );
  addFrame(
    getEx('hero-back'),
    new THREE.Vector3(0, 2.08, monolithZ - monolithD / 2 - 0.04),
    Math.PI,
    { w: 1.72, h: 2.12 }
  );

  // Left wall frames
  const sideZs = [8.2, 3.2, -1.8, -6.8];
  ['left-1', 'left-2', 'left-3', 'left-4'].forEach((id, i) => {
    addFrame(
      getEx(id),
      new THREE.Vector3(-HALL.halfW + 0.05, 2.12, sideZs[i]),
      Math.PI / 2,
      { w: 1.46, h: 1.82 }
    );
  });

  // Right wall frames
  ['right-1', 'right-2', 'right-3', 'right-4'].forEach((id, i) => {
    addFrame(
      getEx(id),
      new THREE.Vector3(HALL.halfW - 0.05, 2.12, sideZs[i]),
      -Math.PI / 2,
      { w: 1.46, h: 1.82 }
    );
  });

  // 8. GALLERY BENCHES (Matching 00:12 - 00:15 foreground bench in front of Proposal Screen!)
  const addBench = (x, z, rotY = 0, width = 2.65) => {
    const bench = new THREE.Group();
    bench.position.set(x, 0, z);
    bench.rotation.y = rotY;
    museumGroup.add(bench);

    // Warm wood top slab
    const seat = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, 0.56), benchWoodMat);
    seat.position.y = 0.45;
    seat.castShadow = true;
    seat.receiveShadow = true;
    bench.add(seat);

    // Sleek dark metal legs
    [-width / 2 + 0.24, width / 2 - 0.24].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.48), darkMetalMat);
      leg.position.set(lx, 0.22, 0);
      leg.castShadow = true;
      bench.add(leg);
    });

    // Crossbar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.48, 0.04, 0.05), darkMetalMat);
    bar.position.set(0, 0.16, 0);
    bench.add(bar);

    return bench;
  };

  // Signature bench right in front of the proposal wall (just like 00:12-00:15!)
  addBench(-0.25, -9.2, 0, 2.75);
  colliders.push({
    minX: -1.85,
    maxX: 1.35,
    minZ: -9.65,
    maxZ: -8.72,
  });

  // Side viewing benches near left & right walls
  addBench(-4.9, 5.6, Math.PI / 2, 2.1);
  colliders.push({ minX: -5.4, maxX: -4.4, minZ: 4.35, maxZ: 6.85 });

  addBench(4.9, -4.3, Math.PI / 2, 2.1);
  colliders.push({ minX: 4.4, maxX: 5.4, minZ: -5.55, maxZ: -3.05 });

  // 9. GIANT PROPOSAL WALL SCREEN (at z = -13.9, matching 00:12 - 00:25!)
  const proposalScreenCtrl = createProposalScreenController();
  proposalScreenCtrl.render({
    question: config.proposalQuestion,
    fromName: config.fromName,
    yesFinalMessage: config.yesFinalMessage,
    accepted: false,
    noCount: 0,
    noPrompts: config.noPrompts,
  });

  const screenW = 5.65;
  const screenH = 3.18;
  const screenGroup = new THREE.Group();
  screenGroup.position.set(0, 2.38, -HALL.halfL + 0.08);
  museumGroup.add(screenGroup);

  // Thin dark aluminum bezel
  const screenBezel = new THREE.Mesh(
    new THREE.BoxGeometry(screenW + 0.18, screenH + 0.18, 0.1),
    frameBlackMat
  );
  screenBezel.castShadow = true;
  screenGroup.add(screenBezel);

  // Illuminated screen display
  const screenMat = new THREE.MeshBasicMaterial({
    map: proposalScreenCtrl.texture,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
  screenMesh.position.z = 0.056;
  screenMesh.userData = { type: 'proposal-screen' };
  screenGroup.add(screenMesh);
  interactables.push(screenMesh);

  // Soft gallery lights
  const ambient = new THREE.AmbientLight(0xfff9f3, 0.92);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xfffaf2, 0xd8cfc4, 0.55);
  hemi.position.set(0, HALL.height, 0);
  scene.add(hemi);

  // Main directional gallery key light with soft shadows
  const keyLight = new THREE.DirectionalLight(0xfff5e8, 0.95);
  keyLight.position.set(4.5, 9.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 36;
  keyLight.shadow.camera.left = -12;
  keyLight.shadow.camera.right = 12;
  keyLight.shadow.camera.top = 16;
  keyLight.shadow.camera.bottom = -16;
  keyLight.shadow.bias = -0.0008;
  scene.add(keyLight);

  // Dedicated warm museum zone point lights
  const zoneLights = [
    [0, 4.4, 8.5, 0xfff5e6, 1.3, 14],
    [0, 4.4, 3.8, 0xfff3df, 1.4, 12],
    [0, 4.4, -2.5, 0xfff6ea, 1.3, 14],
    [0, 4.3, -10.5, 0xfff6ee, 1.6, 15],
  ];
  zoneLights.forEach(([lx, ly, lz, color, intensity, dist]) => {
    const pt = new THREE.PointLight(color, intensity, dist, 1.5);
    pt.position.set(lx, ly, lz);
    scene.add(pt);
  });

  // 10. 3D CELEBRATION FLOATING HEARTS PARTICLE SYSTEM (for Yes & Kiss!)
  const heartsSystem = create3DHeartsSystem(scene);

  // Helper to update museum textures dynamically when user edits settings
  function updateConfig(nextConfig) {
    // Update exhibits
    nextConfig.exhibits.forEach((ex) => {
      const mesh = exhibitMeshes.get(ex.id);
      if (mesh) {
        if (mesh.material.map) mesh.material.map.dispose();
        mesh.material.map = createExhibitTexture(ex);
        mesh.material.needsUpdate = true;
      }
    });
    // Update plaque
    if (plaqueMat.map) plaqueMat.map.dispose();
    plaqueMat.map = createPlaqueTexture(nextConfig.plaqueTitle, nextConfig.plaqueText);
    plaqueMat.needsUpdate = true;

    // Update entrance sign
    if (entranceSignMat.map) entranceSignMat.map.dispose();
    entranceSignMat.map = createEntranceSignTexture(nextConfig.museumTitle);
    entranceSignMat.needsUpdate = true;
  }

  return {
    museumGroup,
    floor,
    interactables,
    colliders,
    proposalScreenCtrl,
    heartsSystem,
    updateConfig,
  };
}

/**
 * 3D Glossy Pink/Red Heart Particle System around the couple during celebration & kiss
 */
function create3DHeartsSystem(scene) {
  const group = new THREE.Group();
  group.visible = false;
  scene.add(group);

  // Heart shape geometry
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0.25);
  heartShape.bezierCurveTo(0, 0.25, -0.25, 0.55, -0.5, 0.25);
  heartShape.bezierCurveTo(-0.75, -0.05, -0.35, -0.45, 0, -0.72);
  heartShape.bezierCurveTo(0.35, -0.45, 0.75, -0.05, 0.5, 0.25);
  heartShape.bezierCurveTo(0.25, 0.55, 0, 0.25, 0, 0.25);

  const extrudeGeom = new THREE.ExtrudeGeometry(heartShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  extrudeGeom.center();

  const palette = [0xe83b6e, 0xf26b91, 0xff8fab, 0xd42c5c, 0xffa6be];
  const materials = palette.map(
    (c) =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.3,
        metalness: 0.08,
        emissive: c,
        emissiveIntensity: 0.18,
      })
  );

  const particles = [];
  const count = 48;

  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(extrudeGeom, materials[i % materials.length]);
    const scale = 0.12 + Math.random() * 0.18;
    mesh.scale.setScalar(scale);
    group.add(mesh);
    particles.push({
      mesh,
      baseAngle: Math.random() * Math.PI * 2,
      radius: 0.75 + Math.random() * 2.6,
      speedY: 0.45 + Math.random() * 0.65,
      rotSpeed: (Math.random() - 0.5) * 2.2,
      swayFreq: 0.8 + Math.random() * 1.4,
      y: Math.random() * 4.2,
      phase: Math.random() * Math.PI * 2,
    });
  }

  let active = false;
  let origin = new THREE.Vector3(0, 0, -10.8);

  return {
    start(centerPos) {
      active = true;
      group.visible = true;
      if (centerPos) origin.copy(centerPos);
    },
    stop() {
      active = false;
      group.visible = false;
    },
    update(dt, elapsed) {
      if (!active) return;
      for (const p of particles) {
        p.y += p.speedY * dt;
        if (p.y > 4.4) p.y = 0.25;
        const angle = p.baseAngle + Math.sin(elapsed * p.swayFreq + p.phase) * 0.35;
        p.mesh.position.set(
          origin.x + Math.cos(angle) * p.radius,
          p.y,
          origin.z + Math.sin(angle) * p.radius
        );
        p.mesh.rotation.y += p.rotSpeed * dt;
        p.mesh.rotation.z = Math.sin(elapsed * 2 + p.phase) * 0.25;
      }
    },
  };
}
