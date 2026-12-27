import * as THREE from 'three';

/* =========================================================
   1. ANIMATED SLIDE CONTROLLER
   ========================================================= */
const slidesTrack = document.getElementById('slides-track');
const slides = document.querySelectorAll('.slide');
const navLinks = document.querySelectorAll('.nav-link');
const dotBtns = document.querySelectorAll('.dot-btn');
const goButtons = document.querySelectorAll('[data-go-slide]');

let currentSlide = 0;
let isAnimating = false;
const totalSlides = slides.length;

function goToSlide(index) {
  if (index < 0 || index >= totalSlides || index === currentSlide || isAnimating) return;

  isAnimating = true;
  currentSlide = index;

  slidesTrack.style.transform = `translateY(-${currentSlide * 100}%)`;

  slides.forEach((s, i) => s.classList.toggle('active', i === currentSlide));
  navLinks.forEach((btn, i) => btn.classList.toggle('active', i === currentSlide));
  dotBtns.forEach((dot, i) => dot.classList.toggle('active', i === currentSlide));

  setTimeout(() => {
    isAnimating = false;
  }, 850);
}

// Mouse Wheel
window.addEventListener('wheel', (e) => {
  if (Math.abs(e.deltaY) < 25) return;
  if (e.deltaY > 0) goToSlide(currentSlide + 1);
  else goToSlide(currentSlide - 1);
}, { passive: true });

// Keyboard Arrows
window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'PageDown') goToSlide(currentSlide + 1);
  if (e.key === 'ArrowUp' || e.key === 'PageUp') goToSlide(currentSlide - 1);
});

// Touch Swipe (Mobile)
let touchStartY = 0;
window.addEventListener('touchstart', (e) => {
  touchStartY = e.touches[0].clientY;
}, { passive: true });

window.addEventListener('touchend', (e) => {
  const diff = touchStartY - e.changedTouches[0].clientY;
  if (Math.abs(diff) > 50) {
    if (diff > 0) goToSlide(currentSlide + 1);
    else goToSlide(currentSlide - 1);
  }
}, { passive: true });

// Click Controls
[...navLinks, ...dotBtns].forEach((el) => {
  el.addEventListener('click', () => goToSlide(Number(el.dataset.slide)));
});
goButtons.forEach((btn) => {
  btn.addEventListener('click', () => goToSlide(Number(btn.dataset.goSlide)));
});


/* =========================================================
   2. INTERACTIVE 3D HERO & SPATIAL VIEW (Three.js)
   ========================================================= */
const bgCanvas = document.getElementById('bg-3d');
const renderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.z = 7;

// Lights
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const cyanLight = new THREE.PointLight(0x00f0ff, 40, 30);
cyanLight.position.set(5, 5, 5);
scene.add(cyanLight);

const purpleLight = new THREE.PointLight(0x8a2be2, 40, 30);
purpleLight.position.set(-5, -5, 4);
scene.add(purpleLight);

// 3D Hero Centerpiece
const heroGroup = new THREE.Group();
scene.add(heroGroup);

const coreGeo = new THREE.IcosahedronGeometry(1.5, 1);
const coreMat = new THREE.MeshStandardMaterial({
  color: 0x111936,
  roughness: 0.2,
  metalness: 0.85,
  flatShading: true
});
const coreMesh = new THREE.Mesh(coreGeo, coreMat);
heroGroup.add(coreMesh);

const wireGeo = new THREE.IcosahedronGeometry(1.75, 1);
const wireMat = new THREE.MeshBasicMaterial({
  color: 0x00f0ff,
  wireframe: true,
  transparent: true,
  opacity: 0.45
});
const wireMesh = new THREE.Mesh(wireGeo, wireMat);
heroGroup.add(wireMesh);

const ringGeo = new THREE.TorusGeometry(2.5, 0.025, 16, 100);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x8a2be2, transparent: true, opacity: 0.7 });
const ringMesh = new THREE.Mesh(ringGeo, ringMat);
ringMesh.rotation.x = Math.PI / 2.6;
heroGroup.add(ringMesh);

// Starfield Background
const starCount = 1200;
const starPositions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount * 3; i++) {
  starPositions[i] = (Math.random() - 0.5) * 35;
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
const starMat = new THREE.PointsMaterial({ color: 0x9aa5c4, size: 0.05, transparent: true, opacity: 0.8 });
const starField = new THREE.Points(starGeo, starMat);
scene.add(starField);

// Mouse Parallax
let mouseX = 0;
let mouseY = 0;
window.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
});

