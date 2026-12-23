import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildBike, createMaterials, PAINTS } from './model.js';
import { PARTS, SECTIONS, DISASSEMBLY_ORDER, XRAY_HOUSINGS, diagramUrl, diagramTitle } from './parts.js';

// ------------------------------------------------------------ scena
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15181c);
scene.fog = new THREE.Fog(0x15181c, 7, 16);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(38, 1, 0.02, 60);
const HOME = { pos: new THREE.Vector3(2.3, 1.35, 2.6), target: new THREE.Vector3(-0.05, 0.6, 0) };
camera.position.copy(HOME.pos);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.2;
controls.maxDistance = 9;
controls.maxPolarAngle = Math.PI * 0.53;
controls.autoRotateSpeed = 0.8;

scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x20242a, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(2.5, 5, 3);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 15 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.02;
scene.add(sun);
const rim = new THREE.DirectionalLight(0x9fc4ff, 0.8);
rim.position.set(-3, 2.5, -2.5);
scene.add(rim);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(8, 96),
  new THREE.MeshStandardMaterial({ color: 0x1f2328, roughness: 0.92, metalness: 0 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
const grid = new THREE.GridHelper(16, 64, 0x2f353c, 0x262b31);
grid.position.y = 0.001;
scene.add(grid);

// ------------------------------------------------------------ moto e stato dei pezzi
const mats = createMaterials();
const { root, parts, animate: animateEngine } = buildBike(mats);
scene.add(root);

const META = new Map(PARTS.map((p) => [p.id, p]));
const HIGHLIGHT = new THREE.Color(0x3d8bff);
const leaves = new Map(); // pezzi con forma
const assemblies = new Map(); // gruppi scomponibili
const pickables = [];

for (const p of PARTS) {
  if (p.assembly) assemblies.set(p.id, { id: p.id, meta: p, children: [], open: false, openT: 0 });
}
for (const p of PARTS) {
  if (p.parent) assemblies.get(p.parent).children.push(p.id);
}

for (const [id, group] of parts) {
  const meta = META.get(id);
  if (!meta || meta.assembly) { console.warn('Pezzo senza dati:', id); continue; }
  const meshes = [];
  group.traverse((o) => {
    if (!o.isMesh) return;
    const base = o.material;
    const m = base.clone();
    m.userData.role = base === mats.paint ? 'paint' : '';
    m.userData.baseOpacity = base.transparent ? base.opacity : 1;
    m.userData.baseTransparent = base.transparent;
    m.userData.emissive = m.emissive ? m.emissive.clone() : null;
    m.userData.emissiveIntensity = m.emissiveIntensity ?? 0;
    o.material = m;
    o.userData.partId = id;
    meshes.push(o);
    pickables.push(o);
  });
  const parent = meta.parent ? assemblies.get(meta.parent) : null;
  const dir = new THREE.Vector3(...(parent ? parent.meta.dir : meta.dir));
  const sub = new THREE.Vector3(...(meta.sub || [0, 0, 0]));
  const away = sub.lengthSq() > 1e-6 ? sub : dir;
  const removeDir = away.lengthSq() > 1e-6
    ? away.clone().normalize().multiplyScalar(1.5).add(new THREE.Vector3(0, 0.35, 0))
    : new THREE.Vector3(0, 1.8, 0);
  leaves.set(id, {
    id, group, meta, parent, dir, sub, removeDir, meshes,
    removed: false, removeT: 0, ghost: false, xray: false, hover: false, selected: false,
  });
}
for (const p of PARTS) {
  if (!p.assembly && !leaves.has(p.id)) console.warn('Pezzo senza forma:', p.id);
}

const leafIds = (id) => (assemblies.has(id) ? assemblies.get(id).children : [id]);
const isAssembly = (id) => assemblies.has(id);
const nameOf = (id) => META.get(id).name;

// ------------------------------------------------------------ interfaccia
const $ = (s) => document.querySelector(s);
const explodeInput = $('#explode');
const explodeOut = $('#explodeVal');
let explodeTarget = 0;
let explodeCur = 0;
let selectedId = null;
let hoverId = null;
let isolateId = null;
let sequenceTimer = null;
let engineRunning = false;
let crankAngle = 30;
let xrayAll = false;

function setExplode(v) {
  explodeTarget = v;
  explodeInput.value = Math.round(v * 100);
  explodeOut.textContent = `${Math.round(v * 100)}%`;
  $('#btnExplode').textContent = v > 0.5 ? 'Richiudi' : 'Esplodi';
}
explodeInput.addEventListener('input', () => setExplode(explodeInput.value / 100));
$('#btnExplode').addEventListener('click', () => setExplode(explodeTarget > 0.5 ? 0 : 1));
$('#btnAssemble').addEventListener('click', assembleAll);
$('#btnReset').addEventListener('click', () => flyTo(HOME.target.clone(), HOME.pos.clone()));
$('#btnOpenAll').addEventListener('click', () => {
  const anyClosed = [...assemblies.values()].some((a) => !a.open);
  for (const a of assemblies.values()) a.open = anyClosed;
  refreshAll();
});
$('#autoRotate').addEventListener('change', (e) => { controls.autoRotate = e.target.checked; });
$('#engineRun').addEventListener('change', (e) => { engineRunning = e.target.checked; });
$('#xrayAll').addEventListener('change', (e) => { xrayAll = e.target.checked; refreshAll(); });
$('#btnSequence').addEventListener('click', () => (sequenceTimer ? stopSequence() : startSequence()));

function assembleAll() {
  stopSequence();
  for (const st of leaves.values()) { st.removed = false; st.xray = false; }
  for (const a of assemblies.values()) a.open = false;
  setIsolate(null);
  setExplode(0);
  refreshAll();
}

// smontaggio guidato: i gruppi vengono prima scomposti, poi smontati pezzo per pezzo
function buildSequence() {
  const steps = [];
  for (const id of DISASSEMBLY_ORDER) {
    if (!META.has(id) || id === 'telaio') continue;
    if (isAssembly(id)) {
      steps.push({ open: id });
      for (const c of assemblies.get(id).children) steps.push({ remove: c });
    } else steps.push({ remove: id });
  }
  return steps;
}
function startSequence() {
  setIsolate(null);
  $('#btnSequence').textContent = 'Ferma';
  const steps = buildSequence();
  sequenceTimer = setInterval(() => {
    let step;
    while ((step = steps.shift())) {
      if (step.open && !assemblies.get(step.open).open && assemblies.get(step.open).children.some((c) => !leaves.get(c).removed)) break;
      if (step.remove && !leaves.get(step.remove).removed) break;
    }
    if (!step) { stopSequence(); return; }
    if (step.open) { assemblies.get(step.open).open = true; select(step.open); } else { setRemoved(step.remove, true); select(step.remove); }
  }, 600);
}
function stopSequence() {
  clearInterval(sequenceTimer);
  sequenceTimer = null;
  $('#btnSequence').textContent = 'Smontaggio guidato';
}

// colori
const paintBox = $('#paints');
PAINTS.forEach((p, i) => {
  const b = document.createElement('button');
  b.className = 'swatch' + (i === 0 ? ' active' : '');
  b.title = p.name;
  b.style.background = '#' + p.color.toString(16).padStart(6, '0');
  b.addEventListener('click', () => {
    paintBox.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    b.classList.add('active');
    $('#paintName').textContent = p.name;
    for (const st of leaves.values()) {
      for (const m of st.meshes) {
        const mat = m.material;
        if (mat.userData.role !== 'paint') continue;
        mat.color.setHex(p.color);
        mat.metalness = p.metalness;
        mat.roughness = p.roughness;
        mat.clearcoat = p.clearcoat;
      }
    }
  });
  paintBox.appendChild(b);
});
$('#paintName').textContent = PAINTS[0].name;

// ------------------------------------------------------------ elenco ad albero
const list = $('#partList');
const rows = new Map(); // id -> {row, cb, sectionEl, sub (contenitore figli)}

function makeRow(p, depth) {
  const row = document.createElement('div');
  row.className = 'part-row' + (depth ? ' child' : '');
  const caret = document.createElement('button');
  caret.className = 'caret';
  if (isAssembly(p.id)) {
    caret.textContent = '▸';
    caret.title = 'Mostra i pezzi del gruppo';
  } else caret.disabled = true;
  const cb = document.createElement('input');
  cb.type = 'checkbox';
  cb.checked = true;
  cb.title = 'Montato';
  cb.addEventListener('change', () => setRemoved(p.id, !cb.checked));
  const name = document.createElement('button');
  name.className = 'part-name';
  name.textContent = p.name;
  if (isAssembly(p.id)) {
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = `${assemblies.get(p.id).children.length}`;
    name.appendChild(tag);
  }
  name.addEventListener('click', () => select(p.id, true));
  name.addEventListener('mouseenter', () => setHover(p.id));
  name.addEventListener('mouseleave', () => setHover(null));
  row.append(caret, cb, name);
  row.dataset.search = (p.name + ' ' + diagramTitle(p.diagram)).toLowerCase();
  return { row, cb, caret };
}

for (const sec of SECTIONS) {
  const items = PARTS.filter((p) => p.section === sec.id && !p.parent);
  if (!items.length) continue;
  const det = document.createElement('details');
  det.open = sec.id === 'motore';
  det.className = 'section';
  const sum = document.createElement('summary');
  const secCheck = document.createElement('input');
  secCheck.type = 'checkbox';
  secCheck.checked = true;
  secCheck.title = 'Monta / smonta tutta la sezione';
  secCheck.addEventListener('click', (e) => e.stopPropagation());
  secCheck.addEventListener('change', () => items.forEach((p) => setRemoved(p.id, !secCheck.checked)));
  const secName = document.createElement('span');
  secName.textContent = sec.name;
  const secCount = document.createElement('span');
  secCount.className = 'count';
  sum.append(secCheck, secName, secCount);
  det.appendChild(sum);
  det._check = secCheck;
  det._count = secCount;
  det._leaves = items.flatMap((p) => leafIds(p.id));
  det._items = items;
  for (const p of items) {
    const r = makeRow(p, 0);
    det.appendChild(r.row);
    rows.set(p.id, { ...r, det });
    if (isAssembly(p.id)) {
      const box = document.createElement('div');
      box.className = 'children hidden';
      for (const cid of assemblies.get(p.id).children) {
        const c = makeRow(META.get(cid), 1);
        box.appendChild(c.row);
        rows.set(cid, { ...c, det, box });
      }
      det.appendChild(box);
      rows.get(p.id).box = box;
      r.caret.addEventListener('click', () => {
        box.classList.toggle('hidden');
        r.caret.classList.toggle('open', !box.classList.contains('hidden'));
      });
    }
  }
  list.appendChild(det);
}

$('#search').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  for (const det of list.querySelectorAll('details')) {
    let any = false;
    det.querySelectorAll('.part-row').forEach((r) => {
      const show = !q || r.dataset.search.includes(q);
      r.style.display = show ? '' : 'none';
      any ||= show;
    });
    det.querySelectorAll('.children').forEach((b) => {
      if (q && [...b.children].some((r) => r.style.display !== 'none')) b.classList.remove('hidden');
    });
    det.style.display = any ? '' : 'none';
    if (q && any) det.open = true;
  }
});

