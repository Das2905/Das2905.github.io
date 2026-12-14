/* Interactive CAD viewer: GLB from the original STEP (cad2glb.py), orbit/zoom/pan, explode, section, part list.
   Markup: <div class="viewer" data-model="…glb" data-up="z" data-size="1.1 MB" data-poster="…jpg"> (built by build_site.py). */
import * as THREE from "three";
import { GLTFLoader } from "../vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "../vendor/three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "../vendor/three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "../vendor/three/examples/jsm/utils/BufferGeometryUtils.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

function init(el) {
  const stage = el.querySelector(".stage");
  const startBtn = el.querySelector(".start button");
  startBtn.addEventListener("click", () => { el.querySelector(".start").remove(); load(el, stage); }, { once: true });
}

function load(el, stage) {
  el.classList.add("loading");
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(W(), H());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.9;
  renderer.localClippingEnabled = true;
  stage.appendChild(renderer.domElement);
  renderer.domElement.setAttribute("aria-label", "3D CAD model: drag to rotate, scroll or pinch to zoom, right-drag to pan");
  renderer.domElement.setAttribute("role", "img");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(1, 2, 1.4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb27a, 0.7); rim.position.set(-1.5, 0.6, -1); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe6ff, 0x202226, 0.6));

  const camera = new THREE.PerspectiveCamera(32, W() / H(), 0.1, 1e6);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 0.8;

  const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 1e9);
  const groups = new Map();   // key -> {name, meshes:[], dir:Vector3, base:Map(mesh->Vector3)}
  let size = 1, center = new THREE.Vector3(), root;

  new GLTFLoader().load(el.dataset.model, gltf => {
    root = gltf.scene;
    if (el.dataset.up === "z") root.rotation.x = -Math.PI / 2;
    if (el.dataset.up === "-y") root.rotation.x = Math.PI;
    const holder = new THREE.Group(); holder.add(root); scene.add(holder);
    root.updateMatrixWorld(true);
    root.traverse(o => {
      if (!o.isMesh) return;
      o.geometry = toCreasedNormals(o.geometry, THREE.MathUtils.degToRad(32));
      const m = o.material.clone();
      m.side = THREE.DoubleSide; m.envMapIntensity = 0.55; m.clippingPlanes = [clip]; m.metalness = Math.min(m.metalness, 0.3); m.roughness = Math.max(m.roughness, 0.42);
      o.material = m;
      const nm = (o.name || o.parent.name || "part").split("|")[0];
      const k = nm.slice(0, 3), label = (nm.slice(4) || nm).replace(/_/g, " ");
      if (!groups.has(k)) groups.set(k, { name: label, meshes: [] });
      groups.get(k).meshes.push(o);
    });
    const box = new THREE.Box3().setFromObject(root);
    size = box.getSize(new THREE.Vector3()).length(); box.getCenter(center);
    holder.position.sub(center); // centre the model at the origin
    holder.updateMatrixWorld(true);
    const parent = new THREE.Vector3();
    for (const g of groups.values()) {
      const gb = new THREE.Box3(); g.meshes.forEach(m => gb.expandByObject(m));
      const c = gb.getCenter(new THREE.Vector3());
      const d = c.clone(); const len = d.length();
      g.dir = len > 1e-4 * size ? d.normalize().multiplyScalar(0.35 + 0.65 * Math.min(1, len / (0.25 * size))) : new THREE.Vector3(0, 1, 0);
      g.base = new Map(g.meshes.map(m => [m, m.position.clone()]));
      // world direction -> each mesh parent's local frame
      g.local = new Map(g.meshes.map(m => {
        const inv = new THREE.Matrix4().copy(m.parent.matrixWorld).invert();
        const o = new THREE.Vector3().setFromMatrixPosition(m.parent.matrixWorld);
        parent.copy(g.dir).add(o).applyMatrix4(inv);
        return [m, parent.clone()];
      }));
    }
    const dist = size * 1.45;
    camera.position.set(dist * 0.75, dist * 0.45, dist * 0.85);
    camera.near = size / 200; camera.far = size * 40; camera.updateProjectionMatrix();
    controls.target.set(0, 0, 0); controls.minDistance = size * 0.15; controls.maxDistance = size * 6; controls.update();
    clip.constant = 1e9;
    buildUI();
    el.classList.remove("loading");
  }, undefined, () => { el.querySelector(".load").textContent = "The model could not be loaded."; });

  function explode(f) {
    for (const g of groups.values()) for (const m of g.meshes) {
      m.position.copy(g.base.get(m)).addScaledVector(g.local.get(m), f * size * 0.45);
    }
  }
  function highlight(k) {
    for (const [gk, g] of groups) for (const m of g.meshes) {
      const on = !k || gk === k;
      m.material.transparent = !on; m.material.opacity = on ? 1 : 0.12; m.material.depthWrite = on;
    }
  }
  function buildUI() {
    const bar = el.querySelector(".bar");
    const ex = bar.querySelector("[name=explode]"), sec = bar.querySelector("[name=section]");
    ex.disabled = sec.disabled = false;
    ex.addEventListener("input", () => explode(ex.value / 100));
    sec.addEventListener("input", () => { const v = sec.value / 100; clip.constant = v >= 0.999 ? 1e9 : (v - 0.5) * size * 0.75; });
    const rot = bar.querySelector("[data-act=rotate]");
    rot.setAttribute("aria-pressed", controls.autoRotate);
    rot.addEventListener("click", () => { controls.autoRotate = !controls.autoRotate; rot.setAttribute("aria-pressed", controls.autoRotate); });
    bar.querySelector("[data-act=reset]").addEventListener("click", () => {
      ex.value = 0; sec.value = 100; explode(0); clip.constant = 1e9; highlight(null);
      const d = size * 1.45; camera.position.set(d * 0.75, d * 0.45, d * 0.85); controls.target.set(0, 0, 0);
    });
    const pl = el.querySelector(".parts");
    const pb = bar.querySelector("[data-act=parts]");
    pb.addEventListener("click", () => { const on = el.classList.toggle("show-parts"); pb.setAttribute("aria-pressed", on); });
    const seen = new Map();
    for (const [k, g] of groups) seen.set(g.name, (seen.get(g.name) || []).concat(k));
    for (const [name, keys] of seen) {
      const b = document.createElement("button"); b.type = "button";
      b.textContent = keys.length > 1 ? `${name} ×${keys.length}` : name;
      const set = on => { for (const [gk, g] of groups) for (const m of g.meshes) { const hit = !on || keys.includes(gk); m.material.transparent = !hit; m.material.opacity = hit ? 1 : 0.12; m.material.depthWrite = hit; } };
      b.addEventListener("mouseenter", () => set(true)); b.addEventListener("mouseleave", () => { if (!b.classList.contains("on")) set(false); });
      b.addEventListener("focus", () => set(true)); b.addEventListener("blur", () => { if (!b.classList.contains("on")) set(false); });
      b.addEventListener("click", () => { const on = !b.classList.contains("on"); pl.querySelectorAll("button").forEach(x => x.classList.remove("on")); b.classList.toggle("on", on); set(on); });
      pl.appendChild(b);
    }
    const fs = bar.querySelector("[data-act=fs]");
    fs.addEventListener("click", () => { document.fullscreenElement ? document.exitFullscreen() : (el.requestFullscreen || el.webkitRequestFullscreen).call(el); });
  }

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(el);
  new ResizeObserver(() => { renderer.setSize(W(), H()); camera.aspect = W() / H(); camera.updateProjectionMatrix(); }).observe(stage);
  renderer.setAnimationLoop(() => { if (!visible) return; controls.update(); renderer.render(scene, camera); });
}

document.querySelectorAll(".viewer[data-model]").forEach(init);