const slide3DTargets = [
  [2.4, 0.1, 0],     // Slide 0: Hero (Right side)
  [-2.6, 0, 0.5],    // Slide 1: Skills (Left side)
  [0, -0.5, -3.5],   // Slide 2: Work (Deep background)
  [0, 0.8, -1.5]     // Slide 3: Hire Me (Centered)
];

function animate3D() {
  requestAnimationFrame(animate3D);
  const t = performance.now() * 0.001;

  coreMesh.rotation.y = t * 0.25;
  coreMesh.rotation.x = t * 0.15;
  wireMesh.rotation.y = -t * 0.2;
  ringMesh.rotation.z = t * 0.3;
  starField.rotation.y = t * 0.02;

  const isMobile = window.innerWidth < 768;
  const target = slide3DTargets[currentSlide];
  const targetX = (isMobile ? 0 : target[0]) + mouseX * 0.4;
  const targetY = target[1] - mouseY * 0.4;
  const targetZ = target[2];

  heroGroup.position.x += (targetX - heroGroup.position.x) * 0.05;
  heroGroup.position.y += (targetY - heroGroup.position.y) * 0.05;
  heroGroup.position.z += (targetZ - heroGroup.position.z) * 0.05;

  camera.position.x += (mouseX * 0.3 - camera.position.x) * 0.04;
  camera.position.y += (-mouseY * 0.3 - camera.position.y) * 0.04;

  renderer.render(scene, camera);
}
animate3D();


/* =========================================================
   3. ANIMATED INTERACTIVE DOTTED TEXT ("RAJ PATHAK")
   ========================================================= */
const textCanvas = document.getElementById('dotted-text-canvas');
const ctx = textCanvas.getContext('2d', { willReadFrequently: true });

const DISPLAY_NAME = 'RAJ PATHAK';
let particles = [];
const textMouse = { x: -9999, y: -9999, radius: 65 };

class DotParticle {
  constructor(targetX, targetY) {
    this.baseX = targetX;
    this.baseY = targetY;
    this.x = targetX + (Math.random() - 0.5) * 200;
    this.y = targetY + (Math.random() - 0.5) * 200;
    this.size = 2;
    this.color = Math.random() > 0.25 ? '#00f0ff' : '#ffffff';
  }

  update() {
    const dx = textMouse.x - this.x;
    const dy = textMouse.y - this.y;
    const dist = Math.hypot(dx, dy);

    if (dist < textMouse.radius && dist > 0) {
      const force = (textMouse.radius - dist) / textMouse.radius;
      this.x -= (dx / dist) * force * 10;
      this.y -= (dy / dist) * force * 10;
    } else {
      this.x += (this.baseX - this.x) * 0.09;
      this.y += (this.baseY - this.y) * 0.09;
    }
  }

  draw() {
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initDottedText() {
  const wrapper = textCanvas.parentElement;
  textCanvas.width = wrapper.clientWidth || 600;
  textCanvas.height = wrapper.clientHeight || 140;

  ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);

  // Scaled safely so "RAJ PATHAK" fits both mobile & desktop without clipping
  const fontSize = Math.min(textCanvas.width / (DISPLAY_NAME.length * 0.75), 80);
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${fontSize}px "Segoe UI", system-ui, sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(DISPLAY_NAME, 4, textCanvas.height / 2);

  const imageData = ctx.getImageData(0, 0, textCanvas.width, textCanvas.height);
  particles = [];

  const gap = 5;
  for (let y = 0; y < imageData.height; y += gap) {
    for (let x = 0; x < imageData.width; x += gap) {
      const alpha = imageData.data[(y * imageData.width + x) * 4 + 3];
      if (alpha > 128) {
        particles.push(new DotParticle(x, y));
      }
    }
  }
}

function animateDottedText() {
  ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
  for (let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
  }
  requestAnimationFrame(animateDottedText);
}

textCanvas.addEventListener('mousemove', (e) => {
  const rect = textCanvas.getBoundingClientRect();
  textMouse.x = e.clientX - rect.left;
  textMouse.y = e.clientY - rect.top;
});

textCanvas.addEventListener('mouseleave', () => {
  textMouse.x = -9999;
  textMouse.y = -9999;
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  initDottedText();
});

initDottedText();
animateDottedText();