function expandTo(id) {
  const r = rows.get(id);
  if (!r) return;
  r.det.open = true;
  if (r.box && META.get(id).parent) {
    r.box.classList.remove('hidden');
    rows.get(META.get(id).parent).caret.classList.add('open');
  }
  r.row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

function refreshAll() {
  let mounted = 0;
  for (const [id, r] of rows) {
    const ids = leafIds(id);
    const on = ids.filter((l) => !leaves.get(l).removed).length;
    r.cb.checked = on === ids.length;
    r.cb.indeterminate = on > 0 && on < ids.length;
    r.row.classList.toggle('removed', on === 0);
    r.row.classList.toggle('selected', id === selectedId);
    if (isAssembly(id)) r.row.classList.toggle('opened', assemblies.get(id).open);
  }
  for (const st of leaves.values()) if (!st.removed) mounted++;
  for (const det of list.querySelectorAll('details')) {
    const on = det._leaves.filter((l) => !leaves.get(l).removed).length;
    det._check.checked = on === det._leaves.length;
    det._check.indeterminate = on > 0 && on < det._leaves.length;
    det._count.textContent = `${on}/${det._leaves.length}`;
  }
  $('#count').textContent = `${mounted}/${leaves.size} montati`;
  updateInfo();
}

// ------------------------------------------------------------ pannello informazioni
const info = $('#info');
function updateInfo() {
  if (!selectedId) { info.classList.add('hidden'); return; }
  const m = META.get(selectedId);
  const ids = leafIds(selectedId);
  const asmId = isAssembly(selectedId) ? selectedId : m.parent;
  info.classList.remove('hidden');
  $('#infoSection').textContent = SECTIONS.find((s) => s.id === m.section).name;
  $('#infoName').textContent = m.name;
  $('#infoDesc').textContent = m.desc || '';
  $('#infoGroup').textContent = `${diagramTitle(m.diagram)} (disegno ${m.diagram})`;
  $('#infoLink').href = diagramUrl(m.diagram);

  const parentBox = $('#infoParent');
  parentBox.innerHTML = '';
  if (m.parent) {
    parentBox.append('Fa parte di: ');
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = nameOf(m.parent);
    b.addEventListener('click', () => select(m.parent, true));
    parentBox.appendChild(b);
  }
  const childBox = $('#infoChildren');
  childBox.innerHTML = '';
  if (isAssembly(selectedId)) {
    const label = document.createElement('div');
    label.className = 'muted';
    label.textContent = `Contiene ${ids.length} pezzi:`;
    childBox.appendChild(label);
    for (const cid of ids) {
      const b = document.createElement('button');
      b.className = 'chip' + (leaves.get(cid).removed ? ' off' : '');
      b.textContent = nameOf(cid);
      b.addEventListener('click', () => select(cid, false));
      b.addEventListener('mouseenter', () => setHover(cid));
      b.addEventListener('mouseleave', () => setHover(null));
      childBox.appendChild(b);
    }
  }
  const allRemoved = ids.every((l) => leaves.get(l).removed);
  $('#btnRemove').textContent = allRemoved ? 'Rimonta' : 'Smonta';
  $('#btnIsolate').textContent = isolateId === selectedId ? 'Mostra tutto' : 'Isola';
  $('#btnXray').textContent = ids.every((l) => leaves.get(l).xray) ? 'Opaco' : 'Trasparente';
  const btnOpen = $('#btnOpen');
  btnOpen.style.display = asmId ? '' : 'none';
  if (asmId) btnOpen.textContent = assemblies.get(asmId).open ? 'Ricomponi gruppo' : 'Scomponi gruppo';
}
$('#btnRemove').addEventListener('click', () => {
  if (!selectedId) return;
  const allRemoved = leafIds(selectedId).every((l) => leaves.get(l).removed);
  setRemoved(selectedId, !allRemoved);
});
$('#btnIsolate').addEventListener('click', () => {
  if (!selectedId) return;
  setIsolate(isolateId === selectedId ? null : selectedId);
});
$('#btnXray').addEventListener('click', () => {
  if (!selectedId) return;
  const ids = leafIds(selectedId);
  const v = !ids.every((l) => leaves.get(l).xray);
  ids.forEach((l) => { leaves.get(l).xray = v; });
  refreshAll();
});
$('#btnOpen').addEventListener('click', () => {
  if (!selectedId) return;
  const asmId = isAssembly(selectedId) ? selectedId : META.get(selectedId).parent;
  const a = assemblies.get(asmId);
  a.open = !a.open;
  refreshAll();
  if (a.open && isAssembly(selectedId)) setTimeout(() => focusPart(selectedId), 350);
});
$('#btnFocus').addEventListener('click', () => selectedId && focusPart(selectedId));
$('#btnClose').addEventListener('click', () => select(null));

function setRemoved(id, removed) {
  for (const l of leafIds(id)) leaves.get(l).removed = removed;
  if (removed && isolateId && leafIds(isolateId).every((l) => leaves.get(l).removed)) setIsolate(null);
  refreshAll();
}

function setIsolate(id) {
  isolateId = id;
  const keep = new Set(id ? leafIds(id) : []);
  if (id) keep.forEach((l) => { leaves.get(l).removed = false; });
  for (const st of leaves.values()) st.ghost = !!id && !keep.has(st.id);
  refreshAll();
}

function select(id, focus = false) {
  selectedId = id;
  const sel = new Set(id ? leafIds(id) : []);
  for (const st of leaves.values()) st.selected = sel.has(st.id);
  refreshAll();
  if (id) {
    expandTo(id);
    if (focus) focusPart(id);
  }
  applyHighlights();
}

function setHover(id) {
  if (hoverId === id) return;
  hoverId = id;
  const h = new Set(id ? leafIds(id) : []);
  for (const st of leaves.values()) st.hover = h.has(st.id);
  applyHighlights();
}

function applyHighlights() {
  for (const st of leaves.values()) {
    const k = st.selected ? 0.55 : st.hover ? 0.28 : 0;
    for (const m of st.meshes) {
      const mat = m.material;
      if (!mat.emissive) continue;
      if (k > 0) {
        mat.emissive.copy(HIGHLIGHT);
        mat.emissiveIntensity = k;
      } else {
        mat.emissive.copy(mat.userData.emissive);
        mat.emissiveIntensity = mat.userData.emissiveIntensity;
      }
    }
  }
}

// ------------------------------------------------------------ camera
let fly = null;
function flyTo(target, pos, dur = 0.8) {
  fly = { t: 0, dur, fromT: controls.target.clone(), toT: target, fromP: camera.position.clone(), toP: pos };
}
function focusPart(id) {
  const box = new THREE.Box3();
  for (const l of leafIds(id)) {
    const st = leaves.get(l);
    if (!st.removed) box.expandByObject(st.group);
  }
  if (box.isEmpty()) return;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3()).length();
  const dist = Math.max(0.3, size * 1.5);
  const dirv = camera.position.clone().sub(controls.target).normalize();
  flyTo(center, center.clone().addScaledVector(dirv, dist));
}

