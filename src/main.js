import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import './style.css';

const canvas = document.querySelector('#scene');
const loaderEl = document.querySelector('#loading');
const loadBar = loaderEl.querySelector('b');
const loadCount = loaderEl.querySelector('em');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = matchMedia('(max-width: 760px)').matches;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' }); }
catch { document.documentElement.classList.add('no-webgl'); loaderEl.innerHTML = '<span>This device is showing the lightweight journey.</span>'; setTimeout(() => loaderEl.classList.add('done'), 900); }

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x26332f);
scene.fog = new THREE.FogExp2(0x273630, .0105);
const camera = new THREE.PerspectiveCamera(mobile ? 52 : 44, innerWidth / innerHeight, .1, 500);
camera.position.set(-37, 14, 34);

const palette = {
  stone: new THREE.MeshStandardMaterial({ color: 0xbab3a5, roughness: .82, metalness: .02 }),
  darkStone: new THREE.MeshStandardMaterial({ color: 0x444941, roughness: .72 }),
  timber: new THREE.MeshStandardMaterial({ color: 0x70523b, roughness: .62 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x2c302d, roughness: .35, metalness: .75 }),
  warmGlass: new THREE.MeshPhysicalMaterial({ color: 0xe5b881, roughness: .12, transmission: .35, transparent: true, opacity: .72, emissive: 0x8e4f24, emissiveIntensity: .18 }),
};
function mesh(geometry, material, position, scale = [1, 1, 1], rotation = [0, 0, 0], parent = scene) {
  const value = new THREE.Mesh(geometry, material); value.position.set(...position); value.scale.set(...scale); value.rotation.set(...rotation); value.castShadow = true; value.receiveShadow = true; parent.add(value); return value;
}
function makeTerrain() {
  const geometry = new THREE.PlaneGeometry(180, 150, 80, 70), position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) { const x = position.getX(i), y = position.getY(i), shore = THREE.MathUtils.smoothstep(Math.abs(x + 2), 12, 80), ridge = Math.sin(x * .075) * 3 + Math.cos(y * .09) * 2.3 + Math.sin((x + y) * .11) * 1.5; position.setZ(i, shore * (ridge + Math.max(0, (Math.abs(x) - 15) * .15)) - 2.2); }
  geometry.computeVertexNormals(); return mesh(geometry, new THREE.MeshStandardMaterial({ color: 0x465044, roughness: .98 }), [8, -2.2, -18], [1, 1, 1], [-Math.PI / 2, 0, -.05]);
}
function makeWater() { return mesh(new THREE.PlaneGeometry(190, 180), new THREE.MeshPhysicalMaterial({ color: 0x1b3a3b, roughness: .12, metalness: .12, transmission: .14, transparent: true, opacity: .92 }), [0, -1.25, 16], [1, 1, 1], [-Math.PI / 2, 0, 0]); }
function makeResidence() {
  const house = new THREE.Group(); house.position.set(7, 2.4, -13); scene.add(house);
  mesh(new THREE.BoxGeometry(25, .65, 13), palette.darkStone, [0, -1.1, 0], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(12.5, 7.2, 11), palette.stone, [-5.3, 2.2, 0], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(13.2, 6.2, 10.4), palette.warmGlass, [6.1, 1.8, .15], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(13.5, .42, 11.2), palette.metal, [6, 5.05, 0], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(27, .5, 14.5), palette.stone, [.4, 5.25, 0], [1, 1, 1], [0, 0, 0], house);
  for (let i = 0; i < 15; i++) mesh(new THREE.BoxGeometry(.13, 5.5, .35), palette.timber, [1.1 + i * .72, 1.8, 5.45], [1, 1, 1], [0, 0, 0], house);
  for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(.11, 6.15, 10.5), palette.metal, [1.05 + i * 4.3, 1.85, 0], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(18, .22, 7), new THREE.MeshPhysicalMaterial({ color: 0x285757, roughness: .08, metalness: .15 }), [1.5, -1, 10], [1, 1, 1], [0, 0, 0], house);
  mesh(new THREE.BoxGeometry(10, .32, 4.5), palette.timber, [6, -1, 15.8], [1, 1, 1], [0, 0, 0], house);
  const lamp = new THREE.PointLight(0xf3b877, 95, 30, 2); lamp.position.set(5, 2.2, 2); house.add(lamp); return house;
}
makeTerrain(); const water = makeWater(); const residence = makeResidence();
scene.add(new THREE.HemisphereLight(0xb7c9d2, 0x20271f, 1.6));
const sun = new THREE.DirectionalLight(0xffd7ad, 4.2); sun.position.set(-25, 38, 16); sun.castShadow = !mobile; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = sun.shadow.camera.bottom = -45; sun.shadow.camera.right = sun.shadow.camera.top = 45; scene.add(sun);

const stars = new Float32Array(720); for (let i = 0; i < 240; i++) { stars[i * 3] = (Math.random() - .5) * 100; stars[i * 3 + 1] = Math.random() * 18; stars[i * 3 + 2] = (Math.random() - .5) * 100; }
const starGeometry = new THREE.BufferGeometry(); starGeometry.setAttribute('position', new THREE.BufferAttribute(stars, 3));
const particles = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0xcad6bd, size: .055, transparent: true, opacity: .55, depthWrite: false })); scene.add(particles);

