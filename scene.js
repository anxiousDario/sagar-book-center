import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

(function initScene() {
  var canvas = document.getElementById('hero-canvas');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  if (!canvas || reducedMotion) return;

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !coarsePointer, powerPreference: 'high-performance' });
  } catch (error) {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  var root = new THREE.Group();
  root.position.set(2.7, 0.15, 0);
  root.rotation.set(-0.08, -0.35, 0.04);
  scene.add(root);

  var bookGeometry = new THREE.BoxGeometry(2.15, 3.05, 0.34, 2, 2, 2);
  var coverMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x9b7140,
    roughness: 0.45,
    metalness: 0.05,
    clearcoat: 0.2,
    clearcoatRoughness: 0.7
  });
  var coverTexture = new THREE.TextureLoader().load(
    'books-images/20%20GSET%20book.jpg',
    function (texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      coverMaterial.color.set(0xffffff);
      coverMaterial.map = texture;
      coverMaterial.needsUpdate = true;
    },
    undefined,
    function (error) {
      console.error('Unable to load the 3D book cover image.', error);
    }
  );
  var pagesMaterial = new THREE.MeshStandardMaterial({ color: 0xe8decb, roughness: 0.82 });
  var spineMaterial = new THREE.MeshStandardMaterial({ color: 0x4e3520, roughness: 0.6 });
  var book = new THREE.Mesh(bookGeometry, [pagesMaterial, pagesMaterial, pagesMaterial, pagesMaterial, coverMaterial, spineMaterial]);
  root.add(book);

  var ringGeometry = new THREE.TorusGeometry(2.05, 0.018, 8, 140);
  var ringMaterial = new THREE.MeshBasicMaterial({ color: 0xd1a66d, transparent: true, opacity: 0.42 });
  var ring = new THREE.Mesh(ringGeometry, ringMaterial);
  ring.rotation.x = 1.18;
  ring.rotation.z = 0.2;
  root.add(ring);

  var particleCount = coarsePointer ? 240 : 480;
  var particlePositions = new Float32Array(particleCount * 3);
  for (var i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 14;
    particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 5;
  }
  var particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  var particleMaterial = new THREE.PointsMaterial({ color: 0xf0c98d, size: 0.018, transparent: true, opacity: 0.48, sizeAttenuation: true });
  var particles = new THREE.Points(particleGeometry, particleMaterial);
  scene.add(particles);

  scene.add(new THREE.HemisphereLight(0xfff2d6, 0x1a1008, 1.8));
  var key = new THREE.DirectionalLight(0xffd59b, 3);
  key.position.set(-4, 5, 7);
  scene.add(key);
  var rim = new THREE.DirectionalLight(0x89a7b4, 1.2);
  rim.position.set(5, 1, -3);
  scene.add(rim);

  var pointer = { x: 0, y: 0 };
  var target = { x: 0, y: 0 };
  function onPointerMove(event) {
    target.x = (event.clientX / window.innerWidth - 0.5) * 0.32;
    target.y = (event.clientY / window.innerHeight - 0.5) * 0.22;
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  var visible = true;
  var frameId = 0;
  var lastTime = 0;

  function resize() {
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    root.position.x = width < 640 ? 1.55 : width < 980 ? 2.1 : 2.7;
    root.scale.setScalar(width < 640 ? 0.68 : width < 980 ? 0.82 : 1);
  }

  function animate(time) {
    if (!visible) return;
    var delta = Math.min((time - lastTime) / 1000, 0.05);
    lastTime = time;
    pointer.x += (target.x - pointer.x) * 0.05;
    pointer.y += (target.y - pointer.y) * 0.05;
    root.rotation.y = -0.35 + pointer.x + Math.sin(time * 0.00018) * 0.08;
    root.rotation.x = -0.08 + pointer.y;
    root.position.y = 0.15 + Math.sin(time * 0.0007) * 0.08;
    ring.rotation.z += delta * 0.035;
    particles.rotation.y += delta * 0.018;
    renderer.render(scene, camera);
    frameId = window.requestAnimationFrame(animate);
  }

  var observer = new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
    if (visible) {
      window.cancelAnimationFrame(frameId);
      lastTime = performance.now();
      frameId = window.requestAnimationFrame(animate);
    } else {
      window.cancelAnimationFrame(frameId);
    }
  });
  observer.observe(canvas);

  window.addEventListener('resize', resize, { passive: true });
  resize();
  frameId = window.requestAnimationFrame(animate);

  window.addEventListener('pagehide', function () {
    window.cancelAnimationFrame(frameId);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', onPointerMove);
    observer.disconnect();
    bookGeometry.dispose();
    coverTexture.dispose();
    ringGeometry.dispose();
    particleGeometry.dispose();
    coverMaterial.dispose();
    pagesMaterial.dispose();
    spineMaterial.dispose();
    ringMaterial.dispose();
    particleMaterial.dispose();
    renderer.dispose();
  }, { once: true });
}());