// ------------------------------------------------------------ mouse e tastiera
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const tooltip = $('#tooltip');
let downAt = null;

function effectiveXray(st) {
  return st.xray || (xrayAll && (XRAY_HOUSINGS.includes(st.id) || st.meta.section === 'carrozzeria' || st.id === 'telaio'));
}

function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const candidates = pickables.filter((m) => {
    const st = leaves.get(m.userData.partId);
    return !st.removed && !st.ghost && st.removeT < 0.5 && !effectiveXray(st);
  });
  const hit = raycaster.intersectObjects(candidates, false)[0];
  return hit ? hit.object.userData.partId : null;
}

canvas.addEventListener('pointermove', (ev) => {
  if (ev.buttons) { tooltip.style.display = 'none'; return; }
  const id = pick(ev);
  setHover(id);
  canvas.style.cursor = id ? 'pointer' : 'grab';
  if (id) {
    const m = META.get(id);
    tooltip.textContent = m.parent ? `${nameOf(m.parent)} › ${m.name}` : m.name;
    tooltip.style.display = 'block';
    tooltip.style.left = ev.clientX + 14 + 'px';
    tooltip.style.top = ev.clientY + 14 + 'px';
  } else tooltip.style.display = 'none';
});
canvas.addEventListener('pointerleave', () => { setHover(null); tooltip.style.display = 'none'; });
canvas.addEventListener('pointerdown', (ev) => { downAt = [ev.clientX, ev.clientY]; });
canvas.addEventListener('pointerup', (ev) => {
  if (!downAt || ev.button !== 0) return;
  const moved = Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]);
  downAt = null;
  if (moved > 5) return;
  select(pick(ev));
});
canvas.addEventListener('dblclick', (ev) => {
  const id = pick(ev);
  if (id) { setRemoved(id, true); select(id); }
});

