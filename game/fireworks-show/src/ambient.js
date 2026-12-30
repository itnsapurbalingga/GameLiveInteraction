import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.getElementById('ambient-bg');
const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1080 / 1920, 0.1, 1000);
camera.position.z = 6;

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

// Starfield background
const starGeo = new THREE.BufferGeometry();
const starCount = 600;
const positions = new Float32Array(starCount * 3);
for (let i = 0; i < starCount; i++) {
  const r = 15 + Math.random() * 50;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = r * Math.cos(phi);
}
starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.1, transparent: true, opacity: 0.7 })));

// Firework-like particle system (exploding bursts)
function createFireworkBurst(x, y, z, color) {
  const count = 60;
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 1 + Math.random() * 2;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    velocities.push({ x: Math.sin(phi) * Math.cos(theta) * speed, y: Math.sin(phi) * Math.sin(theta) * speed, z: Math.cos(phi) * speed });
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color, size: 0.25, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  points.userData = { velocities, life: 1.6, elapsed: 0 };
}

// A few pre-scheduled bursts
for (let i = 0; i < 6; i++) {
  setTimeout(() => {
    createFireworkBurst(
      -5 + Math.random() * 10,
      3 + Math.random() * 6,
      -10,
      [0xffd56c, 0xff657c, 0x51e5df, 0xaa94ff][i % 4]
    );
  }, 1000 + i * 2500);
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  // Remove expired firework bursts
  scene.children.forEach(child => {
    if (child.userData && child.userData.elapsed !== undefined) {
      child.userData.elapsed += 0.016;
      if (child.userData.elapsed > child.userData.life) {
        scene.remove(child);
        child.geometry.dispose();
      } else {
        child.material.opacity = Math.max(0, 1 - child.userData.elapsed / child.userData.life);
        const pos = child.geometry.attributes.position.array;
        for (let i = 0; i < pos.length; i += 3) {
          pos[i] += child.userData.velocities[Math.floor(i / 3)].x * 0.016;
          pos[i + 1] += child.userData.velocities[Math.floor(i / 3)].y * 0.016;
          pos[i + 2] += child.userData.velocities[Math.floor(i / 3)].z * 0.016;
        }
        child.geometry.attributes.position.needsUpdate = true;
      }
    }
  });
  renderer.render(scene, camera);
}
animate();