new RGBELoader().load('https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/qwantani_dusk_2_1k.hdr', texture => { texture.mapping = THREE.EquirectangularReflectionMapping; scene.environment = texture; scene.background = texture; scene.backgroundIntensity = .42; }, undefined, () => {});
const gltf = new GLTFLoader();
[
  ['https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Sponza/glTF/Sponza.gltf', .014, [6, 1, -45], Math.PI / 2],
  ['https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/modern_coffee_table_01/modern_coffee_table_01_1k.gltf', 1.1, [12, 1.1, -10], 0],
  ['https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/rock_09/rock_09_1k.gltf', 16, [-12, -1.2, -5], .4],
  ['https://dl.polyhaven.org/file/ph-assets/Models/gltf/1k/potted_plant_04/potted_plant_04_1k.gltf', 2.5, [10, 1.1, -9], 0],
].forEach(([url, scale, pos, rotate], index) => gltf.load(url, asset => { const model = asset.scene; model.scale.setScalar(scale); model.position.set(...pos); model.rotation.y = rotate; model.traverse(o => { if (o.isMesh) { o.castShadow = index !== 0; o.receiveShadow = true; } }); scene.add(model); }, undefined, () => {}));

const keyframes = [
  { p: [-37, 14, 34], t: [5, 2, -11], fog: 0x273630 }, { p: [-18, 7.5, 18], t: [4, 2, -12], fog: 0x344139 }, { p: [4, 5.5, 17], t: [6, 1.8, -12], fog: 0x4b554c }, { p: [14, 3.4, -2], t: [7, 2.1, -14], fog: 0x7d725c }, { p: [3, 7.5, -24], t: [6, 2.2, -40], fog: 0x24302c }, { p: [21, 8.2, 5], t: [6, 1, -11], fog: 0x192522 },
];
const stops = [0, .19, .39, .61, .8, 1]; let targetProgress = 0, smoothProgress = 0, pointerX = 0, pointerY = 0, highQuality = !mobile;
function interpolateFrame(progress) { let i = stops.findIndex(stop => stop >= progress); i = i <= 0 ? 1 : i; const a = keyframes[i - 1], b = keyframes[i], local = THREE.MathUtils.smoothstep((progress - stops[i - 1]) / (stops[i] - stops[i - 1]), 0, 1); return { pos: new THREE.Vector3(...a.p).lerp(new THREE.Vector3(...b.p), local), target: new THREE.Vector3(...a.t).lerp(new THREE.Vector3(...b.t), local), color: new THREE.Color(a.fog).lerp(new THREE.Color(b.fog), local) }; }
function updateCopy(progress) { const next = stops.slice(1).findIndex(stop => progress < stop), stage = next < 0 ? 5 : next; document.querySelectorAll('.spatial').forEach((el, i) => el.classList.toggle('is-active', i === stage)); document.querySelector('.progress i').style.height = `${progress * 100}%`; document.querySelector('.progress span').textContent = String(stage + 1).padStart(2, '0'); }
function onScroll() { targetProgress = scrollY / (document.documentElement.scrollHeight - innerHeight); if (reduceMotion) { smoothProgress = targetProgress; updateCopy(smoothProgress); } }
addEventListener('scroll', onScroll, { passive: true }); addEventListener('pointermove', e => { pointerX = e.clientX / innerWidth - .5; pointerY = e.clientY / innerHeight - .5; }, { passive: true }); addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer?.setSize(innerWidth, innerHeight, false); });
document.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', event => { event.preventDefault(); scrollTo({ top: Number(button.dataset.jump) * (document.documentElement.scrollHeight - innerHeight), behavior: reduceMotion ? 'auto' : 'smooth' }); document.querySelector('#journey-nav').classList.remove('open'); document.querySelector('.menu-toggle').setAttribute('aria-expanded', 'false'); }));
document.querySelector('.menu-toggle').addEventListener('click', ({ currentTarget }) => { const open = document.querySelector('#journey-nav').classList.toggle('open'); currentTarget.setAttribute('aria-expanded', String(open)); });
document.querySelector('#quality').addEventListener('click', ({ currentTarget }) => { highQuality = !highQuality; currentTarget.textContent = highQuality ? 'HQ' : 'LQ'; renderer?.setPixelRatio(highQuality ? Math.min(devicePixelRatio, 1.75) : 1); });
if (renderer) { renderer.setSize(innerWidth, innerHeight, false); renderer.setPixelRatio(highQuality ? Math.min(devicePixelRatio, 1.75) : 1); renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .92; }
let boot = 0; const bootTimer = setInterval(() => { boot = Math.min(100, boot + 8 + Math.random() * 13); loadBar.style.width = `${boot}%`; loadCount.textContent = `${Math.floor(boot)}%`; if (boot >= 100) { clearInterval(bootTimer); setTimeout(() => loaderEl.classList.add('done'), 280); } }, 90);
const clock = new THREE.Clock();
function render() { requestAnimationFrame(render); if (!renderer) return; const dt = Math.min(clock.getDelta(), .05); smoothProgress += (targetProgress - smoothProgress) * (reduceMotion ? 1 : 1 - Math.pow(.0008, dt)); const frame = interpolateFrame(smoothProgress), parallax = 1 - THREE.MathUtils.smootherstep(smoothProgress, .12, .32); frame.pos.x += pointerX * 1.25 * parallax; frame.pos.y -= pointerY * .65 * parallax; camera.position.copy(frame.pos); camera.lookAt(frame.target); scene.fog.color.copy(frame.color); particles.rotation.y += dt * .008; water.material.color.setHSL(.49, .34, .12 + Math.sin(clock.elapsedTime * .35) * .008); residence.position.y = 2.4 + Math.sin(clock.elapsedTime * .2) * .015; updateCopy(smoothProgress); renderer.render(scene, camera); }
onScroll(); render();
