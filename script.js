/* ================================
   iPhone 17 Pro Max Prank - Phase 1
   Landing Screen Logic
================================= */

// ---------- Floating Particles ----------
const canvas = document.getElementById('particles-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const PARTICLE_COUNT = 60;
const particles = [];

function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

class Particle {
  constructor() {
    this.reset();
    this.y = randomRange(0, canvas.height);
  }
  reset() {
    this.x = randomRange(0, canvas.width);
    this.y = canvas.height + randomRange(0, 100);
    this.radius = randomRange(1, 3);
    this.speedY = randomRange(0.3, 1.1);
    this.speedX = randomRange(-0.3, 0.3);
    this.opacity = randomRange(0.15, 0.7);
    this.flicker = randomRange(0.005, 0.02);
  }
  update() {
    this.y -= this.speedY;
    this.x += this.speedX;
    this.opacity += (Math.random() > 0.5 ? this.flicker : -this.flicker);
    this.opacity = Math.min(0.8, Math.max(0.1, this.opacity));
    if (this.y < -10) this.reset();
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(180, 200, 255, ${this.opacity})`;
    ctx.shadowBlur = 8;
    ctx.shadowColor = 'rgba(150, 170, 255, 0.8)';
    ctx.fill();
  }
}

for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push(new Particle());
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.update();
    p.draw();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// ---------- Escaping NO Button ----------
const noBtn = document.getElementById('no-btn');
const yesBtn = document.getElementById('yes-btn');
const popup = document.getElementById('glass-popup');

let noEscapeCount = 0;

function escapeNoButton() {
  const popupRect = popup.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  noBtn.classList.add('escaping');

  const margin = 20;
  const maxX = window.innerWidth - btnRect.width - margin;
  const maxY = window.innerHeight - btnRect.height - margin;

  const newX = randomRange(margin, Math.max(margin, maxX));
  const newY = randomRange(margin, Math.max(margin, maxY));

  noBtn.style.left = `${newX}px`;
  noBtn.style.top = `${newY}px`;

  noEscapeCount++;

  // After a few escapes, shrink it a little to add to the fun
  if (noEscapeCount > 4 && noEscapeCount <= 10) {
    const scale = Math.max(0.5, 1 - (noEscapeCount - 4) * 0.06);
    noBtn.style.transform = `scale(${scale})`;
  }
}

noBtn.addEventListener('mouseenter', escapeNoButton);
noBtn.addEventListener('touchstart', (e) => {
  e.preventDefault();
  escapeNoButton();
}, { passive: false });

// Fallback: clicking NO (if somehow caught) also escapes instead of doing anything
noBtn.addEventListener('click', (e) => {
  e.preventDefault();
  escapeNoButton();
});

// ---------- YES Button: Move to Phase 2 ----------
yesBtn.addEventListener('click', () => {
  const landing = document.getElementById('landing-screen');
  const phoneScreen = document.getElementById('phone-screen');

  triggerConfetti(90);

  landing.style.transition = 'opacity 0.6s ease';
  landing.style.opacity = '0';

  setTimeout(() => {
    landing.classList.remove('active');
    landing.style.display = 'none';

    phoneScreen.classList.add('active');
    initPhoneScene();
  }, 600);
});

/* ================================
   Phase 2: Three.js 3D iPhone
================================= */
let sceneInitialized = false;
let islandMesh = null;
let iphoneGroup = null;
let controlsRef = null;
let reflectionGroupRef = null;

function initPhoneScene() {
  if (sceneInitialized) return;
  sceneInitialized = true;

  const container = document.getElementById('iphone-3d-container');
  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  // ---- Scene / Camera / Renderer ----
  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 1.1, 8.6);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // ---- Lighting ----
  const ambient = new THREE.AmbientLight(0xffffff, 0.55);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(4, 6, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -4;
  keyLight.shadow.camera.right = 4;
  keyLight.shadow.camera.top = 4;
  keyLight.shadow.camera.bottom = -4;
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 20;
  keyLight.shadow.bias = -0.002;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x99aaff, 0.6);
  rimLight.position.set(-5, -2, -4);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0xffffff, 0.4);
  fillLight.position.set(0, 0, 5);
  scene.add(fillLight);

  // ---- iPhone Group ----
  const iphone = new THREE.Group();
  scene.add(iphone);

  // Titanium body
  const bodyGeo = new THREE.BoxGeometry(2.1, 4.3, 0.34);
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x8e8e93,
    metalness: 0.85,
    roughness: 0.28,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  iphone.add(body);

  // Side frame highlight (slightly larger, behind body, gives edge shine)
  const frameGeo = new THREE.BoxGeometry(2.16, 4.36, 0.3);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xb8b8bd,
    metalness: 0.95,
    roughness: 0.15,
  });
  const frame = new THREE.Mesh(frameGeo, frameMat);
  frame.position.z = -0.02;
  iphone.add(frame);

  // Front display
  const screenGeo = new THREE.PlaneGeometry(1.94, 4.14);
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0x050505,
    metalness: 0.2,
    roughness: 0.1,
  });
  const screen = new THREE.Mesh(screenGeo, screenMat);
  screen.position.z = 0.171;
  iphone.add(screen);

  // Dynamic Island
  const islandGeo = new THREE.BoxGeometry(0.55, 0.16, 0.02);
  const islandMat = new THREE.MeshStandardMaterial({ color: 0x000000 });
  const island = new THREE.Mesh(islandGeo, islandMat);
  island.position.set(0, 1.75, 0.182);
  island.userData.isDynamicIsland = true;
  iphone.add(island);
  islandMesh = island;
  iphoneGroup = iphone;

  // Back panel (slightly different tone for a glass-like back)
  const backGeo = new THREE.PlaneGeometry(2.05, 4.25);
  const backMat = new THREE.MeshStandardMaterial({
    color: 0x9a9a9f,
    metalness: 0.6,
    roughness: 0.35,
  });
  const back = new THREE.Mesh(backGeo, backMat);
  back.position.z = -0.172;
  back.rotation.y = Math.PI;
  iphone.add(back);

  // Triple camera module (bump)
  const camModuleGeo = new THREE.BoxGeometry(1.15, 1.15, 0.06);
  const camModuleMat = new THREE.MeshStandardMaterial({
    color: 0x707074,
    metalness: 0.8,
    roughness: 0.3,
  });
  const camModule = new THREE.Mesh(camModuleGeo, camModuleMat);
  camModule.position.set(-0.65, 1.5, -0.2);
  iphone.add(camModule);

  const lensPositions = [
    [-0.28, 0.28],
    [0.28, 0.28],
    [0, -0.28],
  ];
  lensPositions.forEach(([lx, ly]) => {
    const ringGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x1a1a1c,
      metalness: 0.7,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(camModule.position.x + lx, camModule.position.y + ly, -0.24);
    iphone.add(ring);

    const lensGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.03, 32);
    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0a12,
      metalness: 0.3,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    });
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(camModule.position.x + lx, camModule.position.y + ly, -0.26);
    iphone.add(lens);
  });

  // Flash + LiDAR dots on camera module
  const dotGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16);
  const dotMat = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });
  const flash = new THREE.Mesh(dotGeo, dotMat);
  flash.rotation.x = Math.PI / 2;
  flash.position.set(camModule.position.x + 0.28, camModule.position.y - 0.28, -0.24);
  iphone.add(flash);

  // Slight initial tilt so it looks dimensional immediately
  iphone.rotation.y = -0.35;
  iphone.rotation.x = 0.08;

  // ---- Phase 7: Ground contact shadow ----
  const groundY = -2.35;
  const shadowGeo = new THREE.PlaneGeometry(8, 8);
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.4 });
  const shadowCatcher = new THREE.Mesh(shadowGeo, shadowMat);
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.y = groundY;
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  // ---- Phase 7: Faint mirror reflection below the phone ----
  const reflection = iphone.clone(true);
  reflection.scale.y = -1;
  reflection.position.y = 2 * groundY;
  reflection.traverse((child) => {
    if (child.isMesh) {
      child.material = child.material.clone();
      child.material.transparent = true;
      child.material.opacity = 0.16;
      child.material.depthWrite = false;
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });
  scene.add(reflection);
  reflectionGroupRef = reflection;

  // ---- Controls ----
  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.4;
  controls.minPolarAngle = Math.PI / 2 - 0.6;
  controls.maxPolarAngle = Math.PI / 2 + 0.6;

  controls.addEventListener('start', () => {
    controls.autoRotate = false;
  });

  controlsRef = controls;

  // ---- Resize handling ----
  function handleResize() {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', handleResize);

  // ---- Animate ----
  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    if (reflectionGroupRef) {
      reflectionGroupRef.rotation.y = iphone.rotation.y;
      reflectionGroupRef.rotation.x = iphone.rotation.x;
    }
    renderer.render(scene, camera);
  }
  animate();
}

/* ================================
   Phase 3: Unlock / Face ID / Dynamic Island
================================= */
const tapHint = document.getElementById('tap-hint');
const dragHint = document.getElementById('drag-hint');
const faceidOverlay = document.getElementById('faceid-overlay');
const faceidLabel = document.getElementById('faceid-label');
const iphoneContainer = document.getElementById('iphone-3d-container');

let unlockStarted = false;

function startUnlockSequence() {
  if (unlockStarted) return;
  unlockStarted = true;

  tapHint.classList.add('hidden');
  dragHint.classList.add('hidden');

  faceidLabel.textContent = 'Scanning Face ID…';
  faceidOverlay.classList.remove('success');
  faceidOverlay.classList.add('active');

  // Scanning phase
  setTimeout(() => {
    faceidOverlay.classList.add('success');
    faceidLabel.textContent = 'Face ID Recognized';

    triggerConfetti(120);

    // Dynamic Island reacts
    animateIslandExpand();

    // Hide overlay and move to home screen
    setTimeout(() => {
      faceidOverlay.classList.remove('active');
      goToHomeScreen();
    }, 1000);
  }, 1600);
}

function animateIslandExpand() {
  if (!islandMesh) return;

  const duration = 260;
  const targetScaleX = 2.4;
  const startTime = performance.now();

  function easeOutBack(t) {
    const c1 = 1.7;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function grow(now) {
    const t = Math.min(1, (now - startTime) / duration);
    islandMesh.scale.x = 1 + (targetScaleX - 1) * easeOutBack(t);
    if (t < 1) {
      requestAnimationFrame(grow);
    } else {
      setTimeout(shrinkBack, 300);
    }
  }

  function shrinkBack() {
    const shrinkStart = performance.now();
    function shrink(now) {
      const t = Math.min(1, (now - shrinkStart) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      islandMesh.scale.x = targetScaleX - (targetScaleX - 1) * eased;
      if (t < 1) requestAnimationFrame(shrink);
    }
    requestAnimationFrame(shrink);
  }

  requestAnimationFrame(grow);
}

function goToHomeScreen() {
  const phoneScreen = document.getElementById('phone-screen');
  const homeScreen = document.getElementById('home-screen');

  phoneScreen.style.transition = 'opacity 0.6s ease';
  phoneScreen.style.opacity = '0';

  setTimeout(() => {
    phoneScreen.classList.remove('active');
    phoneScreen.style.display = 'none';

    homeScreen.classList.add('active');
    // Phase 4 will render the home screen UI here
    console.log('Phase 4 will render the home screen here.');
  }, 600);
}

// Tap the hint text to unlock, or a genuine tap (not a drag) on the phone itself
tapHint.addEventListener('click', startUnlockSequence);

let pointerDownPos = null;

iphoneContainer.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

iphoneContainer.addEventListener('pointerup', (e) => {
  if (!pointerDownPos) return;
  const dx = e.clientX - pointerDownPos.x;
  const dy = e.clientY - pointerDownPos.y;
  const moved = Math.sqrt(dx * dx + dy * dy);
  pointerDownPos = null;

  // Only counts as a "tap" if the pointer barely moved (i.e. not a drag/rotate)
  if (moved < 6) {
    startUnlockSequence();
  }
});

/* ================================
   Phase 4: Home Screen
================================= */

// Live status bar clock (real device time)
function updateStatusTime() {
  const statusTime = document.getElementById('status-time');
  if (!statusTime) return;
  const now = new Date();
  let hours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  statusTime.textContent = `${hours}:${minutes}`;
}
updateStatusTime();
setInterval(updateStatusTime, 15000);

// App icon taps → Phase 5 confirmation popup → loading → funny message
const appIcons = document.querySelectorAll('.app-icon');
const appPopup = document.getElementById('app-popup');
const appPopupName = document.getElementById('app-popup-name');
const appYesBtn = document.getElementById('app-yes-btn');
const appNoBtn = document.getElementById('app-no-btn');

const appLoading = document.getElementById('app-loading');
const loadingIcon = document.getElementById('loading-icon');
const loadingBarFill = document.getElementById('loading-bar-fill');
const loadingPercent = document.getElementById('loading-percent');

const appFunny = document.getElementById('app-funny');
const funnyEmoji = document.getElementById('funny-emoji');
const funnyMessage = document.getElementById('funny-message');
const funnyBackBtn = document.getElementById('funny-back-btn');

const appInfo = {
  phone:    { name: 'Phone',     icon: '📞', emoji: '📵', message: 'No balance, no call. Recharge korle abar try koro, Gorib! 😂' },
  safari:   { name: 'Safari',    icon: '🧭', emoji: '🌐', message: 'Internet package shesh! Wifi khuje nao pasher barir. 📶🚫' },
  camera:   { name: 'Camera',    icon: '📷', emoji: '🚫', message: 'Camera denied. Selfie tolar shokh eibar bad dao. 🤳❌' },
  photos:   { name: 'Photos',    icon: '🖼️', emoji: '📭', message: 'Gallery is completely empty… just like your wallet. 🖼️💸' },
  clock:    { name: 'Clock',     icon: '🕐', emoji: '⏰', message: 'Somoy nosto na kore, kaj e phire jao, Gorib! ⏳' },
  appstore: { name: 'App Store', icon: '🅰️', emoji: '💾', message: 'Storage full — but your dreams are bigger anyway. 😅' },
  wallet:   { name: 'Wallet',    icon: '💳', emoji: '💸', message: 'Wallet Balance: 0 Taka. Try again next month. 💳❌' },
  settings: { name: 'Settings',  icon: '⚙️', emoji: '🔒', message: 'Settings locked. Poor Mode is permanently ON. ⚙️🔒' },
  mail:     { name: 'Mail',      icon: '✉️', emoji: '📪', message: 'You have 0 new emails, 0 new hope. 📧😢' },
  music:    { name: 'Music',     icon: '🎵', emoji: '🎧', message: 'Premium not available. Enjoy the ringtone version only. 🎶' },
};

let currentApp = null;

function hideAllOverlays() {
  appPopup.classList.remove('active');
  appLoading.classList.remove('active');
  appFunny.classList.remove('active');
}

appIcons.forEach((icon) => {
  icon.addEventListener('click', () => {
    currentApp = icon.dataset.app;
    const info = appInfo[currentApp] || { name: 'this app' };
    appPopupName.textContent = info.name;
    hideAllOverlays();
    appPopup.classList.add('active');
  });
});

appNoBtn.addEventListener('click', () => {
  appPopup.classList.remove('active');
  currentApp = null;
});

appYesBtn.addEventListener('click', () => {
  appPopup.classList.remove('active');
  startAppLoading(currentApp);
});

function startAppLoading(appKey) {
  const info = appInfo[appKey];
  if (!info) return;

  loadingIcon.textContent = info.icon;
  loadingBarFill.style.width = '0%';
  loadingPercent.textContent = '0%';
  appLoading.classList.add('active');

  let progress = 0;
  const interval = setInterval(() => {
    progress += Math.floor(Math.random() * 12) + 6; // uneven, natural-feeling steps
    if (progress >= 100) {
      progress = 100;
      clearInterval(interval);
      setTimeout(() => {
        appLoading.classList.remove('active');
        showFunnyMessage(appKey);
      }, 400);
    }
    loadingBarFill.style.width = `${progress}%`;
    loadingPercent.textContent = `${progress}%`;
  }, 180);
}

function showFunnyMessage(appKey) {
  const info = appInfo[appKey];
  if (!info) return;

  funnyEmoji.textContent = info.emoji;
  funnyMessage.textContent = info.message;
  appFunny.classList.add('active');
}

funnyBackBtn.addEventListener('click', () => {
  appFunny.classList.remove('active');
  currentApp = null;
});

/* ================================
   Phase 6: Flip to Gold Back Message
================================= */
const flipBtn = document.getElementById('flip-btn');
const backMessage = document.getElementById('back-message');

const FRONT_ROTATION_Y = -0.35;
const BACK_ROTATION_Y = Math.PI;

let showingBack = false;
let flipInProgress = false;

function tweenRotationY(targetY, duration, onComplete) {
  if (!iphoneGroup) return;
  const startY = iphoneGroup.rotation.y;
  const startTime = performance.now();

  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3); // ease-out
    iphoneGroup.rotation.y = startY + (targetY - startY) * eased;
    if (t < 1) {
      requestAnimationFrame(step);
    } else if (onComplete) {
      onComplete();
    }
  }
  requestAnimationFrame(step);
}

flipBtn.addEventListener('click', () => {
  if (flipInProgress || !iphoneGroup) return;
  flipInProgress = true;

  if (controlsRef) controlsRef.autoRotate = false;

  if (!showingBack) {
    // Rotate to reveal the back
    tweenRotationY(BACK_ROTATION_Y, 700, () => {
      flipInProgress = false;
    });
    setTimeout(() => backMessage.classList.add('active'), 550);
    flipBtn.textContent = '🔄 See the Front';
    showingBack = true;
  } else {
    // Rotate back to the front
    backMessage.classList.remove('active');
    tweenRotationY(FRONT_ROTATION_Y, 700, () => {
      flipInProgress = false;
      if (controlsRef) controlsRef.autoRotate = true;
    });
    flipBtn.textContent = '🔄 See the Back';
    showingBack = false;
  }
});

// Hide the flip button once the phone is unlocked (it only makes sense pre-unlock)
const originalStartUnlockSequence = startUnlockSequence;
startUnlockSequence = function () {
  flipBtn.classList.add('hidden');
  backMessage.classList.remove('active');
  originalStartUnlockSequence();
};

/* ================================
   Phase 7: Confetti Engine
================================= */
const confettiCanvas = document.getElementById('confetti-canvas');
const confettiCtx = confettiCanvas.getContext('2d');

function resizeConfettiCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeConfettiCanvas();
window.addEventListener('resize', resizeConfettiCanvas);

const confettiColors = ['#ffd700', '#34d399', '#0a84ff', '#fa233b', '#bf5af2', '#ffffff'];
let confettiPieces = [];
let confettiRunning = false;

function triggerConfetti(count = 80) {
  for (let i = 0; i < count; i++) {
    confettiPieces.push({
      x: Math.random() * confettiCanvas.width,
      y: -20 - Math.random() * 120,
      size: randomRange(6, 12),
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      speedY: randomRange(2.5, 5.5),
      speedX: randomRange(-1.5, 1.5),
      rotation: randomRange(0, Math.PI * 2),
      rotationSpeed: randomRange(-0.15, 0.15),
      life: 1,
    });
  }
  if (!confettiRunning) {
    confettiRunning = true;
    requestAnimationFrame(animateConfetti);
  }
}

function animateConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  confettiPieces.forEach((p) => {
    p.x += p.speedX;
    p.y += p.speedY;
    p.rotation += p.rotationSpeed;
    if (p.y > confettiCanvas.height * 0.75) {
      p.life -= 0.02;
    }

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate(p.rotation);
    confettiCtx.globalAlpha = Math.max(0, p.life);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    confettiCtx.restore();
  });

  confettiPieces = confettiPieces.filter(
    (p) => p.life > 0 && p.y < confettiCanvas.height + 40
  );

  if (confettiPieces.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiRunning = false;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}
