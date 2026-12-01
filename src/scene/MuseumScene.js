import * as THREE from 'three';
import { buildMuseum, HALL } from './museumBuilder';
import { buildCouple } from './avatarsBuilder';

function damp(a, b, lambda, dt) {
  return THREE.MathUtils.lerp(a, b, 1 - Math.exp(-lambda * dt));
}

function dampAngle(a, b, lambda, dt) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * (1 - Math.exp(-lambda * dt));
}

export class MuseumScene {
  constructor(container, config, callbacks = {}) {
    this.container = container;
    this.config = config;
    this.callbacks = callbacks;

    this.disposed = false;
    this.clock = new THREE.Clock();
    this.elapsed = 0;

    // Experience stage: 'entry' | 'explore' | 'propose' | 'celebrate' | 'kiss'
    this.stage = 'entry';
    this.proposalTriggered = false;

    // Movement state
    this.keys = new Set();
    this.joystick = { x: 0, y: 0 };
    this.walkTarget = null;
    this.guidedWaypoints = [];
    this.couplePos = new THREE.Vector3(0, 0, 7.6);
    this.coupleYaw = Math.PI; // Facing -Z (into gallery toward central monolith)
    this.currentSpeed = 0;

    // Camera orbit angles relative to couple
    this.camYaw = 0; // 0 = behind couple looking toward -Z
    this.camPitch = 0.14;
    this.camDistance = 4.3;
    this.isDragging = false;
    this.dragMoved = false;
    this.pointerDownPos = { x: 0, y: 0 };
    this.lastPointer = { x: 0, y: 0 };

    // Smooth camera state
    this.camCurrentPos = new THREE.Vector3(0, 2.35, 11.8);
    this.camCurrentLook = new THREE.Vector3(0, 1.45, 5.5);

    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.tmpVec = new THREE.Vector3();

    this.initThree();
    this.museum = buildMuseum(this.scene, config);
    this.couple = buildCouple(this.scene, config);

    this.couple.group.position.copy(this.couplePos);
    this.couple.group.rotation.y = this.coupleYaw;

    this.bindEvents();
    this.animate();
  }

  initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x161619);
    this.scene.fog = new THREE.Fog(0xe6e2db, 24, 46);

    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 80);
    this.camera.position.copy(this.camCurrentPos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.container.innerHTML = '';
    this.container.appendChild(this.renderer.domElement);
  }

  bindEvents() {
    this.onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };

    this.onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const code = e.code;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
        this.keys.add(code);
        this.walkTarget = null;
        this.guidedWaypoints = [];
      }
    };

    this.onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    const dom = this.renderer.domElement;

    this.onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.isDragging = true;
      this.dragMoved = false;
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
      this.lastPointer = { x: e.clientX, y: e.clientY };
    };

    this.onPointerMove = (e) => {
      // Hover cursor hint over interactables
      if (!this.isDragging && this.stage !== 'entry') {
        this.updateHoverCursor(e);
        return;
      }
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      if (Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y) > 6) {
        this.dragMoved = true;
      }
      this.lastPointer = { x: e.clientX, y: e.clientY };

      if (this.stage === 'explore') {
        this.camYaw -= dx * 0.0055;
        this.camPitch = THREE.MathUtils.clamp(this.camPitch + dy * 0.0035, 0.02, 0.45);
      }
    };

    this.onPointerUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (!this.dragMoved && this.stage !== 'entry') {
        this.handleSceneClick(e);
      }
    };

    this.onWheel = (e) => {
      if (this.stage !== 'explore') return;
      this.camDistance = THREE.MathUtils.clamp(this.camDistance + e.deltaY * 0.003, 2.8, 6.8);
    };

    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('wheel', this.onWheel, { passive: true });
  }

  updateHoverCursor(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.museum.interactables, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  }

  handleSceneClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    // Check interactables first (paintings, plaque, proposal wall screen)
    const hits = this.raycaster.intersectObjects(this.museum.interactables, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      if (data.type === 'proposal-screen') {
        this.callbacks.onOpenProposal?.();
        return;
      }
      if (data.type === 'exhibit') {
        this.callbacks.onSelectExhibit?.(data.exhibitId);
        return;
      }
      if (data.type === 'plaque') {
        this.callbacks.onOpenPlaque?.();
        return;
      }
    }

    // In explore mode, clicking the floor walks the couple smoothly there!
    if (this.stage === 'explore') {
      const floorHits = this.raycaster.intersectObject(this.museum.floor, false);
      if (floorHits.length > 0) {
        const pt = floorHits[0].point;
        this.guidedWaypoints = [];
        this.walkTarget = new THREE.Vector3(
          THREE.MathUtils.clamp(pt.x, -HALL.halfW + 1.1, HALL.halfW - 1.1),
          0,
          THREE.MathUtils.clamp(pt.z, -HALL.halfL + 2.5, HALL.halfL - 1.5)
        );
      }
    }
  }

  // Public API called from React UI
  setStage(nextStage) {
    this.stage = nextStage;
    if (nextStage === 'explore') {
      this.proposalTriggered = false;
      this.museum.heartsSystem.stop();
    } else if (nextStage === 'propose') {
      this.proposalTriggered = true;
      this.walkTarget = null;
      this.guidedWaypoints = [];
    } else if (nextStage === 'celebrate' || nextStage === 'kiss') {
      this.museum.heartsSystem.start(new THREE.Vector3(0, 0, -10.8));
    }
  }

  setJoystick(x, y) {
    this.joystick.x = x;
    this.joystick.y = y;
    if (Math.hypot(x, y) > 0.1) {
      this.walkTarget = null;
      this.guidedWaypoints = [];
    }
  }

  /**
   * Auto-walks the couple smoothly around the central black monolith
   * and right up to the Proposal Wall Surprise!
   */
  startGuidedWalkToSurprise() {
    if (this.stage !== 'explore') {
      this.setStage('explore');
    }
    this.walkTarget = null;
    this.guidedWaypoints = [];

    if (this.couplePos.z > 3.6) {
      this.guidedWaypoints.push(new THREE.Vector3(0, 0, 4.4));
    }
    if (this.couplePos.z > -1.0) {
      // Smoothly walk around the right side past the hero portrait & plaque!
      const sideX = this.couplePos.x < -1.5 ? -4.1 : 4.2;
      this.guidedWaypoints.push(new THREE.Vector3(sideX, 0, 2.2));
      this.guidedWaypoints.push(new THREE.Vector3(sideX * 0.72, 0, -4.5));
    }
    this.guidedWaypoints.push(new THREE.Vector3(0, 0, -7.8));
    this.guidedWaypoints.push(new THREE.Vector3(0, 0, -10.75));
  }

  replayFromStart() {
    this.couplePos.set(0, 0, 7.6);
    this.coupleYaw = Math.PI;
    this.camYaw = 0;
    this.camPitch = 0.14;
    this.walkTarget = null;
    this.guidedWaypoints = [];
    this.proposalTriggered = false;
    this.setStage('explore');
  }

  updateConfig(nextConfig) {
    this.config = nextConfig;
    this.museum.updateConfig(nextConfig);
    this.couple.updateColors(nextConfig);
  }

  updateProposalScreen(state) {
    this.museum.proposalScreenCtrl.render({
      question: this.config.proposalQuestion,
      fromName: this.config.fromName,
      yesFinalMessage: this.config.yesFinalMessage,
      noPrompts: this.config.noPrompts,
      ...state,
    });
  }

  resolveCollisions(pos) {
    const pad = 0.95;
    pos.x = THREE.MathUtils.clamp(pos.x, -HALL.halfW + pad, HALL.halfW - pad);
    pos.z = THREE.MathUtils.clamp(pos.z, -HALL.halfL + 2.4, HALL.halfL - 1.2);

    // Push out of AABB colliders (central monolith, plaque, benches)
    for (const box of this.museum.colliders) {
      if (pos.x > box.minX && pos.x < box.maxX && pos.z > box.minZ && pos.z < box.maxZ) {
        const dLeft = Math.abs(pos.x - box.minX);
        const dRight = Math.abs(box.maxX - pos.x);
        const dFront = Math.abs(pos.z - box.minZ);
        const dBack = Math.abs(box.maxZ - pos.z);
        const min = Math.min(dLeft, dRight, dFront, dBack);
        if (min === dLeft) pos.x = box.minX;
        else if (min === dRight) pos.x = box.maxX;
        else if (min === dFront) pos.z = box.minZ;
        else pos.z = box.maxZ;
      }
    }
  }

  updateMovement(dt) {
    if (this.stage === 'propose' || this.stage === 'celebrate' || this.stage === 'kiss') {
      // Smoothly position couple center stage in front of Proposal Wall & behind bench!
      this.couplePos.x = damp(this.couplePos.x, 0.0, 5.5, dt);
      this.couplePos.z = damp(this.couplePos.z, -10.85, 5.5, dt);
      this.coupleYaw = dampAngle(this.coupleYaw, Math.PI, 6.0, dt);
      this.currentSpeed = 0;
      return;
    }

    if (this.stage !== 'explore') {
      this.currentSpeed = 0;
      return;
    }

    const moveSpeed = 3.1;
    let moveX = 0;
    let moveZ = 0;

    // Keyboard input relative to camera yaw
    let inputForward = 0;
    let inputRight = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) inputForward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) inputForward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) inputRight += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) inputRight -= 1;

    // Mobile joystick
    if (Math.hypot(this.joystick.x, this.joystick.y) > 0.08) {
      inputRight += this.joystick.x;
      inputForward -= this.joystick.y;
    }

    if (Math.hypot(inputForward, inputRight) > 0.05) {
      const len = Math.min(1, Math.hypot(inputForward, inputRight));
      const nx = inputRight / Math.hypot(inputForward, inputRight);
      const nz = inputForward / Math.hypot(inputForward, inputRight);

      // Camera forward is (-sin(camYaw), -cos(camYaw))
      const fwdX = -Math.sin(this.camYaw);
      const fwdZ = -Math.cos(this.camYaw);
      const rightX = Math.cos(this.camYaw);
      const rightZ = -Math.sin(this.camYaw);

      moveX = (fwdX * nz + rightX * nx) * len;
      moveZ = (fwdZ * nz + rightZ * nx) * len;
    } else if (this.guidedWaypoints.length > 0 || this.walkTarget) {
      const target = this.guidedWaypoints.length > 0 ? this.guidedWaypoints[0] : this.walkTarget;
      const dx = target.x - this.couplePos.x;
      const dz = target.z - this.couplePos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.32) {
        if (this.guidedWaypoints.length > 0) {
          this.guidedWaypoints.shift();
        } else {
          this.walkTarget = null;
        }
      } else {
        moveX = dx / dist;
        moveZ = dz / dist;
      }
    }

    const mag = Math.hypot(moveX, moveZ);
    if (mag > 0.02) {
      this.couplePos.x += moveX * moveSpeed * dt;
      this.couplePos.z += moveZ * moveSpeed * dt;
      this.resolveCollisions(this.couplePos);

      const targetYaw = Math.atan2(moveX, moveZ);
      this.coupleYaw = dampAngle(this.coupleYaw, targetYaw, 8.5, dt);
      this.currentSpeed = damp(this.currentSpeed, mag, 10, dt);

      // Gently realign camera behind guided walk
      if (this.guidedWaypoints.length > 0) {
        const desiredCamYaw = Math.atan2(-moveX, -moveZ);
        this.camYaw = dampAngle(this.camYaw, desiredCamYaw, 2.2, dt);
      }

      this.callbacks.onUserMoved?.();
    } else {
      this.currentSpeed = damp(this.currentSpeed, 0, 10, dt);
    }

    // Trigger the Proposal Surprise automatically when reaching near the Proposal Wall!
    if (!this.proposalTriggered && this.couplePos.z < -9.5 && Math.abs(this.couplePos.x) < 3.4) {
      this.proposalTriggered = true;
      this.walkTarget = null;
      this.guidedWaypoints = [];
      this.callbacks.onReachProposal?.();
    }
  }

  updateCamera(dt) {
    let desiredPos = new THREE.Vector3();
    let desiredLook = new THREE.Vector3();

    if (this.stage === 'entry') {
      // Gentle atmospheric gallery showcase pan behind the entry overlay
      const sway = Math.sin(this.elapsed * 0.25) * 1.1;
      desiredPos.set(sway, 2.35, 11.4);
      desiredLook.set(0, 1.75, 1.8);
    } else if (this.stage === 'propose') {
      // Exact iconic framing from 00:12 - 00:15:
      // Bench in foreground, Theo kneeling on left, Luna standing on right, big kitty screen behind!
      desiredPos.set(-1.35, 1.62, -6.45);
      desiredLook.set(0.18, 1.56, -11.6);
    } else if (this.stage === 'celebrate') {
      // Slightly wider celebratory framing as hearts burst & kiss prompt appears (00:23)
      desiredPos.set(-0.85, 1.65, -6.55);
      desiredLook.set(0.08, 1.62, -11.6);
    } else if (this.stage === 'kiss') {
      // Romantic slow zoom & subtle orbit around the kissing couple with "forever starts now ❤️" behind! (00:24-00:25)
      const gentleOrbit = Math.sin(this.elapsed * 0.45) * 0.55;
      desiredPos.set(-0.45 + gentleOrbit, 1.52, -7.25);
      desiredLook.set(0.0, 1.48, -11.2);
    } else {
      // Third-person smooth follow behind the hand-in-hand couple (00:09 - 00:11)
      const dist = this.camDistance;
      const horiz = Math.cos(this.camPitch) * dist;
      const vert = Math.sin(this.camPitch) * dist + 1.58;
      desiredPos.set(
        this.couplePos.x + Math.sin(this.camYaw) * horiz,
        vert,
        this.couplePos.z + Math.cos(this.camYaw) * horiz
      );
      // Keep camera inside gallery walls
      desiredPos.x = THREE.MathUtils.clamp(desiredPos.x, -HALL.halfW + 0.45, HALL.halfW - 0.45);
      desiredPos.z = THREE.MathUtils.clamp(desiredPos.z, -HALL.halfL + 0.5, HALL.halfL - 0.5);
      desiredPos.y = THREE.MathUtils.clamp(desiredPos.y, 0.85, HALL.height - 0.45);

      desiredLook.set(
        this.couplePos.x - Math.sin(this.camYaw) * 2.2,
        1.48,
        this.couplePos.z - Math.cos(this.camYaw) * 2.2
      );
    }

    const camSpeed = this.stage === 'explore' ? 6.5 : 3.2;
    this.camCurrentPos.lerp(desiredPos, 1 - Math.exp(-camSpeed * dt));
    this.camCurrentLook.lerp(desiredLook, 1 - Math.exp(-camSpeed * dt));

    this.camera.position.copy(this.camCurrentPos);
    this.camera.lookAt(this.camCurrentLook);
  }

  projectToScreen(obj3D) {
    obj3D.getWorldPosition(this.tmpVec);
    this.tmpVec.project(this.camera);
    const visible = this.tmpVec.z < 1;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    return {
      x: (this.tmpVec.x * 0.5 + 0.5) * w,
      y: (-this.tmpVec.y * 0.5 + 0.5) * h,
      visible,
    };
  }

  animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    this.updateMovement(dt);

    // Sync couple root transform
    this.couple.group.position.copy(this.couplePos);
    this.couple.group.rotation.y = this.coupleYaw;

    // Determine avatar pose
    let poseMode = 'idle';
    if (this.stage === 'propose') poseMode = 'propose';
    else if (this.stage === 'celebrate') poseMode = 'celebrate';
    else if (this.stage === 'kiss') poseMode = 'kiss';
    else if (this.currentSpeed > 0.08) poseMode = 'walk';

    this.couple.applyPose(dt, this.elapsed, {
      mode: poseMode,
      speed: this.currentSpeed,
    });

    this.museum.heartsSystem.update(dt, this.elapsed);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);

    // Report 2D screen anchor positions for razor-sharp floating "• Akash", "• Anni" tags & speech bubble
    if (this.callbacks.onAnchorsUpdate && this.stage !== 'entry') {
      const namePos = this.projectToScreen(this.couple.boyNameAnchor);
      const bubblePos = this.projectToScreen(this.couple.boyBubbleAnchor);
      const girlNamePos = this.projectToScreen(this.couple.girlNameAnchor);
      this.callbacks.onAnchorsUpdate(namePos, bubblePos, girlNamePos);
    }
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
    }
  }
}
