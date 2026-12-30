import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('ambient-bg');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1080 / 1920, 0.1, 100);
camera.position.z = 15;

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

// Fog / mist atmosphere
const fogGeo = new THREE.BufferGeometry();
const fogCount = 500;
const positions = new Float32Array(fogCount * 3);
for (let i = 0; i < fogCount; i++) {
  const radius = 20 + Math.random() * 60;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
  positions[i * 3 + 2] = radius * Math.cos(phi) * Math.random();
}
fogGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const fogMat = new THREE.PointsMaterial({ color: 0x8be587, size: 0.08, transparent: true, opacity: 0.5, depthWrite: false });
scene.add(new THREE.Points(fogGeo, fogMat));

// Floating haunted house / cabin shapes
const houseGeom = new THREE.Shape();
houseGeom.moveTo(0, 0);
houseGeom.lineTo(20, 0);
houseGeom.lineTo(20, 30);
houseGeom.lineTo(10, 50);
houseGeom.lineTo(0, 30);
houseGeom.closePath();
const housePath = new THREE.Path(houseGeom);
const houseExtrude = { depth: 10, bevelEnabled: false };
const houseGeo = new THREE.ExtrudeGeometry(housePath, houseExtrude);
houseGeo.rotateX(Math.PI / 2);
const houseMat = new THREE.MeshStandardMaterial({ color: 0x8be587, transparent: true, opacity: 0.2, side: THREE.DoubleSide });
const house = new THREE.Mesh(houseGeo, houseMat);
house.position.set(-12, -5, -20);
scene.add(house);

// Another house
const house2Geo = new THREE.ExtrudeGeometry(housePath, houseExtrude);
house2Geo.rotateX(Math.PI / 2);
const house2 = new THREE.Mesh(house2Geo, houseMat);
house2.position.set(10, -8, -25);
scene.add(house2);

// Floating spectral particles
const spriteGeo = new THREE.BufferGeometry();
const spriteCount = 100;
const spritePositions = new Float32Array(spriteCount * 3);
for (let i = 0; i < spriteCount; i++) {
  spritePositions[i * 3] = (Math.random() - 0.5) * 50;
  spritePositions[i * 3 + 1] = (Math.random() - 0.5) * 50;
  spritePositions[i * 3 + 2] = -20 + Math.random() * 30;
}
spriteGeo.setAttribute('position', new THREE.BufferAttribute(spritePositions, 3));
const spriteMat = new THREE.PointsMaterial({ color: 0x8be587, size: 0.1, transparent: true, opacity: 0.4 });
scene.add(new THREE.Points(spriteGeo, spriteMat));

// Moon / glowing orb
const moonGeo = new THREE.SphereGeometry(1.5, 32, 32);
const moonMat = new THREE.MeshStandardMaterial({ color: 0x8be587, emissive: 0x557788, emissiveIntensity: 0.3 });
const moon = new THREE.Mesh(moonGeo, moonMat);
moon.position.set(-15, 15, -30);
scene.add(moon);

// Dust motes
const dustGeo = new THREE.BufferGeometry();
const dustCount = 80;
const dustPositions = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPositions[i * 3] = (Math.random() - 0.5) * 40;
  dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 40;
  dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 40;
}
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.3 })));

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  scene.children.forEach(child => {
    if (child.type === 'Points') {
      child.rotation.y += 0.002;
    }
  });
  renderer.render(scene, camera);
}
animate();