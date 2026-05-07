import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { AnaglyphEffect } from 'three/addons/effects/AnaglyphEffect.js';

const viewer = document.getElementById('viewer');

let scene, camera, renderer, effect, controls;
let mixer;
let clock = new THREE.Clock();
let usarAnaglifo = false;

// OBJETOS
let objetos = [];
let cubo, esfera, toroide, cono;
let cilindro, octaedro, icosaedro, donaAzul;
let estrellas;

init();
animate();

function init() {

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000); // fondo negro espacial

  camera = new THREE.PerspectiveCamera(
    60,
    viewer.clientWidth / viewer.clientHeight,
    0.1,
    1000
  );
  camera.position.set(0, 2, 6);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(viewer.clientWidth, viewer.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  viewer.appendChild(renderer.domElement);

  effect = new AnaglyphEffect(renderer);
  effect.setSize(viewer.clientWidth, viewer.clientHeight);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.4, 0);
  controls.enableDamping = true;

  // LUCES
  scene.add(new THREE.AmbientLight(0xffffff, 1.2));

  const dirLight = new THREE.DirectionalLight(0xffffff, 2);
  dirLight.position.set(5, 8, 5);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // PISO
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  scene.add(new THREE.GridHelper(20, 20));

  // ===== FIGURAS =====

  cubo = new THREE.Mesh(
    new THREE.BoxGeometry(0.8, 0.8, 0.8),
    new THREE.MeshStandardMaterial({ color: 0x00ffff })
  );
  cubo.position.set(-2.5, 1, 0);
  scene.add(cubo);
  objetos.push(cubo);

  esfera = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xff3333 })
  );
  esfera.position.set(2.5, 1.2, -1);
  scene.add(esfera);
  objetos.push(esfera);

  toroide = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.2, 16, 80),
    new THREE.MeshStandardMaterial({ color: 0xffff00 })
  );
  toroide.position.set(0, 2.5, -2);
  scene.add(toroide);
  objetos.push(toroide);

  cono = new THREE.Mesh(
    new THREE.ConeGeometry(0.5, 1.2, 32),
    new THREE.MeshStandardMaterial({ color: 0x22c55e })
  );
  cono.position.set(0, 0.6, 2);
  scene.add(cono);
  objetos.push(cono);

  cilindro = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.45, 1.2, 32),
    new THREE.MeshStandardMaterial({ color: 0xa855f7 })
  );
  cilindro.position.set(-3.5, 0.7, -2.5);
  scene.add(cilindro);
  objetos.push(cilindro);

  octaedro = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.65),
    new THREE.MeshStandardMaterial({ color: 0xf97316 })
  );
  octaedro.position.set(3.5, 1.4, -3);
  scene.add(octaedro);
  objetos.push(octaedro);

  icosaedro = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.65),
    new THREE.MeshStandardMaterial({ color: 0xec4899 })
  );
  icosaedro.position.set(-1.5, 2.8, -3.5);
  scene.add(icosaedro);
  objetos.push(icosaedro);

  donaAzul = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.5, 0.15, 100, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8 })
  );
  donaAzul.position.set(1.8, 2.6, -2.8);
  scene.add(donaAzul);
  objetos.push(donaAzul);

  // ===== ESTRELLAS =====
  const estrellasGeo = new THREE.BufferGeometry();
  const estrellasCount = 2000;

  const posiciones = new Float32Array(estrellasCount * 3);

  for (let i = 0; i < estrellasCount * 3; i++) {
    posiciones[i] = (Math.random() - 0.5) * 200;
  }

  estrellasGeo.setAttribute('position', new THREE.BufferAttribute(posiciones, 3));

  const estrellasMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.8
  });

  estrellas = new THREE.Points(estrellasGeo, estrellasMat);
  scene.add(estrellas);

  // ===== MODELO MIXAMO =====
  const loader = new FBXLoader();

  loader.load(
    'assets/personaje.fbx',
    (model) => {
      model.scale.set(0.015, 0.015, 0.015);
      scene.add(model);

      if (model.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);
        mixer.clipAction(model.animations[0]).play();
      }
    },
    undefined,
    (error) => {
      console.error(error);
      alert('Error cargando modelo. Verifica assets/personaje.fbx');
    }
  );

  // BOTONES
  document.getElementById('btnNormal').onclick = () => usarAnaglifo = false;
  document.getElementById('btnAnaglifo').onclick = () => usarAnaglifo = true;

  window.addEventListener('resize', resize);
}

function resize() {
  const w = viewer.clientWidth;
  const h = viewer.clientHeight;

  camera.aspect = w / h;
  camera.updateProjectionMatrix();

  renderer.setSize(w, h);
  effect.setSize(w, h);
}

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();
  const t = clock.elapsedTime;

  if (mixer) mixer.update(delta);

  // ROTACIÓN GENERAL
  objetos.forEach((obj, i) => {
    obj.rotation.x += 0.01 + i * 0.002;
    obj.rotation.y += 0.015 + i * 0.003;
  });

  // MOVIMIENTO
  cubo.position.z = Math.sin(t) * 2;
  esfera.position.z = Math.cos(t * 1.2) * 2;

  toroide.position.y = 2.5 + Math.sin(t * 1.5) * 0.5;
  toroide.position.z = -2 + Math.sin(t) * 1.5;

  cono.position.x = Math.sin(t * 1.4) * 2;

  cilindro.position.y = 0.7 + Math.sin(t * 1.8) * 0.4;

  octaedro.position.x = 3.5 + Math.sin(t * 1.2);
  octaedro.position.z = -3 + Math.cos(t * 1.2) * 1.2;

  icosaedro.position.y = 2.8 + Math.sin(t * 2) * 0.5;
  icosaedro.position.x = -1.5 + Math.cos(t);

  donaAzul.position.z = -2.8 + Math.sin(t * 1.5) * 1.5;
  donaAzul.position.y = 2.6 + Math.cos(t * 1.3) * 0.5;

  // ⭐ MOVIMIENTO DE ESTRELLAS
  estrellas.rotation.y += 0.0007;

  controls.update();

  usarAnaglifo
    ? effect.render(scene, camera)
    : renderer.render(scene, camera);
}