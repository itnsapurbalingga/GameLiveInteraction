import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('ambient-bg');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1080 / 1920, 0.1, 1000);
camera.position.z = 5;

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Starfield
const starGeo = new THREE.BufferGeometry();
const starCount = 800;
const positions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 10 + Math.random() * 40;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.15, transparent: true, opacity: 0.9 });
scene.add(new THREE.Points(starGeo, starMat));

// A large glowing planet/star
const planetGeo = new THREE.SphereGeometry(1.8, 48, 48);
const planetMat = new THREE.MeshStandardMaterial({
  color: 0xaa94ff,
  emissive: 0x5544cc,
  emissiveIntensity: 0.5,
  roughness: 0.4,
  metalness: 0.2,
});
const planet = new THREE.Mesh(planetGeo, planetMat);
planet.position.set(-6, 0, -15);
scene.add(planet);

// Glow sprite for planet
const glowMat = new THREE.SpriteMaterial({
  color: 0xaa94ff,
  transparent: true,
  opacity: 0.5,
  blending: THREE.AdditiveBlending,
});
const glowSprite = new THREE.Sprite(glowMat);
glowSprite.scale.set(8, 8, 1);
glowSprite.position.copy(planet.position);
scene.add(glowSprite);

// Particles/asteroids
const astroGeo = new THREE.BufferGeometry();
const astroCount = 150;
const astroPositions = new Float32Array(astroCount * 3);
for (let i = 0; i < astroCount; i++) {
  astroPositions[i * 3] = (Math.random() - 0.5) * 80;
  astroPositions[i * 3 + 1] = (Math.random() - 0.5) * 80;
  astroPositions[i * 3 + 2] = (Math.random() - 0.5) * 80 - 10;
}
astroGeo.setAttribute('position', new THREE.BufferAttribute(astroPositions, 3));
scene.add(new THREE.Points(astroGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.6 })));

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  planet.rotation.y += 0.002;
  planet.position.x = Math.sin(t * 0.2) * 6;
  glowSprite.position.copy(planet.position);
  scene.children.forEach(child => {
    if (child.type === 'Points') child.rotation.y += 0.001;
  });
  renderer.render(scene, camera);
}
animate();