window.addEventListener('keydown', (ev) => {
  if (ev.target.tagName === 'INPUT') return;
  const k = ev.key.toLowerCase();
  if (ev.key === 'Escape') { if (isolateId) setIsolate(null); else select(null); }
  if ((ev.key === 'Delete' || k === 'h') && selectedId) $('#btnRemove').click();
  if (k === 'e') setExplode(explodeTarget > 0.5 ? 0 : 1);
  if (k === 's' && selectedId) $('#btnOpen').click();
  if (k === 'x') { $('#xrayAll').click(); }
  if (k === 'r') assembleAll();
});

// ------------------------------------------------------------ animazione
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const tmp = new THREE.Vector3();

function step(v, goal, speed) {
  return goal > v ? Math.min(goal, v + speed) : Math.max(goal, v - speed);
}

function applyPart(st, dt) {
  st.removeT = step(st.removeT, st.removed ? 1 : 0, dt * 1.9);
  const r = ease(st.removeT);
  tmp.copy(st.dir).multiplyScalar(explodeCur);
  tmp.y += 0.45 * explodeCur;
  if (st.parent) tmp.addScaledVector(st.sub, ease(st.parent.openT));
  tmp.addScaledVector(st.removeDir, r);
  st.group.position.copy(tmp);
  st.group.visible = st.removeT < 0.999;
  const xr = effectiveXray(st);
  const fade = (1 - r) * (st.ghost ? 0.1 : 1) * (xr ? (st.meta.section === 'carrozzeria' ? 0.06 : 0.16) : 1);
  for (const m of st.meshes) {
    const mat = m.material;
    const op = mat.userData.baseOpacity * fade;
    const transp = mat.userData.baseTransparent || fade < 0.999;
    if (mat.transparent !== transp) { mat.transparent = transp; mat.needsUpdate = true; }
    mat.opacity = op;
    mat.depthWrite = !transp || op > 0.6;
    m.castShadow = fade > 0.5;
  }
}

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (canvas.width !== Math.floor(w * renderer.getPixelRatio()) || canvas.height !== Math.floor(h * renderer.getPixelRatio())) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const shift = w > 900 ? 150 : 0;
    if (shift) camera.setViewOffset(w, h, -shift, 0, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
}

