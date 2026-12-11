import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

export function initThreeScene(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  camera.position.z = 7;

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const geometry = new THREE.TorusKnotGeometry(1.25, 0.38, 180, 24, 2, 3);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x9166ff, metalness: 0.7, roughness: 0.18,
    clearcoat: 1, emissive: 0x311080, emissiveIntensity: 0.55
  });
  const mainObject = new THREE.Mesh(geometry, material);
  scene.add(mainObject);

  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.05, 0.012, 12, 120),
    new THREE.MeshBasicMaterial({ color: 0x37dff5, transparent: true, opacity: 0.65 })
  );
  ring1.rotation.set(1.1, 0.4, 0);
  scene.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.009, 12, 120),
    new THREE.MeshBasicMaterial({ color: 0x9c6cff, transparent: true, opacity: 0.5 })
  );
  ring2.rotation.set(-0.8, 0.8, 0);
  scene.add(ring2);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const purpleLight = new THREE.PointLight(0x9655ff, 35, 10);
  purpleLight.position.set(3, 3, 3);
  scene.add(purpleLight);
  const cyanLight = new THREE.PointLight(0x37dff5, 25, 10);
  cyanLight.position.set(-3, -2, 3);
  scene.add(cyanLight);

  const particleCount = 900;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ color: 0x8b7bff, size: 0.018, transparent: true, opacity: 0.75 })
  );
  scene.add(particles);

  let mouseX = 0;
  let mouseY = 0;
  container.addEventListener('pointermove', event => {
    const rect = container.getBoundingClientRect();
    mouseX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });
  container.addEventListener('pointerleave', () => { mouseX = 0; mouseY = 0; });

  const clock = new THREE.Clock();
  let animationId;
  function animate() {
    animationId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    mainObject.rotation.x += 0.002;
    mainObject.rotation.y += 0.004;
    mainObject.rotation.x += (mouseY * 0.18 - mainObject.rotation.x * 0.05) * 0.015;
    mainObject.rotation.y += (mouseX * 0.25 - mainObject.rotation.y * 0.05) * 0.015;
    ring1.rotation.z += 0.002;
    ring2.rotation.z -= 0.0015;
    particles.rotation.y = elapsed * 0.025;
    particles.rotation.x = Math.sin(elapsed * 0.2) * 0.08;
    mainObject.position.y = Math.sin(elapsed * 0.8) * 0.12;
    renderer.render(scene, camera);
  }
  animate();

  const resizeObserver = new ResizeObserver(() => {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  });
  resizeObserver.observe(container);

  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(animationId);
    resizeObserver.disconnect();
    renderer.dispose();
    geometry.dispose();
    material.dispose();
  }, { once: true });
}