const rpmOut = $('#rpm');
const clock = new THREE.Clock();
function loop() {
  const dt = Math.min(clock.getDelta(), 0.05);
  resize();
  explodeCur += (explodeTarget - explodeCur) * Math.min(1, dt * 4);
  if (Math.abs(explodeTarget - explodeCur) < 1e-4) explodeCur = explodeTarget;
  for (const a of assemblies.values()) a.openT = step(a.openT, a.open ? 1 : 0, dt * 1.6);
  for (const st of leaves.values()) applyPart(st, dt);
  if (engineRunning) {
    const rps = Number($('#engineSpeed').value) / 60;
    crankAngle = (crankAngle + dt * rps * 360) % 1440;
    animateEngine(crankAngle);
  }
  rpmOut.textContent = `${$('#engineSpeed').value} giri/min`;
  if (fly) {
    fly.t += dt / fly.dur;
    const k = ease(Math.min(1, fly.t));
    controls.target.lerpVectors(fly.fromT, fly.toT, k);
    camera.position.lerpVectors(fly.fromP, fly.toP, k);
    if (fly.t >= 1) fly = null;
  }
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

setExplode(0);
refreshAll();
loop();
window.__started = true;
document.getElementById('loading').remove();

// Accesso da console per prove.
window.bike = { scene, camera, controls, leaves, assemblies, select, setRemoved, setExplode, setIsolate, flyTo, animateEngine };
