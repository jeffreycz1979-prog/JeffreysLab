// ═══════════════════════════════════════════════════════
//  英文島 3D 地圖・六角群島版（各島共用：/JeffreysLab/island3d-hex.js）
//  靈感：卡坦島式六角地塊。中間是廣場島，每個單元一座六角小島＋一棟房子，木橋相連；
//  外圈是風景小島；天空依手機時間變化（清晨→白天→黃昏→夜晚）
//  與 index.html 的溝通方式跟 island3d.js 一樣（host）；host.hexTheme 選主題：
//    'meadow'（預設：森林、雪山、麥田、牧場）、'tropical'（火山椰林島：椰林、火山、草屋村、珊瑚海灘）、
//    'autumn'（秋楓城堡島：楓林、城堡、巫師塔、南瓜田、魔法水晶）、
//    'aurora'（Level 7 冰雪極光島：雪松、冰山、冰城堡、冰屋、雪人、結冰的湖、夜晚的極光；2026/12/24）
//    'future'（IA Core 未來科技島：霓虹樹、玻璃塔、玻璃圓頂、太陽能板、風力發電機；2026/11/23）
//  host.chests() 有回傳就顯示每週神秘寶箱（放在風景小島的沙灘上）
//  host.ship() 有回傳（{label}）就在島旁上空停一艘國中星艦；點了交給 host.shipTap（2026/11/26）
// ═══════════════════════════════════════════════════════
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const R = 5, GAP = 0.2, HX = Math.sqrt(3) * R;            // 六角形外接圓半徑、間隙、橫向間距
const GROUND = 1.0, TILE_H = 1.9;
const SPREAD = 1.42;   // 島與島之間拉開的比例（1＝地塊貼在一起；越大海峽越寬）
const hexXZ = (q, r) => [HX * (q + r / 2) * SPREAD, 1.5 * R * r * SPREAD];  // 軸座標 → 3D（尖頂朝前後）
// 單元地塊順序：內圈 6 格從左前方順時針，第 7～9 單元接在外圈正前方
const UNIT_CELLS = [[-1, 1], [-1, 0], [0, -1], [1, -1], [1, 0], [0, 1], [0, 2], [-1, 2], [-2, 2]];
// 外圈 12 格的風景（被單元用掉的就不放）
const DECOR_CELLS = [
  [[0, 2], 'wheat'], [[-1, 2], 'harbor'], [[-2, 2], 'meadow'], [[-2, 1], 'forest'], [[-2, 0], 'lake'], [[-1, -1], 'forest'],
  [[0, -2], 'mountain'], [[1, -2], 'peak'], [[2, -2], 'forest'], [[2, -1], 'wheat'], [[2, 0], 'lighthouse'], [[1, 1], 'meadow'],
];
const C = {
  ink: 0x1a3a1a, lime: 0xCCFF00, limeD: 0x9FCC00, mint: 0x4ECDC4, mintD: 0x2A8E86, sand: 0xF1E3BE, grass: 0x9BD06E, grassD: 0x86BF5C,
  white: 0xffffff, cream: 0xF4EEDF, locked: 0xC9C5BC, lockedD: 0xB0ABA0, road: 0xE6D7B5, water: 0x5FC8DA, waterL: 0x8FDDEA,
  trunk: 0x8B5A2B, leaf: 0x5FB35A, leafL: 0x86CF6E, pine: 0x3E9150, rock: 0xB7B2A6, mount: 0x8FB58C, coral: 0xFF6B57, faded: 0xDDE6B0,
  earth: 0xC9A877, earthD: 0xA9875A, stone: 0xE4DCCB, wheat: 0xF2CF5B, wheatD: 0xE0B53E, wood: 0xB07A45,
};
// 天空：依時間插值（小時, 天頂, 地平線, 太陽色, 太陽強度, 環境光, 海, 星星, 窗戶燈）
const SKY_KEYS = [
  [0, 0x0B1636, 0x2A3766, 0x9DB4FF, 0.5, 0.75, 0x2C5A7A, 1, 1],
  [5, 0x0B1636, 0x2A3766, 0x9DB4FF, 0.5, 0.75, 0x2C5A7A, 1, 1],
  [6.5, 0x7FA8D8, 0xFFC9A0, 0xFFD2A0, 1.5, 0.95, 0x5FB8D0, 0, 0.3],
  [9, 0x5FC1F0, 0xD8F3F0, 0xFFF2D6, 2.1, 1.25, 0x5FC8DA, 0, 0],
  [15.5, 0x5FC1F0, 0xD8F3F0, 0xFFF2D6, 2.1, 1.25, 0x5FC8DA, 0, 0],
  [17.5, 0x4F6BB5, 0xFF9F6B, 0xFFA060, 1.5, 1.0, 0x4F94C8, 0.15, 0.85],
  [19, 0x0B1636, 0x2A3766, 0x9DB4FF, 0.5, 0.75, 0x2C5A7A, 1, 1],
  [24, 0x0B1636, 0x2A3766, 0x9DB4FF, 0.5, 0.75, 0x2C5A7A, 1, 1],
];
const SKY_NAMES = [['現在', 'Now', null], ['清晨', 'Dawn', 6.5], ['白天', 'Day', 12], ['黃昏', 'Dusk', 17.4], ['夜晚', 'Night', 21]];
const ease = (k) => (k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const walkEase = (k, r = 0.15) => { const v = 1 / (1 - r); return k < r ? 0.5 * v * k * k / r : k < 1 - r ? v * (k - r / 2) : 1 - 0.5 * v * (1 - k) * (1 - k) / r; };
const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // 固定亂數（每次排一樣）

export async function createIsland3D(el, host) {
  const TROPIC = host.hexTheme === 'tropical', AUTUMN = host.hexTheme === 'autumn', FUTURE = host.hexTheme === 'future', AURORA = host.hexTheme === 'aurora';
  if (AURORA) Object.assign(C, { sand: 0xDCEEFA, grass: 0xF4FAFF, grassD: 0xE6F2FB, water: 0x4F86C6, waterL: 0xA9CDEE, road: 0xBFD6EA, mount: 0xA9CDEE, pine: 0x3E8C86, earth: 0x9FBAD6, earthD: 0x86A3C4, rock: 0xC4D6E8, leaf: 0x3E8C86, leafL: 0x5FB0A8, stone: 0xDDE8F3, trunk: 0x7A5A44 });
  if (FUTURE) Object.assign(C, { sand: 0xDDE6F2, grass: 0xB9ECE4, grassD: 0x9EDFD4, water: 0x3D7FD6, waterL: 0x8FC1F2, road: 0xCFD9E6, mount: 0x9AA8C4, earth: 0x6E7C96, earthD: 0x56627A, rock: 0xA9B4C6, wood: 0x8C98AE, trunk: 0xB8C2D2 });
  const NEON = [0x4ECDC4, 0xCCFF00, 0x7FB2FF];
  if (AUTUMN) Object.assign(C, { sand: 0xF3E2C4, grass: 0xE6C77E, grassD: 0xD8B46A, water: 0x5E9FD6, waterL: 0x9CC6EC, road: 0xE8D6AE, mount: 0xA99ABF, pine: 0x2F6E4F, earth: 0xB98E62 });
  const MAPLE = [0xE8833A, 0xD9532B, 0xF2B24A];
  if (TROPIC) Object.assign(C, { sand: 0xFFEFC8, grass: 0x9FD27C, grassD: 0x8CC86A, water: 0x3FBFCB, waterL: 0x8EE3E6, road: 0xEAD6A8, leaf: 0x4FAE5C, leafL: 0x7ACB6A, earth: 0xC79A6A });
  // 同一組外圈位置，換成各主題的風景
  const TYPE_MAP = TROPIC ? { forest: 'palms', mountain: 'volcano', peak: 'volcanoBig', meadow: 'huts', wheat: 'reef' }
    : AUTUMN ? { forest: 'maples', mountain: 'tower', peak: 'castle', meadow: 'pumpkins', wheat: 'crystals' }
    : FUTURE ? { forest: 'neonTrees', mountain: 'spire', peak: 'dome', meadow: 'solar', wheat: 'wind' }
    : AURORA ? { forest: 'snowPines', mountain: 'icePeak', peak: 'iceCastle', meadow: 'igloos', wheat: 'snowmen', lake: 'iceLake' } : {};
  // ── 繪圖器 ──
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  if (!renderer.getContext()) throw new Error('WebGL 無法使用');
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  el.appendChild(renderer.domElement);
  renderer.domElement.style.touchAction = 'none';

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xD8F3F0, 90, 170);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 400);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8fbf8f, 1.25); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2d6, 2.1);
  sun.position.set(-30, 45, 20);
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 });
  sun.shadow.bias = -0.0015;
  scene.add(sun);

  let quality = host.quality();
  const prMax = () => Math.min(devicePixelRatio, quality === 'high' ? 2 : 1.25);
  let pr = prMax();
  function applyQuality() {
    const hi = quality === 'high';
    pr = Math.min(pr, prMax()); renderer.setPixelRatio(pr);
    renderer.shadowMap.enabled = hi; sun.castShadow = hi;
    scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.needsUpdate = true)); });
  }
  function setPR(v) { if (Math.abs(v - pr) < 0.01) return; pr = v; renderer.setPixelRatio(pr); }

  const mats = {};
  const M = (color, opts = {}) => { const k = color + JSON.stringify(opts); return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color, flatShading: true, ...opts })); };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };
  const flat = (geo) => { geo.rotateX(-Math.PI / 2); return geo; };
  // 晚上會亮的東西（窗戶、路燈、燈塔）共用材質，依時間調亮度
  const winMat = new THREE.MeshLambertMaterial({ color: 0x2E4A3A, emissive: 0xFFD27A, emissiveIntensity: 0 });
  const lampMat = new THREE.MeshLambertMaterial({ color: 0xFFF4D0, emissive: 0xFFC94D, emissiveIntensity: 0 });

  // ── 天空、星星、月亮 ──
  const skyCv = document.createElement('canvas'); skyCv.width = 2; skyCv.height = 256;
  const skyTex = new THREE.CanvasTexture(skyCv); skyTex.colorSpace = THREE.SRGBColorSpace; scene.background = skyTex;
  const starGeo = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 260; i++) { const th = rnd(i) * Math.PI * 2, ph = rnd(i + 99) * 1.2, rr = 180; sp.push(Math.sin(ph) * Math.cos(th) * rr, Math.cos(ph) * rr * 0.6 + 20, Math.sin(ph) * Math.sin(th) * rr); }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  scene.add(new THREE.Points(starGeo, starMat));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(4, 16, 12), new THREE.MeshBasicMaterial({ color: 0xFFF6D8, fog: false, transparent: true, opacity: 0 }));
  moon.position.set(60, 70, -120); scene.add(moon);
  const hexC = (h) => new THREE.Color(h);
  let skyHour = null, skyNow = null;   // null＝跟著手機時間
  const urlHour = parseFloat(new URLSearchParams(location.search).get('hour'));
  if (!isNaN(urlHour)) skyHour = urlHour;
  function hourNow() { if (skyHour != null) return skyHour; const d = new Date(); return d.getHours() + d.getMinutes() / 60; }
  function applySky() {
    const h = hourNow(); let i = 0; while (i < SKY_KEYS.length - 2 && SKY_KEYS[i + 1][0] <= h) i++;
    const a = SKY_KEYS[i], b = SKY_KEYS[i + 1], k = Math.min(1, Math.max(0, (h - a[0]) / ((b[0] - a[0]) || 1)));
    const mix = (j) => hexC(a[j]).lerp(hexC(b[j]), k), num = (j) => a[j] + (b[j] - a[j]) * k;
    const top = mix(1), bot = mix(2);
    const g = skyCv.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, '#' + top.getHexString()); gr.addColorStop(0.62, '#' + bot.getHexString()); gr.addColorStop(1, '#' + bot.getHexString());
    g.fillStyle = gr; g.fillRect(0, 0, 2, 256); skyTex.needsUpdate = true;
    scene.fog.color.copy(bot);
    sun.color.copy(mix(3)); sun.intensity = num(4);
    hemi.intensity = num(5); hemi.color.copy(hexC(0xffffff).lerp(top, 0.25)); hemi.groundColor.copy(hexC(0x8fbf8f).lerp(hexC(0x334455), num(7) * 0.6));
    seaMat.color.copy(mix(6)); seaLMat.color.copy(mix(6).lerp(hexC(0xffffff), 0.28)); shallowMat.color.copy(seaLMat.color);
    starMat.opacity = num(7); moon.material.opacity = num(7);
    auroras.forEach((x) => (x.m.material.opacity = 0.15 + num(7) * 0.75));
    winMat.emissiveIntensity = num(8) * 1.1; lampMat.emissiveIntensity = num(8) * 1.4;
    // 太陽白天從左（東）爬到右（西）；晚上換成月光，從右上方照
    const day = h > 5.5 && h < 18.5, ang = day ? (h - 6) / 12 * Math.PI : 0.7 * Math.PI;
    sun.position.set(-Math.cos(ang) * 40, 18 + Math.sin(ang) * 32, 22);
    skyNow = h;
  }

  // ── 海 ──
  const seaMat = M(C.water, { transparent: true, opacity: 0.94 }), seaLMat = M(C.waterL), shallowMat = M(C.waterL, { transparent: true, opacity: 0.55, depthWrite: false });
  scene.add(mesh(flat(new THREE.CircleGeometry(36, 48)), shallowMat, 0, -0.2, 0, false));   // 淺水圈（在海浪最高點之上，不會被切成鋸齒）
  const seaGeo = flat(new THREE.PlaneGeometry(260, 260, 40, 40));
  const seaBase = seaGeo.attributes.position.array.slice();
  scene.add(mesh(seaGeo, seaMat, 0, -0.6, 0, false));
  const foams = [];   // 每塊地四周一圈白浪，呼吸般忽大忽小

  function ribbon(pts, width, y) {
    const pos = [], idx = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const dx = b.x - a.x, dz = b.y - a.y, L = Math.hypot(dx, dz) || 1, nx = -dz / L * width / 2, nz = dx / L * width / 2;
      pos.push(p.x + nx, y, p.y + nz, p.x - nx, y, p.y - nz);
      if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }

  // ── 六角地塊本體（底座＋草皮）──
  const baseGeo = new THREE.CylinderGeometry(R - GAP, R - GAP + 0.35, TILE_H, 6);
  const capGeo = new THREE.CylinderGeometry(R - GAP - 0.12, R - GAP, 0.4, 6);
  const beachGeo = new THREE.CylinderGeometry(R - GAP + 1.0, R - GAP + 1.5, 0.5, 6);
  function hexTile(parent, top, side = C.earth) {
    const b = mesh(baseGeo, M(side), 0, GROUND - 0.4 - TILE_H / 2, 0, false); parent.add(b);
    const c = mesh(capGeo, M(top), 0, GROUND - 0.2, 0, false); parent.add(c);
    parent.add(mesh(beachGeo, M(C.sand), 0, -0.32, 0, false));   // 每座小島一圈沙灘
    return c;
  }
  function addFoam(x, z) {
    const f = mesh(flat(new THREE.CircleGeometry(R + 1.6, 6)), M(0xffffff, { transparent: true, opacity: 0.55, depthWrite: false }), x, -0.12, z, false);
    f.rotation.y = Math.PI / 2; scene.add(f); foams.push({ f, p: x * 0.3 + z * 0.2 });
  }

  // ── 小東西：樹、石頭、花、羊 ──
  const sway = [], drifters = [], bobbers = [], spinners = [], tileSway = [];
  let swayList = sway;   // 單元地塊上的樹另外記（每次更新進度會重建）
  function tree(g, kind, x, z, s) {
    const t = new THREE.Group(); t.position.set(x, GROUND, z); t.scale.setScalar(s); t.rotation.y = x * 0.37;
    if (TROPIC) kind = 'palm';   // 火山椰林島：所有樹都是椰子樹
    if (AUTUMN && kind === 't') kind = 'm';   // 秋楓城堡島：闊葉樹換楓樹（松樹保留）
    if (AURORA) kind = 's';   // 冰雪極光島：所有樹都是積雪的松樹
    if (FUTURE) kind = 'neon';   // 未來科技島：所有樹都是發光的霓虹樹
    if (kind === 'neon') {   // 霓虹樹：銀色細桿＋發光的多面體樹冠（青、螢光黃、藍輪流）
      const c = NEON[Math.floor(rnd(x * 3 + z) * 3)];
      t.add(mesh(new THREE.CylinderGeometry(0.1, 0.18, 1.8, 6), M(0xC9D3E2), 0, 0.9, 0));
      t.add(mesh(new THREE.OctahedronGeometry(1.0, 0), M(c, { emissive: c, emissiveIntensity: 0.35 }), 0, 2.4, 0));
      const ring = mesh(new THREE.TorusGeometry(0.75, 0.05, 6, 16), M(0xffffff, { emissive: c, emissiveIntensity: 0.5 }), 0, 1.6, 0, false); ring.rotation.x = Math.PI / 2; t.add(ring);
      g.add(t); swayList.push({ g: t, p: x * 0.1 + z }); return;
    }
    if (kind === 'm') {   // 楓樹：橘紅黃三色輪流
      t.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6), M(C.trunk), 0, 0.7, 0));
      t.add(mesh(new THREE.IcosahedronGeometry(1.25, 0), M(MAPLE[Math.floor(rnd(x * 3 + z) * 3)]), 0, 2.2, 0));
      t.add(mesh(new THREE.IcosahedronGeometry(0.7, 0), M(0xF7C25A), -0.5, 2.7, 0.4));
      g.add(t); swayList.push({ g: t, p: x * 0.1 + z }); return;
    }
    if (kind === 'palm') {   // 椰子樹：彎彎的樹幹＋扁平葉子＋椰子
      const tr = mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.6, 6), M(0xA0703C), 0.25, 1.3, 0); tr.rotation.z = -0.18; t.add(tr);
      for (let i = 0; i < 6; i++) { const lf = mesh(new THREE.BoxGeometry(1.6, 0.06, 0.42), M(i % 2 ? C.leaf : C.leafL), 0, 0, 0); lf.position.set(0.5 + Math.cos(i) * 0.7, 2.62, Math.sin(i) * 0.7); lf.rotation.set(0, -i, -0.35); t.add(lf); }
      [[0.4, 0.15], [0.6, -0.1], [0.45, -0.25]].forEach(([a, b]) => t.add(mesh(new THREE.SphereGeometry(0.13, 6, 5), M(0x7A4A26), a, 2.45, b)));
    } else if (kind === 's') {   // 雪松：綠色的樹＋白色積雪
      t.add(mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 6), M(C.trunk), 0, 0.45, 0));
      [[1.25, 1.5, 1.45], [0.98, 1.35, 2.25], [0.68, 1.15, 3.0]].forEach(([r, h, y]) => { t.add(mesh(new THREE.ConeGeometry(r, h, 7), M(C.pine), 0, y, 0)); t.add(mesh(new THREE.ConeGeometry(r * 0.62, h * 0.6, 7), M(C.white), 0, y + h * 0.24, 0, false)); });
    } else if (kind === 'p') {
      t.add(mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.9, 6), M(C.trunk), 0, 0.45, 0));
      t.add(mesh(new THREE.ConeGeometry(1.2, 1.8, 7), M(C.pine), 0, 1.6, 0));
      t.add(mesh(new THREE.ConeGeometry(0.85, 1.5, 7), M(C.pine), 0, 2.5, 0));
    } else {
      t.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6), M(C.trunk), 0, 0.7, 0));
      t.add(mesh(new THREE.IcosahedronGeometry(1.25, 0), M(C.leaf), 0, 2.2, 0));
      t.add(mesh(new THREE.IcosahedronGeometry(0.7, 0), M(C.leafL), -0.5, 2.7, 0.4));
    }
    g.add(t); swayList.push({ g: t, p: x * 0.1 + z });
  }
  function crystal(g, x, z, sc) {   // 魔法水晶（會微微浮動、晚上一樣有光）
    [[0, 0, 1.3, 0x7FD3FF], [-0.5, 0.2, 0.9, 0xB48CFF], [0.5, 0.1, 0.7, 0xFF9AC1]].forEach(([a, b, h, c]) => {
      const m = mesh(new THREE.OctahedronGeometry(0.35 * h, 0), M(c, { emissive: c, emissiveIntensity: 0.35 }), x + a * sc, GROUND + 0.4 * h * sc, z + b * sc);
      m.scale.set(sc, sc * 1.8, sc); g.add(m); bobbers.push({ g: m, y: m.position.y, p: a * 3 + x });
    });
  }
  const rock = (g, x, z, s) => { const r = mesh(new THREE.DodecahedronGeometry(0.55 * s, 0), M(C.rock), x, GROUND + 0.2 * s, z); r.rotation.set(x, z, 0); g.add(r); };
  const flower = (g, x, z, c) => { g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 4), M(0x3F8F43), x, GROUND + 0.2, z, false)); g.add(mesh(new THREE.IcosahedronGeometry(0.16, 0), M(c), x, GROUND + 0.45, z, false)); };
  function sheep(g, x, z, ry) {
    const s = new THREE.Group(); s.position.set(x, GROUND, z); s.rotation.y = ry;
    s.add(mesh(new THREE.IcosahedronGeometry(0.55, 1), M(0xffffff), 0, 0.6, 0));
    s.add(mesh(new THREE.BoxGeometry(0.32, 0.34, 0.3), M(0x3A3A3A), 0.55, 0.72, 0));
    [[-0.25, -0.2], [-0.25, 0.2], [0.25, -0.2], [0.25, 0.2]].forEach(([a, b]) => s.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 4), M(0x3A3A3A), a, 0.2, b, false)));
    g.add(s); bobbers.push({ g: s, y: GROUND, p: x, graze: true });
  }
  // 一塊地上的隨機點（不要太靠邊）
  const spot = (seed, rMin = 1.2, rMax = R - 1.3) => { const a = rnd(seed) * Math.PI * 2, r = rMin + rnd(seed + 7) * (rMax - rMin); return [Math.cos(a) * r, Math.sin(a) * r]; };

  // ── 風景地塊 ──
  function buildDecor(type, x, z, seed) {
    type = TYPE_MAP[type] || type;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const top = { wheat: C.wheat, harbor: C.sand, lighthouse: C.sand, mountain: C.mount, peak: C.mount, lake: C.grass, forest: C.grassD, meadow: C.grass,
      palms: C.grass, volcano: 0xA8886C, volcanoBig: 0xA8886C, huts: C.sand, reef: C.sand,
      maples: C.grassD, castle: 0xD9CFC0, tower: C.grass, pumpkins: 0xC9A06A, crystals: 0xB9AFCF,
      neonTrees: C.grassD, spire: 0xC9D3E2, dome: 0xC9D3E2, solar: C.grass, wind: C.grass,
      snowPines: C.grassD, icePeak: 0xCFE4F6, iceCastle: 0xCFE4F6, igloos: C.grass, snowmen: C.grass, iceLake: C.grass }[type];
    // ── 冰雪極光島 ──
    const ICE = (c = 0xBFE3F7, o = 0.88) => M(c, { transparent: true, opacity: o, emissive: c, emissiveIntensity: 0.12 });
    const penguin = (a, b, ry, sc = 1) => { const p = new THREE.Group(); p.position.set(a, GROUND + 0.05, b); p.rotation.y = ry; p.scale.setScalar(sc); g.add(p);
      const bd = mesh(new THREE.SphereGeometry(0.42, 8, 7), M(0x2E3A52), 0, 0.55, 0); bd.scale.set(0.85, 1.3, 0.8); p.add(bd);
      const be = mesh(new THREE.SphereGeometry(0.36, 8, 7), M(0xffffff), 0, 0.5, 0.1, false); be.scale.set(0.8, 1.2, 0.8); p.add(be);
      p.add(mesh(new THREE.SphereGeometry(0.27, 8, 6), M(0x2E3A52), 0, 1.18, 0));
      const bk = mesh(new THREE.ConeGeometry(0.08, 0.24, 5), M(0xFFB547), 0, 1.15, 0.32, false); bk.rotation.x = Math.PI / 2; p.add(bk);
      [-0.1, 0.1].forEach((e) => p.add(mesh(new THREE.SphereGeometry(0.04, 5, 4), M(0xffffff), e, 1.26, 0.23, false)));
      p.add(mesh(new THREE.TorusGeometry(0.24, 0.07, 5, 10), M(C.coral), 0, 0.98, 0, false).rotateX(Math.PI / 2));
      bobbers.push({ g: p, y: GROUND + 0.05, p: a * 2 + b }); };
    if (type === 'snowPines') { for (let i = 0; i < 8; i++) { const [a, b] = spot(seed * 10 + i, 0.4); tree(g, 's', a, b, 0.7 + rnd(i + seed) * 0.35); } }
    if (type === 'icePeak') {   // 冰山：三座半透明的冰峰
      [[0, -0.3, 2.5, 6.4], [-2.1, 1.1, 1.6, 3.6], [2.1, 1.2, 1.5, 3.0]].forEach(([a, b, r, h], i) => {
        g.add(mesh(new THREE.ConeGeometry(r, h, 5), ICE(i ? 0xA9CDEE : 0x9CC4E4, 0.95), a, GROUND + h / 2 - 0.1, b));
        g.add(mesh(new THREE.ConeGeometry(r * 0.42, h * 0.4, 5), M(C.white), a, GROUND + h * 0.8 - 0.04, b));
      });
      penguin(0.6, 3.0, 0.2, 0.8); rock(g, -3.0, -1.6, 0.8);
    }
    if (type === 'iceCastle') {   // 冰城堡：窗戶晚上會亮
      const c = new THREE.Group(); c.position.set(0, GROUND, -0.4); c.scale.setScalar(0.8); c.rotation.y = Math.atan2(x, z); g.add(c);
      c.add(mesh(new THREE.BoxGeometry(4.6, 2.0, 2.2), ICE(0xD8ECFB, 0.95), 0, 1.0, 0));
      [[-2.4, 0, 3.4, 0.7], [2.4, 0, 3.4, 0.7], [0, -0.3, 5.0, 0.9]].forEach(([a, b, h, r], i) => {
        c.add(mesh(new THREE.CylinderGeometry(r * 0.9, r, h, 6), ICE(0xBFE3F7, 0.95), a, h / 2, b));
        c.add(mesh(new THREE.ConeGeometry(r * 1.2, h * 0.5, 6), ICE(i === 2 ? 0xB48CFF : 0x7FB2FF, 0.95), a, h * 1.25, b));
        c.add(mesh(new THREE.BoxGeometry(0.3, 0.5, 0.05), winMat, a, h * 0.7, b + r * 0.92, false));
        c.add(mesh(new THREE.OctahedronGeometry(0.18, 0), lampMat, a, h * 1.52 + 0.1, b, false));
      });
      c.add(mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), M(0x5E8FC9), 0, 0.6, 1.12, false));
      [-1.4, 1.4].forEach((wx) => c.add(mesh(new THREE.BoxGeometry(0.35, 0.5, 0.05), winMat, wx, 1.2, 1.12, false)));
      crystal(g, 2.9, 2.0, 0.8); tree(g, 's', -3.1, 1.8, 0.65);
    }
    if (type === 'igloos') {   // 冰屋村＋營火
      [[-1.7, -1.1, 1], [1.7, -0.7, 0.85], [0.1, 2.2, 0.75]].forEach(([a, b, sc]) => {
        const h = new THREE.Group(); h.position.set(a, GROUND, b); h.scale.setScalar(sc); h.rotation.y = Math.atan2(-a, -b); g.add(h);
        h.add(mesh(new THREE.SphereGeometry(1.35, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xEAF5FD), 0, 0, 0));
        [0.35, 0.8].forEach((y) => { const r = mesh(new THREE.TorusGeometry(Math.sqrt(1.35 * 1.35 - y * y) + 0.01, 0.03, 4, 20), M(0x9CC4E4), 0, y, 0, false); r.rotation.x = Math.PI / 2; h.add(r); });
        const tn = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.8, 10, 1, false, 0, Math.PI), M(0xDCEEFA), 0, 0, 1.35); tn.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); h.add(tn);
        h.add(mesh(new THREE.BoxGeometry(0.5, 0.55, 0.05), winMat, 0, 0.27, 1.77, false));
      });
      const fire = mesh(new THREE.ConeGeometry(0.28, 0.6, 6), lampMat, 0, GROUND + 0.35, 0.2, false); g.add(fire); bobbers.push({ g: fire, y: fire.position.y, p: 0, pulse: true });
      penguin(2.7, 1.6, -0.6, 0.7);
    }
    if (type === 'snowmen') {   // 雪人＋紅燈籠
      [[-1.3, 0.4, 1.1, 0x4ECDC4], [1.5, -0.8, 0.85, 0xFF6B57]].forEach(([a, b, sc, sf]) => {
        const m = new THREE.Group(); m.position.set(a, GROUND, b); m.scale.setScalar(sc); g.add(m);
        [[0.85, 0.7], [0.62, 1.75], [0.44, 2.55]].forEach(([r, y]) => m.add(mesh(new THREE.SphereGeometry(r, 9, 7), M(0xffffff), 0, y, 0)));
        m.add(mesh(new THREE.TorusGeometry(0.42, 0.11, 6, 14), M(sf), 0, 2.2, 0, false).rotateX(Math.PI / 2));
        const ns = mesh(new THREE.ConeGeometry(0.09, 0.45, 5), M(0xFF8A3D), 0, 2.55, 0.6, false); ns.rotation.x = Math.PI / 2; m.add(ns);
        [-0.16, 0.16].forEach((e) => m.add(mesh(new THREE.SphereGeometry(0.06, 5, 4), M(C.ink), e, 2.68, 0.38, false)));
        m.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.07, 10), M(0x2E3A52), 0, 2.92, 0)); m.add(mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.6, 10), M(0x2E3A52), 0, 3.22, 0));
      });
      [-2.6, 0, 2.6].forEach((a) => { g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 5), M(C.wood), a, GROUND + 1.2, 2.6)); const l = mesh(new THREE.SphereGeometry(0.36, 8, 6), M(0xFF4D4D, { emissive: 0xFF3B30, emissiveIntensity: 0.45 }), a, GROUND + 2.2, 2.85, false); l.scale.y = 0.85; g.add(l); });
      tree(g, 's', 0.4, -2.7, 0.75);
    }
    if (type === 'iceLake') {   // 結冰的湖：企鵝溜冰
      g.add(mesh(new THREE.CylinderGeometry(3.2, 3.2, 0.1, 8), M(0xffffff), 0, GROUND + 0.02, 0, false));
      g.add(mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.12, 8), ICE(0xA9DDF5, 0.95), 0, GROUND + 0.05, 0, false));
      penguin(-0.9, 0.7, 0.6); penguin(0.9, -0.5, -0.8, 0.85); penguin(0.3, 1.6, 2.6, 0.7);
      tree(g, 's', 3.3, 1.5, 0.7); tree(g, 's', -3.3, -1.4, 0.75);
    }
    // ── 未來科技島 ──
    const glass = (c, o = 0.55) => M(c, { transparent: true, opacity: o, emissive: c, emissiveIntensity: 0.15 });
    if (type === 'neonTrees') { for (let i = 0; i < 8; i++) { const [a, b] = spot(seed * 10 + i, 0.4); tree(g, 'neon', a, b, 0.75 + rnd(i + seed) * 0.4); } }
    if (type === 'spire') {   // 玻璃大樓：三棟高低不同、頂端發光環＋天線燈（窗戶晚上會亮）
      [[-1.2, -0.6, 1.6, 6.2, 0x7FB2FF], [1.3, -0.2, 1.3, 4.4, 0x4ECDC4], [0.1, 1.6, 1.1, 3.2, 0xB48CFF]].forEach(([a, b, w, h, c], i) => {
        const tw = new THREE.Group(); tw.position.set(a, GROUND, b); g.add(tw);
        tw.add(mesh(new THREE.BoxGeometry(w, h, w), glass(c, 0.75), 0, h / 2, 0));
        for (let k = 1; k < h - 0.5; k += 1.1) tw.add(mesh(new THREE.BoxGeometry(w + 0.04, 0.12, w + 0.04), winMat, 0, k, 0, false));
        const ring = mesh(new THREE.TorusGeometry(w * 0.75, 0.08, 6, 20), M(C.lime, { emissive: C.lime, emissiveIntensity: 0.5 }), 0, h + 0.25, 0, false); ring.rotation.x = Math.PI / 2; tw.add(ring);
        if (i === 0) { tw.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 4), M(0xC9D3E2), 0, h + 0.8, 0, false)); tw.add(mesh(new THREE.IcosahedronGeometry(0.18, 0), lampMat, 0, h + 1.65, 0, false)); }
      });
    }
    if (type === 'dome') {   // 玻璃圓頂實驗室＋雷達碟＋漂浮無人機
      g.add(mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.5, 16), M(0xE9EEF5), 0, GROUND + 0.25, -0.3));
      const dm = mesh(new THREE.SphereGeometry(2.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass(0x4ECDC4, 0.5), 0, GROUND + 0.5, -0.3); g.add(dm);
      const dring = mesh(new THREE.TorusGeometry(2.85, 0.1, 6, 24), M(C.lime, { emissive: C.lime, emissiveIntensity: 0.5 }), 0, GROUND + 0.55, -0.3, false); dring.rotation.x = Math.PI / 2; g.add(dring);
      g.add(mesh(new THREE.CylinderGeometry(0.5, 0.7, 1.6, 8), M(0xC9D3E2), 0, GROUND + 1.3, -0.3));
      g.add(mesh(new THREE.IcosahedronGeometry(0.4, 0), lampMat, 0, GROUND + 2.3, -0.3, false));
      const dish = new THREE.Group(); dish.position.set(2.8, GROUND, 2.0); g.add(dish);
      dish.add(mesh(new THREE.CylinderGeometry(0.1, 0.15, 1.6, 6), M(0xC9D3E2), 0, 0.8, 0));
      const plate = new THREE.Group(); plate.position.y = 1.7; dish.add(plate);
      const pl = mesh(new THREE.SphereGeometry(0.9, 12, 6, 0, Math.PI * 2, 0, Math.PI / 3), M(0xffffff, { side: THREE.DoubleSide }), 0, 0, 0); pl.rotation.x = -1.1; plate.add(pl);
      spinners.push({ g: plate, axis: 'y', sp: 0.6 });
      const dr = new THREE.Group(); dr.position.set(-2.6, GROUND + 3.2, 1.6); g.add(dr);
      dr.add(mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), M(0x2E3A52), 0, 0, 0, false));
      [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(([a, b]) => dr.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), M(C.mint, { emissive: C.mint, emissiveIntensity: 0.4 }), a, 0.12, b, false)));
      bobbers.push({ g: dr, y: dr.position.y, p: seed });
    }
    if (type === 'solar') {   // 太陽能板田＋小機器人
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        const pn = new THREE.Group(); pn.position.set(i * 1.9, GROUND, j * 1.7); g.add(pn);
        pn.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 4), M(0xC9D3E2), 0, 0.35, 0, false));
        const pa = mesh(new THREE.BoxGeometry(1.5, 0.08, 1.1), M(0x23417A, { emissive: 0x2A5BC4, emissiveIntensity: 0.15 }), 0, 0.75, 0); pa.rotation.x = -0.5; pn.add(pa);
      }
      const bot = new THREE.Group(); bot.position.set(0, GROUND, 0); g.add(bot);
      bot.add(mesh(new THREE.BoxGeometry(0.7, 0.7, 0.6), M(0xE9EEF5), 0, 0.55, 0));
      bot.add(mesh(new THREE.BoxGeometry(0.55, 0.45, 0.5), M(0xE9EEF5), 0, 1.15, 0));
      [-0.13, 0.13].forEach((a) => bot.add(mesh(new THREE.SphereGeometry(0.07, 6, 5), M(C.mint, { emissive: C.mint, emissiveIntensity: 0.8 }), a, 1.2, 0.26, false)));
      bot.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 4), M(0xC9D3E2), 0, 1.55, 0, false));
      bot.add(mesh(new THREE.SphereGeometry(0.08, 6, 5), M(C.lime, { emissive: C.lime, emissiveIntensity: 0.8 }), 0, 1.78, 0, false));
      bobbers.push({ g: bot, y: GROUND, p: seed + 2 });
    }
    if (type === 'wind') {   // 風力發電機（葉片會轉）
      [[-1.6, -1.0, 1], [1.8, 0.4, 0.85], [-0.2, 2.2, 0.75]].forEach(([a, b, sc], i) => {
        const tb = new THREE.Group(); tb.position.set(a, GROUND, b); tb.scale.setScalar(sc); g.add(tb);
        tb.add(mesh(new THREE.CylinderGeometry(0.12, 0.22, 5, 8), M(0xF4F7FB), 0, 2.5, 0));
        tb.add(mesh(new THREE.BoxGeometry(0.4, 0.35, 0.7), M(0xF4F7FB), 0, 5.05, 0));
        const bl = new THREE.Group(); bl.position.set(0, 5.05, 0.42); tb.add(bl);
        for (let k = 0; k < 3; k++) { const arm = new THREE.Group(); arm.rotation.z = k * Math.PI * 2 / 3; arm.add(mesh(new THREE.BoxGeometry(0.18, 2.3, 0.05), M(0xffffff), 0, 1.15, 0)); bl.add(arm); }
        bl.add(mesh(new THREE.SphereGeometry(0.14, 8, 6), M(C.mint, { emissive: C.mint, emissiveIntensity: 0.5 }), 0, 0, 0.04, false));
        spinners.push({ g: bl, axis: 'z', sp: 1.4 + i * 0.3 });
      });
    }
    if (type === 'maples') { for (let i = 0; i < 8; i++) { const [a, b] = spot(seed * 10 + i, 0.4); tree(g, rnd(seed + i) > 0.7 ? 'p' : 'm', a, b, 0.75 + rnd(i + seed) * 0.4); } }
    if (type === 'castle') {   // 城堡：城牆＋左右塔＋中間主塔（窗戶晚上會亮）
      const c = new THREE.Group(); c.position.set(0, GROUND, -0.4); c.scale.setScalar(0.72); c.rotation.y = Math.atan2(x, z); g.add(c);
      c.add(mesh(new THREE.BoxGeometry(5.2, 2.2, 2.2), M(0xE9E1F2), 0, 1.1, 0));
      for (let i = -2; i <= 2; i++) c.add(mesh(new THREE.BoxGeometry(0.5, 0.45, 2.2), M(0xE9E1F2), i * 1.05, 2.42, 0));
      [-2.9, 2.9].forEach((tx) => { c.add(mesh(new THREE.CylinderGeometry(0.75, 0.8, 3.6, 8), M(0xD9CDEB), tx, 1.8, 0)); c.add(mesh(new THREE.ConeGeometry(1.0, 1.6, 8), M(0x8E6FC4), tx, 4.4, 0)); c.add(mesh(new THREE.BoxGeometry(0.3, 0.45, 0.05), winMat, tx, 2.6, 0.8, false)); });
      c.add(mesh(new THREE.CylinderGeometry(0.85, 0.9, 4.6, 8), M(0xD9CDEB), 0, 2.3, -0.3));
      c.add(mesh(new THREE.ConeGeometry(1.15, 2.0, 8), M(0xE8833A), 0, 5.6, -0.3));
      c.add(mesh(new THREE.BoxGeometry(0.9, 1.2, 0.1), M(0x7A4A26), 0, 0.6, 1.12, false));
      [-1.6, 1.6].forEach((wx) => c.add(mesh(new THREE.BoxGeometry(0.35, 0.5, 0.05), winMat, wx, 1.3, 1.12, false)));
      c.add(mesh(new THREE.BoxGeometry(0.35, 0.55, 0.05), winMat, 0, 3.4, 0.6, false));
      c.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 4), M(C.ink), 0, 6.9, -0.3, false));
      const fl = mesh(new THREE.BoxGeometry(0.7, 0.4, 0.05), M(C.lime), 0.38, 7.1, -0.3, false); c.add(fl); spinners.push({ g: fl, axis: 'flag' });
      tree(g, 'm', 3.2, 2.0, 0.7); tree(g, 'p', -3.3, 1.8, 0.7);
    }
    if (type === 'tower') {   // 巫師塔＋魔法水晶
      const w = new THREE.Group(); w.position.set(-0.6, GROUND, -0.6); g.add(w);
      w.add(mesh(new THREE.CylinderGeometry(0.7, 0.95, 4.2, 8), M(0xCFC4E3), 0, 2.1, 0));
      w.add(mesh(new THREE.ConeGeometry(1.2, 2.6, 8), M(0x5B4A9E), 0, 5.5, 0));
      w.add(mesh(new THREE.IcosahedronGeometry(0.26, 0), lampMat, 0, 6.95, 0, false));
      [1.4, 2.8].forEach((wy) => w.add(mesh(new THREE.BoxGeometry(0.3, 0.45, 0.05), winMat, 0, wy, 0.86, false)));
      crystal(g, 2.0, 1.2, 0.9); tree(g, 'm', -2.6, 2.2, 0.75); tree(g, 'p', 2.6, -2.0, 0.8);
    }
    if (type === 'crystals') { crystal(g, 0, 0, 1.4); crystal(g, -2.2, 1.4, 0.9); crystal(g, 2.2, -1.2, 1); crystal(g, 1.6, 2.2, 0.7); rock(g, -2.4, -1.6, 1); rock(g, 0.4, -2.8, 0.7); }
    if (type === 'pumpkins') {   // 南瓜田＋稻草人
      for (let i = 0; i < 9; i++) { const [a, b] = spot(seed * 30 + i, 0.8, R - 1.5), sc = 0.8 + rnd(i + seed) * 0.6; const pm = mesh(new THREE.SphereGeometry(0.42 * sc, 8, 6), M(i % 3 ? 0xFF8A3D : 0xF2A33A), a, GROUND + 0.3 * sc, b); pm.scale.y = 0.75; g.add(pm); g.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.25, 4), M(0x3F8F43), a, GROUND + 0.62 * sc, b, false)); }
      const sc = new THREE.Group(); sc.position.set(0, GROUND, 0); g.add(sc);
      sc.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.4, 5), M(C.wood), 0, 1.2, 0));
      sc.add(mesh(new THREE.BoxGeometry(1.8, 0.1, 0.1), M(C.wood), 0, 1.7, 0));
      sc.add(mesh(new THREE.BoxGeometry(0.9, 0.9, 0.4), M(0x8E6FC4), 0, 1.5, 0));
      sc.add(mesh(new THREE.SphereGeometry(0.32, 8, 6), M(0xF2CF5B), 0, 2.3, 0));
      sc.add(mesh(new THREE.ConeGeometry(0.5, 0.6, 8), M(0x6B4423), 0, 2.75, 0));
      sway.push({ g: sc, p: seed });
    }
    hexTile(g, top);
    if (type === 'palms') { for (let i = 0; i < 7; i++) { const [a, b] = spot(seed * 10 + i, 0.4); tree(g, 'palm', a, b, 0.8 + rnd(i + seed) * 0.35); } rock(g, 2.6, 1.8, 0.8); }
    if (type === 'volcano' || type === 'volcanoBig') {   // 火山：岩石＋岩漿口＋冒煙
      const sc = type === 'volcanoBig' ? 1.15 : 0.8, v = new THREE.Group(); v.position.set(0, GROUND, -0.3); v.scale.setScalar(sc); g.add(v);
      v.add(mesh(new THREE.CylinderGeometry(1.2, 3.9, 5.2, 8), M(0x8A6A58), 0, 2.6, 0));
      v.add(mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.5, 8), M(0xFF6B2C, { emissive: 0xFF4A00, emissiveIntensity: 0.6 }), 0, 5.1, 0, false));
      [[0.9, 1.6], [0.2, 0.9], [-0.7, 1.3]].forEach(([a, r], i) => { const lv = mesh(new THREE.BoxGeometry(0.35, 2.2, 0.2), M(0xFF8A3D, { emissive: 0xFF5A00, emissiveIntensity: 0.4 }), a * 1.6, 3.9 - i * 0.2, 1.0 + r * 0.5, false); lv.rotation.x = -0.45; v.add(lv); });
      [0, 1, 2].forEach((i) => { const sm = mesh(new THREE.IcosahedronGeometry(0.7 + i * 0.25, 0), M(0xE8E4DE, { transparent: true, opacity: 0.85 }), i * 0.4, 6.2 + i * 1.0, -i * 0.2, false); v.add(sm); bobbers.push({ g: sm, y: sm.position.y, p: i * 1.7 + seed }); });
      rock(g, 3.0, 1.6, 0.9); rock(g, -3.0, 1.2, 0.7); tree(g, 'palm', 2.6, 2.6, 0.7);
    }
    if (type === 'huts') {   // 草屋村：三間草屋＋營火
      [[-1.8, -1.2, 1], [1.6, -1.6, 0.9], [0.2, 1.9, 0.85]].forEach(([a, b, sc]) => {
        const h = new THREE.Group(); h.position.set(a, GROUND, b); h.scale.setScalar(sc); h.rotation.y = Math.atan2(-a, -b); g.add(h);
        h.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 1.1, 8), M(0xD9B07A), 0, 0.55, 0));
        h.add(mesh(new THREE.ConeGeometry(1.4, 1.2, 8), M(0xC8963E), 0, 1.7, 0));
        h.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), winMat, 0, 0.62, 0.9, false));
      });
      g.add(mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.15, 8), M(C.rock), 0, GROUND + 0.07, -0.1, false));
      const fire = mesh(new THREE.ConeGeometry(0.28, 0.6, 6), lampMat, 0, GROUND + 0.45, -0.1, false); g.add(fire); bobbers.push({ g: fire, y: fire.position.y, p: 0, pulse: true });
      tree(g, 'palm', 3.0, 0.4, 0.8); tree(g, 'palm', -3.0, 1.4, 0.75);
    }
    if (type === 'reef') {   // 珊瑚海灘：海龜、貝殼、海星、陽傘
      const turtle = (a, b, ry) => { const tt = new THREE.Group(); tt.position.set(a, GROUND, b); tt.rotation.y = ry; g.add(tt);
        const sh = mesh(new THREE.SphereGeometry(0.6, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4F8F4A), 0, 0.05, 0); sh.scale.y = 0.7; tt.add(sh);
        tt.add(mesh(new THREE.SphereGeometry(0.2, 6, 5), M(0x8BC47A), 0.7, 0.15, 0));
        bobbers.push({ g: tt, y: GROUND, p: a, graze: true }); };
      turtle(-1.6, 0.8, 0.5); turtle(1.2, 1.8, 2.2);
      [[0.8, -0.6, 0xFF9AC1], [-0.4, -2.2, 0xFFD84D], [2.4, -0.4, 0xFF6B57], [-2.6, -0.8, 0xffffff]].forEach(([a, b, c]) => { const sh = mesh(new THREE.ConeGeometry(0.22, 0.3, 5), M(c), a, GROUND + 0.12, b, false); sh.rotation.z = 1.2; g.add(sh); });
      const um = new THREE.Group(); um.position.set(1.8, GROUND, -2.0); g.add(um);
      um.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), M(C.white), 0, 1.1, 0));
      for (let i = 0; i < 8; i++) { const sl = mesh(new THREE.ConeGeometry(1.5, 0.6, 8, 1, true, i * Math.PI / 4, Math.PI / 4), M(i % 2 ? C.coral : C.white, { side: THREE.DoubleSide }), 0, 2.3, 0, false); um.add(sl); }
      um.add(mesh(new THREE.BoxGeometry(1.4, 0.12, 0.7), M(0x5FC8DA), -0.6, 0.25, 0.9));
      tree(g, 'palm', -2.8, -1.8, 0.8);
    }
    if (type === 'forest') for (let i = 0; i < 8; i++) { const [a, b] = spot(seed * 10 + i, 0.4); tree(g, rnd(seed + i) > 0.5 ? 'p' : 't', a, b, 0.75 + rnd(i + seed) * 0.4); }
    if (type === 'mountain' || type === 'peak') {
      const big = type === 'peak';
      [[0, -0.3, big ? 3.2 : 2.6, big ? 7.5 : 4.6], [-2.2, 1.2, 1.8, 3.2], [2.1, 1.4, 1.6, 2.8]].forEach(([a, b, r, h], i) => {
        g.add(mesh(new THREE.ConeGeometry(r, h, 6), M(i ? C.mount : 0x7FA67C), a, GROUND + h / 2 - 0.1, b));
        if (big && !i) g.add(mesh(new THREE.ConeGeometry(r * 0.38, h * 0.36, 6), M(C.white), a, GROUND + h - h * 0.18 - 0.05, b));
      });
      rock(g, 2.6, -1.8, 1); rock(g, -2.8, -1.4, 0.8);
    }
    if (type === 'lake') {
      g.add(mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.1, 6), M(0xC9E9A8), 0, GROUND + 0.02, 0, false));
      g.add(mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 6), seaLMat, 0, GROUND + 0.05, 0, false));
      [[-1, 0.8, 0.45], [1.1, -0.6, 0.35]].forEach(([a, b, r]) => g.add(mesh(new THREE.CylinderGeometry(r, r, 0.06, 8), M(C.leaf), a, GROUND + 0.13, b, false)));
      const duck = new THREE.Group(); duck.position.set(0, GROUND + 0.2, 0);
      duck.add(mesh(new THREE.SphereGeometry(0.32, 6, 5), M(C.white), 0, 0.1, 0)); duck.add(mesh(new THREE.SphereGeometry(0.2, 6, 5), M(C.white), 0.25, 0.42, 0));
      const beak = mesh(new THREE.ConeGeometry(0.08, 0.2, 4), M(0xFFB547), 0.48, 0.4, 0); beak.rotation.z = -Math.PI / 2; duck.add(beak);
      g.add(duck); bobbers.push({ g: duck, y: duck.position.y, p: 1, swim: { cx: 0, cz: 0, rx: 1.4, rz: 1.1 } });
      tree(g, 't', 3.2, 1.6, 0.8); tree(g, 'p', -3.2, -1.5, 0.8);
    }
    if (type === 'wheat') {
      for (let i = -3; i <= 3; i++) { const len = (R - 1.2) * 2 * Math.sqrt(1 - (i / 4.2) ** 2); const row = mesh(new THREE.BoxGeometry(len, 0.45, 0.55), M(i % 2 ? C.wheat : C.wheatD), 0.3, GROUND + 0.22, i * 0.95); g.add(row); }
      // 風車（葉片會轉）
      const wm = new THREE.Group(); wm.position.set(-1.6, GROUND, -1.2); g.add(wm);
      wm.add(mesh(new THREE.CylinderGeometry(0.7, 1.0, 3.6, 8), M(C.cream), 0, 1.8, 0));
      wm.add(mesh(new THREE.ConeGeometry(0.95, 1.1, 8), M(C.coral), 0, 4.15, 0));
      wm.add(mesh(new THREE.BoxGeometry(0.5, 0.7, 0.1), M(C.wood), 0, 0.35, 1.0, false));
      const blades = new THREE.Group(); blades.position.set(0, 3.3, 0.95); wm.add(blades);
      for (let i = 0; i < 4; i++) { const bl = mesh(new THREE.BoxGeometry(0.4, 2.4, 0.06), M(C.white), 0, 1.2, 0); const arm = new THREE.Group(); arm.rotation.z = i * Math.PI / 2; arm.add(bl); blades.add(arm); }
      blades.add(mesh(new THREE.SphereGeometry(0.2, 8, 6), M(C.ink), 0, 0, 0.05, false));
      spinners.push({ g: blades, axis: 'z', sp: 1.2 });
    }
    if (type === 'meadow') {
      for (let i = 0; i < 9; i++) { const [a, b] = spot(seed * 20 + i, 0.5); flower(g, a, b, [0xFF9AC1, 0xFFD84D, 0xffffff, 0xFF6B57][i % 4]); }
      sheep(g, -1.2, 0.6, 0.6); sheep(g, 1.4, -0.8, 2.4); sheep(g, 0.6, 1.9, -1);
      // 小柵欄
      for (let i = 0; i < 5; i++) g.add(mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), M(C.wood), -3 + i * 0.75, GROUND + 0.35, -2.6));
      g.add(mesh(new THREE.BoxGeometry(3.2, 0.1, 0.08), M(C.wood), -1.5, GROUND + 0.55, -2.6));
      rock(g, 2.8, 1.2, 0.8);
    }
    if (type === 'harbor' || type === 'lighthouse') {
      const out = Math.atan2(z, x);   // 碼頭朝外海
      if (type === 'lighthouse') {
        const lh = new THREE.Group(); lh.position.set(Math.cos(out) * 1.6, GROUND, Math.sin(out) * 1.6); g.add(lh);
        for (let i = 0; i < 4; i++) lh.add(mesh(new THREE.CylinderGeometry(0.62 - i * 0.07, 0.68 - i * 0.07, 0.9, 10), M(i % 2 ? C.white : C.coral), 0, 0.45 + i * 0.9, 0));
        lh.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.6, 10), lampMat, 0, 3.9, 0, false));
        lh.add(mesh(new THREE.ConeGeometry(0.6, 0.7, 10), M(C.coral), 0, 4.55, 0));
        rock(g, -1.5, 1.5, 1.1); rock(g, -0.6, 2.4, 0.7); tree(g, 'p', -2.2, -1.6, 0.8);
      } else {
        // 小木屋＋碼頭＋停著的小船
        const hut = new THREE.Group(); hut.position.set(-Math.cos(out) * 1.4, GROUND, -Math.sin(out) * 1.4); g.add(hut);
        hut.add(mesh(new THREE.BoxGeometry(1.8, 1.3, 1.5), M(0xD9B07A), 0, 0.65, 0));
        const rf = mesh(new THREE.ConeGeometry(1.5, 0.9, 4), M(C.mintD), 0, 1.75, 0); rf.rotation.y = Math.PI / 4; hut.add(rf);
        hut.add(mesh(new THREE.BoxGeometry(0.4, 0.4, 0.06), winMat, 0.4, 0.75, 0.76, false));
        const pier = new THREE.Group(); pier.position.set(Math.cos(out) * 2.4, 0, Math.sin(out) * 2.4); pier.rotation.y = -out; g.add(pier);
        pier.add(mesh(new THREE.BoxGeometry(5, 0.18, 1.3), M(C.wood), 2.2, GROUND - 0.15, 0));
        [0.6, 2.2, 3.8].forEach((a) => [-0.6, 0.6].forEach((b) => pier.add(mesh(new THREE.CylinderGeometry(0.1, 0.1, 2, 5), M(0x8A5A30), a, GROUND - 1.1, b, false))));
        const bt = new THREE.Group(); bt.position.set(3.2, -0.25, 1.6); pier.add(bt);
        bt.add(mesh(new THREE.BoxGeometry(2, 0.5, 0.8), M(0xFFD84D), 0, 0, 0));
        bt.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 5), M(C.ink), 0, 0.9, 0));
        bt.add(mesh(new THREE.ConeGeometry(0.6, 1.2, 3), M(C.white), 0.3, 0.9, 0));
        bobbers.push({ g: bt, y: -0.25, p: 2 });
        // 碼頭的燈
        pier.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 5), M(C.ink), 4.4, GROUND + 0.5, -0.55, false));
        pier.add(mesh(new THREE.SphereGeometry(0.17, 8, 6), lampMat, 4.4, GROUND + 1.2, -0.55, false));
      }
    }
  }

  // ── 中央廣場（固定）──
  {
    const g = new THREE.Group(); scene.add(g);
    hexTile(g, C.stone, C.earthD);
    g.add(mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.08, 6), M(0xD6CCB6), 0, GROUND + 0.02, 0, false));
    g.add(mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.55, 12), M(C.white), 0, GROUND + 0.28, 0));
    g.add(mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 12), seaLMat, 0, GROUND + 0.52, 0, false));
    g.add(mesh(new THREE.CylinderGeometry(0.18, 0.25, 1.4, 8), M(C.white), 0, GROUND + 1.1, 0));
    const spray = mesh(new THREE.IcosahedronGeometry(0.42, 1), M(0xBDEFF5, { transparent: true, opacity: 0.85 }), 0, GROUND + 1.95, 0, false);
    g.add(spray); bobbers.push({ g: spray, y: spray.position.y, p: 0, pulse: true });
    // 旗桿：Jeffrey Lab 螢光黃旗
    g.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 6), M(C.ink), -2.4, GROUND + 2.1, -1.6));
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1.5, -0.35, 0, 0, -0.7, 0], 3)); fg.computeVertexNormals();
    const flag = mesh(fg, M(C.lime, { side: THREE.DoubleSide }), -2.35, GROUND + 4.15, -1.6); g.add(flag); spinners.push({ g: flag, axis: 'flag' });
    [[2.4, -1.4], [-2.6, 1.2], [1.8, 2.2]].forEach(([a, b]) => { const bench = mesh(new THREE.BoxGeometry(1.1, 0.12, 0.4), M(C.wood), a, GROUND + 0.4, b); bench.rotation.y = Math.atan2(a, b); g.add(bench); });
    [[-1.2, -3.2], [3.1, 0.6], [-3.3, -0.4]].forEach(([a, b], i) => flower(g, a, b, [0xFF9AC1, 0xFFD84D, 0xFF6B57][i]));
    addFoam(0, 0);
  }

  // ── 極光：遠方三片＋群島後面低低的兩片（鳥瞰也看得到）會波動的光幕，晚上最亮，白天淡淡的 ──
  const auroras = [];
  if (AURORA) [[0, -78, 150, 30, 44, 0x4ECDC4, 0xB48CFF, 0], [-46, -66, 110, 22, 40, 0xCCFF00, 0x4ECDC4, 2], [50, -70, 110, 24, 42, 0x4ECDC4, 0x7F6BFF, 4],
    [0, -37, 92, 13, 15, 0x4ECDC4, 0xB48CFF, 1], [6, -31, 70, 9, 12, 0xCCFF00, 0x4ECDC4, 3]].forEach(([x, z, w, h, y, c1, c2, p]) => {
    const geo = new THREE.PlaneGeometry(w, h, 48, 6), n = geo.attributes.position.count, col = new Float32Array(n * 4), a = hexC(c1), b = hexC(c2), c = new THREE.Color();
    for (let i = 0; i < n; i++) {   // 下緣亮、往上淡掉；左右兩端也淡掉
      const u = geo.attributes.uv.getX(i), v = geo.attributes.uv.getY(i); c.copy(a).lerp(b, v);
      col.set([c.r, c.g, c.b, Math.min(1, v * 6) * Math.pow(1 - v, 1.3) * Math.sin(u * Math.PI) * (0.65 + 0.35 * Math.sin(u * 21 + p))], i * 4);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 4));
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    m.position.set(x, y, z); m.renderOrder = 1; scene.add(m); auroras.push({ m, base: geo.attributes.position.array.slice(), p });
  });
  function tickAurora(t) {
    auroras.forEach(({ m, base, p }) => { const a = m.geometry.attributes.position, r = a.array; for (let i = 0; i < r.length; i += 3) { r[i + 2] = Math.sin(base[i] * 0.09 + t * 0.35 + p) * 5 + Math.sin(base[i] * 0.21 - t * 0.22) * 2; r[i + 1] = base[i + 1] + Math.sin(base[i] * 0.06 + t * 0.28 + p) * 2.2; } a.needsUpdate = true; });
  }

  // ── 雲、繞島的帆船、海鷗 ──
  const cloudMat = M(C.white);
  [[-14, 15, -18, 1], [9, 17, -26, 1.2], [19, 13, 2, 0.8], [-22, 14, 14, 0.9]].forEach(([x, y, z, s]) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s);
    [[0, 0, 0, 1.4], [1.3, -0.2, 0.2, 1], [-1.3, -0.25, -0.1, 1.05], [0.4, 0.55, 0.1, 0.9]].forEach(([a, b, c, r]) => g.add(mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat, a, b, c)));
    scene.add(g); drifters.push({ g, x0: x, p: x, sp: 0.15 + Math.abs(z) * 0.003 });
  });
  const boat = new THREE.Group(); scene.add(boat);
  boat.add(mesh(new THREE.BoxGeometry(2.2, 0.5, 0.9), M(C.coral), 0, 0, 0));
  boat.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 5), M(C.ink), 0, 1.2, 0));
  boat.add(mesh(new THREE.ConeGeometry(0.75, 1.6, 3), M(C.white), 0.35, 1.2, 0));
  const birds = [];
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group(); scene.add(b);
    [-1, 1].forEach((s) => { const w = mesh(new THREE.BoxGeometry(0.9, 0.05, 0.3), M(C.white), s * 0.45, 0, 0, false); w.userData.side = s; b.add(w); });
    birds.push({ b, r: 18 + i * 5, h: 11 + i * 1.5, sp: 0.18 + i * 0.05, p: i * 2.1 });
  }

  // ── 路燈（沿小路，晚上會亮）──
  const lampsG = new THREE.Group(); scene.add(lampsG);

  // ── 會隨單元數重建：小路、單元地塊、外圈風景 ──
  const layoutG = new THREE.Group(); scene.add(layoutG);
  const tilesG = new THREE.Group(); scene.add(tilesG);
  let ROAD_PTS = [], ROAD_LEN = [], curN = -1, cells = [], decorSpots = [];
  function roadAt(l) {
    let i = ROAD_LEN.findIndex((v) => v >= l); if (i < 1) i = 1;
    const t = (l - ROAD_LEN[i - 1]) / ((ROAD_LEN[i] - ROAD_LEN[i - 1]) || 1), a = ROAD_PTS[i - 1], b = ROAD_PTS[i];
    return { x: a.x + (b.x - a.x) * t, z: a.y + (b.y - a.y) * t };
  }
  let BASE = null;   // 固定景物（廣場）動畫清單的長度；重建外圈時砍回這裡
  function buildLayout(n) {
    curN = n;
    if (!BASE) BASE = [sway.length, bobbers.length, spinners.length, foams.length];
    sway.length = BASE[0]; bobbers.length = BASE[1]; spinners.length = BASE[2]; foams.length = BASE[3];
    // 清掉舊的外圈風景（重建）
    scene.children.filter((o) => o.userData.decor).forEach((o) => scene.remove(o));
    layoutG.clear(); lampsG.clear();
    cells = UNIT_CELLS.slice(0, n).map(([q, r]) => { const [x, z] = hexXZ(q, r); return { q, r, x, z }; });
    // 小路：廣場 → U1 → U2 …；每塊地的「門口」在靠島中心那一側；內外圈之間經過兩塊地的交界
    const way = [new THREE.Vector3(-1.2, 0, 2.2)];
    cells.forEach((c, i) => {
      const d = Math.hypot(c.x, c.z), ux = c.x / d, uz = c.z / d;
      if (i && Math.hypot(c.x - cells[i - 1].x, c.z - cells[i - 1].z) < HX * 1.1 && (Math.abs(c.q) + Math.abs(c.r) + Math.abs(c.q + c.r)) / 2 > 1) {
        const p = cells[i - 1]; way.push(new THREE.Vector3((c.x + p.x) / 2, 0, (c.z + p.z) / 2));
      }
      c.door = { x: c.x - ux * 2.3, z: c.z - uz * 2.3 };
      way.push(new THREE.Vector3(c.door.x, 0, c.door.z));
    });
    const curve = new THREE.CatmullRomCurve3(way, false, 'centripetal');
    ROAD_PTS = curve.getSpacedPoints(320).map((v) => new THREE.Vector2(v.x, v.z)); ROAD_LEN = [0];
    for (let i = 1; i < ROAD_PTS.length; i++) ROAD_LEN.push(ROAD_LEN[i - 1] + ROAD_PTS[i].distanceTo(ROAD_PTS[i - 1]));
    layoutG.add(mesh(ribbon(ROAD_PTS, 1.4, GROUND + 0.04), M(C.road, { side: THREE.DoubleSide }), 0, 0, 0, false));
    // 跨海的地方：木橋（橋板＋兩側欄杆＋橋墩）
    const step = ROAD_LEN[ROAD_LEN.length - 1] / (ROAD_PTS.length - 1);
    for (let i = 1, n = 0; i < ROAD_PTS.length - 1; i++) {
      const p = ROAD_PTS[i]; if (inHex(p.x, p.y, R - GAP - 0.2)) { n = 0; continue; }
      const q = ROAD_PTS[i + 1], ang = -Math.atan2(q.y - p.y, q.x - p.x);
      const pl = mesh(new THREE.BoxGeometry(step * 1.08, 0.14, 1.9), M(n % 2 ? C.wood : 0xA06C3A), p.x, GROUND + 0.06, p.y, false); pl.rotation.y = ang; layoutG.add(pl);
      const nx = Math.sin(ang), nz = Math.cos(ang);   // 橋的側邊方向
      if (n % 3 === 0) [-1, 1].forEach((sd) => {
        layoutG.add(mesh(new THREE.BoxGeometry(0.1, 0.6, 0.1), M(0x8A5A30), p.x + nx * sd * 0.92, GROUND + 0.4, p.y + nz * sd * 0.92, false));
        if (n % 9 === 0) layoutG.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.8, 6), M(0x7A4A26), p.x + nx * sd * 0.8, GROUND - 0.85, p.y + nz * sd * 0.8, false));
      });
      [-1, 1].forEach((sd) => { const rl = mesh(new THREE.BoxGeometry(step * 1.08, 0.07, 0.07), M(0x8A5A30), p.x + nx * sd * 0.92, GROUND + 0.68, p.y + nz * sd * 0.92, false); rl.rotation.y = ang; layoutG.add(rl); });
      n++;
    }
    // 路燈：每隔約 9 單位一支，放在路邊
    for (let l = 5; l < ROAD_LEN[ROAD_LEN.length - 1] - 2; l += 9) {
      const i = ROAD_LEN.findIndex((v) => v >= l), p = ROAD_PTS[i], q = ROAD_PTS[Math.min(i + 1, ROAD_PTS.length - 1)];
      const dx = q.x - p.x, dz = q.y - p.y, L = Math.hypot(dx, dz) || 1, x = p.x - dz / L * 1.1, z = p.y + dx / L * 1.1;
      if (!inHex(x, z, R - GAP - 0.5)) continue;
      lampsG.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.6, 5), M(C.ink), x, GROUND + 0.8, z, false));
      lampsG.add(mesh(new THREE.SphereGeometry(0.2, 8, 6), lampMat, x, GROUND + 1.7, z, false));
    }
    // 外圈風景
    decorSpots = []; chestSig = '';
    DECOR_CELLS.forEach(([[q, r], type], i) => {
      if (UNIT_CELLS.slice(0, n).some(([a, b]) => a === q && b === r)) return;
      const [x, z] = hexXZ(q, r), before = scene.children.length;
      decorSpots.push({ x, z });
      buildDecor(type, x, z, i + 1); addFoam(x, z);
      scene.children.slice(before).forEach((o) => (o.userData.decor = true));
    });
    cells.forEach((c) => { const before = scene.children.length; addFoam(c.x, c.z); scene.children.slice(before).forEach((o) => (o.userData.decor = true)); });
  }
  // 這一點在不在某塊地上（含中央廣場）
  function inHex(x, z, rad = R - GAP) {
    const all = [{ x: 0, z: 0 }, ...cells, ...DECOR_CELLS.map(([[q, r]]) => { const [a, b] = hexXZ(q, r); return { x: a, z: b }; })];
    return all.some((c) => Math.hypot(x - c.x, z - c.z) < rad * 0.87);
  }

  // ── 單元地塊（隨進度重建）──
  let tiles = [], pickables = [];
  const tileAnim = [];
  const labelCache = {};
  function labelTex(text, dark) {
    const k = text + dark; if (labelCache[k]) return labelCache[k];
    const cv = document.createElement('canvas'); cv.width = 160; cv.height = 72;
    const g = cv.getContext('2d');
    g.fillStyle = dark ? '#1a3a1a' : '#ffffff'; g.strokeStyle = '#1a3a1a'; g.lineWidth = 7;
    g.beginPath(); g.roundRect(6, 6, 148, 60, 30); g.fill(); g.stroke();
    g.fillStyle = dark ? '#CCFF00' : '#1a3a1a'; g.font = '800 38px Syne, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, 80, 38);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return (labelCache[k] = tex);
  }
  const edgeMat = new THREE.LineBasicMaterial({ color: C.ink });
  const ringGeo = new THREE.CylinderGeometry(R - GAP - 0.25, R - GAP - 0.25, 0.06, 6, 1, true);
  function buildTiles(units) {
    tilesG.clear(); tiles = []; pickables = []; tileSway.length = 0; tileAnim.length = 0; swayList = tileSway;
    units.forEach((u, i) => {
      const c = cells[i]; if (!c) return;
      const g = new THREE.Group(); g.position.set(c.x, 0, c.z); tilesG.add(g);
      const plat = new THREE.Group(); g.add(plat);
      const state = u.locked ? 'locked' : u.full ? 'full' : u.started ? 'started' : 'fresh';
      const stateC = { full: u.faded ? C.faded : C.lime, started: C.mint, fresh: C.white, locked: C.locked }[state];
      const cap = hexTile(plat, u.locked ? C.locked : C.grass, u.locked ? C.lockedD : C.earth);
      cap.userData.unit = u.code; pickables.push(cap);
      // 地塊邊緣一圈進度色（白＝還沒開始、薄荷綠＝學習中、螢光黃＝完成）
      const ring = mesh(ringGeo, M(stateC, { side: THREE.DoubleSide }), 0, GROUND + 0.02, 0, false); ring.scale.y = 3; plat.add(ring);
      const rimE = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(R - GAP - 0.12, R - GAP - 0.12, 0.01, 6)), edgeMat); rimE.position.y = GROUND + 0.01; plat.add(rimE);
      // 房子放在離小路最遠的方位（不要擋路）
      let best = [0, 0], bestD = -1;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + Math.PI / 6, bx = c.x + Math.cos(a) * 1.5, bz = c.z + Math.sin(a) * 1.5;
        const d = Math.min(...ROAD_PTS.map((p) => Math.hypot(p.x - bx, p.y - bz)));
        if (d > bestD) { bestD = d; best = [bx - c.x, bz - c.z]; }
      }
      const house = new THREE.Group(); house.position.set(best[0], GROUND, best[1]); house.rotation.y = Math.atan2(-best[0], -best[1]) + Math.PI; plat.add(house);
      if (state === 'locked') {
        // 霧＋鎖：還沒開放
        [[0, 1.2, 0, 1.4], [1.2, 1.0, 0.6, 1], [-1.1, 1.0, -0.5, 1.1]].forEach(([a, b, d, r]) => plat.add(mesh(new THREE.IcosahedronGeometry(r, 1), M(0xF2F0EA, { transparent: true, opacity: 0.85 }), a, GROUND + b, d, false)));
        const lock = new THREE.Group(); lock.position.y = GROUND + 2.8; lock.userData.spin = true; plat.add(lock); tileAnim.push(lock);
        lock.add(mesh(new THREE.BoxGeometry(1.1, 0.85, 0.5), M(C.white), 0, 0, 0));
        lock.add(mesh(new THREE.TorusGeometry(0.36, 0.11, 6, 12, Math.PI), M(C.ink), 0, 0.42, 0));
      } else {
        // 地基＋每完成一站蓋一層樓＋屋頂（屋頂顏色＝進度色）
        house.add(mesh(new THREE.BoxGeometry(2.7, 0.3, 2.7), M(C.stone), 0, 0.15, 0));
        const FH = 0.85;
        for (let f = 0; f < u.floors; f++) {
          const y = 0.3 + f * FH + FH / 2;
          const wall = mesh(new THREE.BoxGeometry(2.2, FH, 2.2), M(f % 2 ? 0xFBF7EC : C.cream), 0, y, 0); wall.userData.unit = u.code; house.add(wall); pickables.push(wall);
          [[0, 1.11, 0], [0, -1.11, Math.PI], [1.11, 0, Math.PI / 2], [-1.11, 0, -Math.PI / 2]].forEach(([a, b, ry]) => [-0.45, 0.45].forEach((s) => {
            const w = mesh(new THREE.BoxGeometry(0.34, 0.36, 0.05), winMat, a + Math.cos(ry) * s, y + 0.04, b - Math.sin(ry) * s, false); w.rotation.y = ry; house.add(w);
          }));
          house.add(mesh(new THREE.BoxGeometry(2.3, 0.06, 2.3), M(C.ink), 0, 0.3 + (f + 1) * FH, 0, false));
        }
        const topY = 0.3 + u.floors * FH;
        if (u.floors === 0) {   // 空地：工地告示牌
          house.add(mesh(new THREE.BoxGeometry(0.1, 1.2, 0.1), M(C.wood), 0, 0.9, 0));
          house.add(mesh(new THREE.BoxGeometry(1.2, 0.7, 0.08), M(0xFFD84D), 0, 1.4, 0.06));
        } else {
          const roofC = { full: u.faded ? C.faded : C.lime, started: C.mint, fresh: C.coral }[state];
          const roof = mesh(new THREE.ConeGeometry(2.0, 1.3, 4), M(roofC), 0, topY + 0.65, 0); roof.rotation.y = Math.PI / 4; roof.userData.unit = u.code; house.add(roof); pickables.push(roof);
          house.add(mesh(new THREE.BoxGeometry(0.6, 0.75, 0.06), M(C.wood), 0, 0.68, 1.12, false));   // 門
          house.add(mesh(new THREE.BoxGeometry(0.32, 0.9, 0.32), M(0xC9A877), 0.65, topY + 0.7, -0.3));   // 煙囪
        }
        if (state === 'full') {
          house.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), M(C.ink), 0, topY + 2.0, 0));
          const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1.3, -0.3, 0, 0, -0.6, 0], 3)); fg.computeVertexNormals();
          const flag = mesh(fg, M(u.faded ? C.locked : C.lime, { side: THREE.DoubleSide }), 0.04, topY + 2.85, 0); flag.userData.flag = true; house.add(flag); tileAnim.push(flag);
        }
        // 地塊上幾棵樹、花（避開房子和路）
        for (let k = 0; k < 7; k++) {
          const [a, b] = spot(i * 31 + k, 2.2, R - 1.1), wx = c.x + a, wz = c.z + b;
          if (Math.hypot(a - best[0], b - best[1]) < 2.2 || Math.min(...ROAD_PTS.map((p) => Math.hypot(p.x - wx, p.y - wz))) < 1.4) continue;
          if (k < 3) tree(plat, TROPIC ? 'palm' : k % 2 ? 'p' : 't', a, b, 0.6 + rnd(k + i) * 0.25); else flower(plat, a, b, [0xFF9AC1, 0xFFD84D, 0xffffff, 0xFF6B57][k % 4]);
        }
      }
      const lb = new THREE.Sprite(new THREE.SpriteMaterial({ map: labelTex(u.code, u.sel), depthTest: false }));
      lb.scale.set(3.2, 1.44, 1); lb.center.set(0.5, 0); lb.renderOrder = 5;
      lb.position.set(best[0], GROUND + (u.locked ? 4.2 : 0.3 + u.floors * 0.85 + (u.full ? 3.6 : 1.8)), best[1]); plat.add(lb);
      tiles.push({ u, g, plat, x: c.x, z: c.z, door: c.door, sel: u.sel });
      plat.position.y = u.sel ? 0.45 : 0;
    });
    swayList = sway;
  }
  function tileByCode(code) { return tiles.find((t) => t.u.code === code); }
  function groundAt(x, z) {
    for (const t of tiles) if (Math.hypot(x - t.x, z - t.z) < (R - GAP) * 0.87) return GROUND + 0.04 + t.plat.position.y;
    return GROUND + 0.05;
  }
  // 角色停的位置：小路上離這塊地門口最近的點
  function standLen(t) {
    let near = 0, nd = 1e9;
    ROAD_PTS.forEach((p, i) => { const d = Math.hypot(p.x - t.door.x, p.y - t.door.z); if (d < nd) { nd = d; near = i; } });
    return ROAD_LEN[near];
  }

  // ── 天空切換鈕（試作用：現在／清晨／白天／黃昏／夜晚）──
  let skyIdx = 0;
  const skyBtn = document.createElement('button');
  skyBtn.type = 'button';
  skyBtn.style.cssText = 'position:absolute;left:10px;bottom:10px;z-index:3;border:0;border-radius:999px;padding:7px 12px;'
    + 'background:rgba(255,255,255,.9);color:#1a3a1a;font:700 12px "Noto Sans TC",system-ui,sans-serif;box-shadow:0 3px 10px rgba(0,0,0,.15)';
  const skyLabel = () => { const n = SKY_NAMES[skyIdx], en = host.lang && host.lang() === 'en'; skyBtn.textContent = '🌗 ' + (en ? n[1] : n[0]); };
  skyBtn.addEventListener('click', (e) => { e.stopPropagation(); skyIdx = (skyIdx + 1) % SKY_NAMES.length; skyHour = SKY_NAMES[skyIdx][2]; skyLabel(); applySky(); });
  if (!isNaN(urlHour)) skyIdx = -1;
  if (skyIdx >= 0) skyLabel(); else skyBtn.textContent = '🌗 ' + Math.floor(urlHour) + ':' + String(Math.round(urlHour % 1 * 60)).padStart(2, '0');
  el.appendChild(skyBtn);

  // ── 角色：學生捏的造型，做成永遠面向鏡頭的看板（含寵物）──
  const heroMat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
  const hero = new THREE.Sprite(heroMat); hero.renderOrder = 4; scene.add(hero);
  const STRIDE = 3.4;   // 走一個完整步伐（左右各一步）的距離，約 0.42 秒
  const HERO_H = 5.4, HERO_CX = 0.424, HERO_CY = 0.021;
  hero.scale.set(HERO_H * 264 / 384, HERO_H, 1); hero.center.set(HERO_CX, HERO_CY);
  let heroKey = '', heroLen = 0, heroFlip = false, walking = null;
  // 貼圖：[面右, 面左] 各一組；站著一張、走路一步切成幾格（手腳真的前後擺）。面左的圖另外畫，泡泡的字才不會反過來
  let idleTex = [null, null], walkTex = [[], []], step = -1;
  // 立體紙偶：角色圖外面加一圈白邊（像剪下來的貼紙），下方再墊一層米色當紙板厚度
  function sticker(cv) {
    const w = cv.width, h = cv.height, k = w / 264;
    const sil = (color) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, w, h); return c; };
    const edge = sil('#B9AE98'), white = sil('#ffffff');
    const out = document.createElement('canvas'); out.width = w; out.height = h; const g = out.getContext('2d');
    const ring = (img, r, dx, dy) => { for (let a = 0; a < 16; a++) g.drawImage(img, Math.cos(a * Math.PI / 8) * r + dx, Math.sin(a * Math.PI / 8) * r + dy); };
    ring(edge, 5 * k, 1.5 * k, 4.5 * k);   // 紙板厚度（往右下偏一點）
    ring(white, 5 * k, 0, 0);              // 白邊
    g.drawImage(cv, 0, 0);
    return out;
  }
  const toTex = (cv) => { const t = new THREE.CanvasTexture(sticker(cv)); t.colorSpace = THREE.SRGBColorSpace; return t; };
  // 腳下的圓形影子（自己的角色、同學分身共用一張漸層貼圖）
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(20,40,20,.55)'); gr.addColorStop(1, 'rgba(20,40,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const shadowGeo = flat(new THREE.PlaneGeometry(1, 1));
  function makeShadow(size) { const m = new THREE.Mesh(shadowGeo, new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); m.scale.set(size, 1, size * 0.6); m.renderOrder = 2; scene.add(m); return m; }
  function placeShadow(sh, sp, size) {   // 跳起來時影子變小、變淡
    const gy = groundAt(sp.position.x, sp.position.z), lift = Math.max(0, sp.position.y - gy), s = size * (1 - Math.min(0.35, lift * 0.8));
    sh.position.set(sp.position.x, gy + 0.08, sp.position.z); sh.scale.set(s, 1, s * 0.6); sh.material.opacity = 1 - Math.min(0.5, lift);
  }
  const heroShadow = makeShadow(2.6);
  // 轉身：紙偶像翻牌一樣從窄變寬（約 0.16 秒）
  const FLIP_MS = 160;
  const flipScale = (t0, now) => (t0 ? Math.min(1, 0.08 + (now - t0) / FLIP_MS) : 1);
  let heroFlipT = 0;
  async function refreshHero() {
    const k = host.heroKey(); if (k === heroKey) return; heroKey = k;
    const cv = await host.heroCanvas(); if (!cv) return;
    const old = [...idleTex, ...walkTex[0], ...walkTex[1]];
    idleTex = [toTex(cv), null]; walkTex = [[], []];
    showHero(); old.forEach((t) => t && t.dispose());
    const cvL = host.heroFlipCanvas ? await host.heroFlipCanvas() : null;
    if (k !== heroKey) return;
    if (cvL) { idleTex[1] = toTex(cvL); showHero(); }
    if (host.heroWalkFrames && !host.reduce) {
      const [r, l] = await Promise.all([host.heroWalkFrames(false), host.heroWalkFrames(true)]);
      if (k === heroKey && r.every(Boolean) && l.every(Boolean)) walkTex = [r.map(toTex), l.map(toTex)];
    }
  }
  // 依「面向、站或走、第幾格」選貼圖；沒有面左的圖時退回把面右的圖鏡像
  function showHero() {
    const side = heroFlip ? 1 : 0, w = walkTex[side];
    let t = step >= 0 && w.length ? w[step % w.length] : idleTex[side], mirror = false;
    if (!t) { t = step >= 0 && walkTex[0].length ? walkTex[0][step % walkTex[0].length] : idleTex[0]; mirror = heroFlip; }
    if (!t) return;
    t.repeat.x = mirror ? -1 : 1; t.offset.x = mirror ? 1 : 0;
    if (heroMat.map !== t) { heroMat.map = t; heroMat.needsUpdate = true; }
  }
  function setFlip(f, force) {
    if (f === heroFlip && !force) return; heroFlip = f;
    hero.center.x = f ? 1 - HERO_CX : HERO_CX; showHero();
    if (!force && !host.reduce) heroFlipT = performance.now();
  }
  function placeHero(l) { const r = roadAt(l); hero.position.x = r.x; hero.position.z = r.z; }

  // ── 多帶的寵物（2026/12/19）：第二、三隻做成小紙偶，沿著角色走過的路排成一列跟上；停下來就排在後面 ──
  // host.pets() → ['cat', 'seal']；host.petCanvas(kind) → {cv, h, fly}。舊版 index.html 沒有這兩個就什麼都不做
  const PET_K = HERO_H / 192 * 1.3, PET_GAP = 1.9;   // 角色畫布 384px＝SVG 192 單位高
  let petKey = '', petList = [];
  const trail = [];   // 角色走過的點（新的在前）
  function seedTrail() { trail.length = 0; for (let j = 0; j < 12; j++) trail.push({ x: hero.position.x - j * 0.5, z: hero.position.z + j * 0.15 }); }
  async function refreshPets() {
    if (!host.pets || !host.petCanvas) return;
    const kinds = host.pets().slice(0, 3), k = kinds.join(','); if (k === petKey) return; petKey = k;
    petList.forEach((q) => { scene.remove(q.sp); scene.remove(q.sh); if (q.sp.material.map) q.sp.material.map.dispose(); q.sp.material.dispose(); q.sh.material.dispose(); });
    petList = [];
    const outs = await Promise.all(kinds.map((x) => host.petCanvas(x)));
    if (k !== petKey) return;
    if (!trail.length) seedTrail();
    outs.forEach((o, i) => {
      if (!o) return;
      const h = o.h * PET_K, sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: toTex(o.cv), transparent: true, depthWrite: false }));
      sp.renderOrder = 4; sp.scale.set(h * o.cv.width / o.cv.height, h, 1); sp.center.set(0.5, 0.03);
      sp.position.set(hero.position.x - (i + 1) * PET_GAP, hero.position.y, hero.position.z); scene.add(sp);
      petList.push({ sp, sh: makeShadow(o.fly ? 0.9 : o.big ? 2.6 : 1.5), ss: o.fly ? 0.9 : o.big ? 2.6 : 1.5, w0: sp.scale.x, fly: o.fly, i, flip: false, mv: 0 });
    });
  }
  const petProj = new THREE.Vector3(), petRight = new THREE.Vector3();
  function tickPets(dt, now) {
    if (!petList.length) return;
    const hp = hero.position;
    if (!trail.length || Math.hypot(trail[0].x - hp.x, trail[0].z - hp.z) > 0.3) { trail.unshift({ x: hp.x, z: hp.z }); if (trail.length > 60) trail.pop(); }
    petList.forEach((q) => {
      q.sp.visible = q.sh.visible = !riding;
      if (riding) return;
      let need = (q.i + 1) * PET_GAP, px = hp.x, pz = hp.z, tx = null, tz = null;   // 沿著走過的路往回量
      for (const r of trail) { const d = Math.hypot(r.x - px, r.z - pz); if (d >= need) { const f = need / d; tx = px + (r.x - px) * f; tz = pz + (r.z - pz) * f; break; } need -= d; px = r.x; pz = r.z; }
      if (tx == null) { tx = px; tz = pz; }
      if (!walking) {   // 停下來：站到角色身邊（原本那隻寵物的外側），才不會被角色和標籤擋住
        petRight.setFromMatrixColumn(camera.matrixWorld, 0); petRight.y = 0; petRight.normalize();
        const side = (heroFlip ? -1 : 1) * (2.6 + q.i * 2.1);
        tx = hp.x + petRight.x * side; tz = hp.z + petRight.z * side;
      }
      const sp = q.sp, dx = tx - sp.position.x, dz = tz - sp.position.z, dist = Math.hypot(dx, dz);
      const before = petProj.copy(sp.position).project(camera).x;
      if (dist > 20) { sp.position.x = tx; sp.position.z = tz; }   // 角色瞬間換位置（剛打開、出海回來）
      else { const k = 1 - Math.pow(walking ? 0.004 : 0.03, dt); sp.position.x += dx * k; sp.position.z += dz * k; }
      q.mv = dist > 0.08 ? 1 : Math.max(0, q.mv - dt * 4);
      const after = petProj.copy(sp.position).project(camera).x;
      const flip = Math.abs(after - before) > 0.0004 ? after < before : (q.mv ? q.flip : heroFlip);
      if (flip !== q.flip) { q.flip = flip; const t = sp.material.map; t.repeat.x = flip ? -1 : 1; t.offset.x = flip ? 1 : 0; }
      const gy = groundAt(sp.position.x, sp.position.z), hop = host.reduce ? 0 : Math.abs(Math.sin(now / 85 + q.i * 1.7)) * 0.4 * q.mv;
      sp.position.y = gy + hop + (q.fly ? 1.7 + (host.reduce ? 0 : Math.sin(now / 320 + q.i) * 0.25) : 0);
      placeShadow(q.sh, sp, q.ss);
    });
  }

  // ── 同學分身：在他最後去的單元附近沿小路散步（走一段、停一下）；手腳一樣會擺 ──
  const MATE_STEPS = 4, MATE_H = HERO_H * 0.82;
  const matesG = new THREE.Group(); scene.add(matesG);
  let mateList = [], matesKey = '';
  async function refreshMates() {
    const list = host.mates ? host.mates() : [];
    const k = JSON.stringify(list.map((m) => [m.key, m.at, m.look, m.tags])); if (k === matesKey) { placeMateHomes(); return; } matesKey = k;
    mateList.forEach((m) => { m.tex.forEach((side) => side.forEach((t) => t && t.dispose())); m.sp.material.dispose(); matesG.remove(m.sp); scene.remove(m.sh); m.sh.material.dispose(); });
    mateList = [];
    for (const [i, m] of list.entries()) {
      const mat = new THREE.SpriteMaterial({ transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mat); sp.renderOrder = 3; sp.userData.mate = m.key;
      sp.scale.set(MATE_H * 264 / 384, MATE_H, 1); sp.center.set(HERO_CX, HERO_CY);
      const sh = makeShadow(2.1);
      matesG.add(sp);
      const w = { key: m.key, at: m.at, i, sp, sh, ft: 0, tex: [[], []], home: 0, l: 0, to: 0, pause: 800 + i * 900, left: i % 2 === 0, moving: false, dist: 0 };
      mateList.push(w);
      // 先畫站著的兩張（面右、面左），走路的格子之後再補
      const [r0, l0] = await Promise.all([host.mateCanvas(m, null, false), host.mateCanvas(m, null, true)]);
      if (k !== matesKey) return;
      w.tex[0][0] = r0 && toTex(r0); w.tex[1][0] = l0 && toTex(l0);
      if (!host.reduce) {
        const fr = await Promise.all([false, true].flatMap((f) => Array.from({ length: MATE_STEPS }, (_, j) => host.mateCanvas(m, j / MATE_STEPS, f))));
        if (k !== matesKey) return;
        for (let j = 0; j < MATE_STEPS; j++) { w.tex[0][1 + j] = fr[j] && toTex(fr[j]); w.tex[1][1 + j] = fr[MATE_STEPS + j] && toTex(fr[MATE_STEPS + j]); }
      }
      showMate(w);
    }
    placeMateHomes();
  }
  function placeMateHomes() {
    mateList.forEach((w) => {
      const t = tileByCode(w.at) || tiles.find((x) => !x.u.locked); if (!t) return;
      const base = standLen(t), total = ROAD_LEN[ROAD_LEN.length - 1] || 1;
      const home = Math.max(0.5, Math.min(total - 0.5, base + (w.i % 2 ? 1 : -1) * (2.2 + (w.i % 3) * 1.3)));
      if (Math.abs(home - w.home) > 0.01) { w.home = home; w.l = home; w.to = home; placeMate(w); }
    });
  }
  function placeMate(w) { const r = roadAt(w.l); w.sp.position.set(r.x, groundAt(r.x, r.z), r.z); }
  function showMate(w) {
    const side = w.left ? 1 : 0, set = w.tex[side];
    const t = (w.moving && set[1 + (Math.floor(w.dist / (STRIDE * 0.8) * MATE_STEPS) % MATE_STEPS)]) || set[0] || w.tex[0][0];
    if (t && w.sp.material.map !== t) { w.sp.material.map = t; w.sp.material.needsUpdate = true; }
  }
  function tickMates(dtMs) {
    mateList.forEach((w) => {
      if (!w.sp.material.map) return;
      if (w.pause > 0) { w.pause -= dtMs; if (w.moving) { w.moving = false; showMate(w); } return; }
      if (Math.abs(w.to - w.l) < 0.05) { w.to = w.home + (Math.random() * 2 - 1) * 2.6; w.pause = 1200 + Math.random() * 2800; w.moving = false; showMate(w); return; }
      const dir = Math.sign(w.to - w.l), d = Math.min(Math.abs(w.to - w.l), dtMs / 1000 * 2.2);   // 慢慢散步（主角的 1/4 速度）
      const before = proj.copy(w.sp.position).project(camera).x;
      w.l += dir * d; w.dist += d; w.moving = true; placeMate(w);
      const after = proj.copy(w.sp.position).project(camera).x;
      if (Math.abs(after - before) > 0.0002) { const lf = after < before; if (lf !== w.left) { w.left = lf; w.sp.center.x = lf ? 1 - HERO_CX : HERO_CX; w.ft = performance.now(); } }
      showMate(w);
    });
  }

  // ── 視角 ──
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 16, maxDistance: 130, maxPolarAngle: 1.32, minPolarAngle: 0.02, rotateSpeed: 0.7, zoomSpeed: 0.9 });
  // eye＝平視：鏡頭降到角色身後、看著角色（像在島上散步）
  const VIEWS = { bird: { polar: 0.9, az: 0.18, dist: 92 }, top: { polar: 0.03, az: 0, dist: 82 }, low: { polar: 1.22, az: 0.6, dist: 60 }, eye: { polar: 1.18, dist: 20, hero: true } };
  const FOLLOW = { polar: 1.02, dist: 26 };   // 走路時的跟隨鏡頭
  const fitK = () => Math.max(1, 1.05 / camera.aspect);
  const heroTarget = () => new THREE.Vector3(hero.position.x, hero.position.y + 2.2, hero.position.z);
  let fly = null, follow = false, view = 'bird';
  function setView(name, instant) {
    const v = VIEWS[name] || VIEWS.bird; view = VIEWS[name] ? name : 'bird';
    const toT = v.hero ? heroTarget() : new THREE.Vector3();
    const az = v.az != null ? v.az : new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)).theta;   // 平視：保留目前的方向
    const to = toT.clone().add(new THREE.Vector3().setFromSpherical(new THREE.Spherical(v.dist * (v.hero ? 1 : fitK()), v.polar, az)));
    follow = false;
    if (instant) { camera.position.copy(to); controls.target.copy(toT); fly = null; return; }
    fly = { t0: performance.now(), dur: 900, fromP: camera.position.clone(), toP: to, fromT: controls.target.clone(), toT };
  }
  function focus(t) {
    const off = camera.position.clone().sub(controls.target); off.setLength(Math.min(off.length(), 40 * fitK()));
    const target = new THREE.Vector3(t.x, GROUND, t.z);
    fly = { t0: performance.now(), dur: 800, fromP: camera.position.clone(), toP: target.clone().add(off), fromT: controls.target.clone(), toT: target };
  }
  function resize() {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
    camera.aspect = w / h; camera.updateProjectionMatrix();
    controls.maxDistance = 130 * fitK(); scene.fog.near = 135 * fitK(); scene.fog.far = 240 * fitK();
  }
  const ro = new ResizeObserver(resize); ro.observe(el);
  controls.addEventListener('start', () => { fly = null; });

  // ── 走路路線：黃色圓點沿小路排到目的地，走過的點消失；終點一支倒立的旗標上下浮動 ──
  const routeG = new THREE.Group(); scene.add(routeG);

  // ── 遠方海上的其他級數島（window.archipelago.world()）：看得到、還過不去；點了交給群島處理 ──
  const worldG = new THREE.Group(); scene.add(worldG);
  let worldPick = [], worldSig = '';
  const WORLD_R = 50, BIG = 9.5, WORLD_K = 0.72;   // 離主島多遠、小島大小、整體縮小比例
  function worldLabel(text) {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 112; const g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.strokeStyle = '#1a3a1a'; g.lineWidth = 8; g.beginPath(); g.roundRect(8, 8, 496, 96, 48); g.fill(); g.stroke();
    g.fillStyle = '#1a3a1a'; g.font = '800 44px "Noto Sans TC", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 60, 460);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, fog: false, transparent: true })); sp.scale.set(24, 5.25, 1); sp.center.set(0.5, 0); return sp;
  }
  // 沒接群島的島（測試島）：放幾座示範島，交通工具才有地方試
  const DEMO_ARCH = {
    world: () => [{ id: 'd5', lv: 5, theme: 'meadow', name: '綠野春天島' }, { id: 'd6', lv: 6, theme: 'autumn', name: '秋楓城堡島' }, { lv: 7, ghost: true }, { lv: 8, ghost: true }, { id: 'd11', lv: 11, theme: 'tropical', name: '火山椰林島' }],
    tap: () => window.toast && window.toast('🔒 測試島只能靠近看看，不能上岸'),
    ghostTap: (lv) => window.toast && window.toast(`☁️ Level ${lv} 的島還藏在海霧裡，即將開放！`),
  };
  const ARCH = () => (window.archipelago && window.archipelago.world ? window.archipelago : DEMO_ARCH);
  function buildWorld() {
    const arch = ARCH();
    const list = arch.world().filter((w) => !w.here), sig = JSON.stringify(list) + (host.lang ? host.lang() : '');
    if (sig === worldSig) return; worldSig = sig;
    worldG.traverse((o) => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); worldG.clear(); worldPick = [];
    const add = (g, m, key) => { m.castShadow = false; m.userData.world = key; g.add(m); worldPick.push(m); return m; };
    list.forEach((w, i) => {
      // 低級數在左後方、高級數在右後方，繞著後半圈排
      const a = (-152 + (list.length > 1 ? i * 124 / (list.length - 1) : 62)) * Math.PI / 180;
      const g = new THREE.Group(); g.position.set(Math.cos(a) * WORLD_R, 0, Math.sin(a) * WORLD_R); g.scale.setScalar(WORLD_K); worldG.add(g);
      const key = w.ghost ? 'g' + w.lv : w.id;
      g.userData = { key, w };
      if (w.ghost) {   // 還沒建的級數：灰色小島罩著霧
        add(g, mesh(new THREE.CylinderGeometry(BIG * 0.7, BIG * 0.75, 1.2, 6), M(0xD9D4C8), 0, 0.1, 0, false), key);
        [[0, 2.2, 0, 3.6], [3.2, 1.8, 1.4, 2.6], [-3, 1.9, -1.2, 2.8], [0.6, 3.6, -1.6, 2.2]].forEach(([x, y, z, r]) => add(g, mesh(new THREE.IcosahedronGeometry(r, 1), M(0xF2F0EA, { transparent: true, opacity: 0.9 }), x, y, z, false), key));
      } else {
        const col = { meadow: [0x9BD06E, 0xF1E3BE], autumn: [0xE6C77E, 0xF3E2C4], tropical: [0x9FD27C, 0xFFEFC8], future: [0xB9ECE4, 0xDDE6F2], aurora: [0xF4FAFF, 0xDCEEFA] }[w.theme] || [0x9BD06E, 0xF1E3BE];
        add(g, mesh(new THREE.CylinderGeometry(BIG + 1.2, BIG + 1.8, 0.6, 6), M(col[1]), 0, -0.3, 0, false), key);
        add(g, mesh(new THREE.CylinderGeometry(BIG, BIG + 0.4, 1.6, 6), M(0xC9A877), 0, 0.2, 0, false), key);
        add(g, mesh(new THREE.CylinderGeometry(BIG - 0.2, BIG, 0.4, 6), M(col[0]), 0, 1.1, 0, false), key);
        const blob = (x, z, r, c) => { add(g, mesh(new THREE.CylinderGeometry(0.3, 0.4, 1.6, 5), M(0x8B5A2B), x, 2.0, z, false), key); add(g, mesh(new THREE.IcosahedronGeometry(r, 0), M(c), x, 3.6, z, false), key); };
        if (w.theme === 'autumn') {   // 城堡＋楓樹
          add(g, mesh(new THREE.BoxGeometry(6, 3, 3), M(0xE9E1F2), 0, 2.8, -1, false), key);
          [-3.4, 3.4].forEach((x) => { add(g, mesh(new THREE.CylinderGeometry(1, 1.1, 5, 8), M(0xD9CDEB), x, 3.8, -1, false), key); add(g, mesh(new THREE.ConeGeometry(1.4, 2.2, 8), M(0x8E6FC4), x, 7.4, -1, false), key); });
          add(g, mesh(new THREE.ConeGeometry(1.6, 2.8, 8), M(0xE8833A), 0, 5.7, -1, false), key);
          blob(-5, 3.5, 1.7, 0xE8833A); blob(4.6, 4, 1.5, 0xD9532B); blob(0, 5.5, 1.4, 0xF2B24A);
        } else if (w.theme === 'aurora') {   // 冰峰＋冰屋＋雪松
          [[0.5, -1.8, 4, 9, 0x9CC4E4], [-3.6, 0.2, 2.4, 5, 0xA9CDEE]].forEach(([x, z, r, h, c]) => { add(g, mesh(new THREE.ConeGeometry(r, h, 5), M(c), x, 1.3 + h / 2, z, false), key); add(g, mesh(new THREE.ConeGeometry(r * 0.42, h * 0.4, 5), M(0xffffff), x, 1.36 + h * 0.8, z, false), key); });
          add(g, mesh(new THREE.SphereGeometry(2.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), M(0xEAF5FD), 3.6, 1.3, 3.2, false), key);
          add(g, mesh(new THREE.BoxGeometry(1, 1.1, 0.2), M(0xFFD27A, { emissive: 0xFFD27A, emissiveIntensity: 0.4 }), 3.6, 1.8, 5.35, false), key);
          [[-5.2, 3.6], [-1.6, 5.4]].forEach(([x, z]) => { add(g, mesh(new THREE.ConeGeometry(1.5, 3.6, 7), M(0x3E8C86), x, 3.3, z, false), key); add(g, mesh(new THREE.ConeGeometry(0.8, 1.8, 7), M(0xffffff), x, 4.4, z, false), key); });
        } else if (w.theme === 'future') {   // 玻璃大樓＋圓頂＋霓虹樹
          add(g, mesh(new THREE.BoxGeometry(2.4, 10, 2.4), M(0x7FB2FF, { transparent: true, opacity: 0.8, emissive: 0x7FB2FF, emissiveIntensity: 0.2 }), -1, 6.2, -1.5, false), key);
          add(g, mesh(new THREE.BoxGeometry(1.8, 6.5, 1.8), M(0x4ECDC4, { transparent: true, opacity: 0.8, emissive: 0x4ECDC4, emissiveIntensity: 0.2 }), 2, 4.4, -1, false), key);
          const rg = add(g, mesh(new THREE.TorusGeometry(1.9, 0.15, 6, 20), M(0xCCFF00, { emissive: 0xCCFF00, emissiveIntensity: 0.6 }), -1, 11.4, -1.5, false), key); rg.rotation.x = Math.PI / 2;
          add(g, mesh(new THREE.SphereGeometry(3, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M(0x4ECDC4, { transparent: true, opacity: 0.55 }), 3.5, 1.3, 3.5, false), key);
          [[-5.5, 2.5, 0xCCFF00], [-2, 5.6, 0x4ECDC4]].forEach(([x, z, c]) => { add(g, mesh(new THREE.CylinderGeometry(0.2, 0.3, 1.8, 5), M(0xC9D3E2), x, 2.1, z, false), key); add(g, mesh(new THREE.OctahedronGeometry(1.3, 0), M(c, { emissive: c, emissiveIntensity: 0.4 }), x, 3.7, z, false), key); });
        } else if (w.theme === 'tropical') {   // 火山＋椰樹
          add(g, mesh(new THREE.CylinderGeometry(1.6, 5.2, 7, 8), M(0x8A6A58), 0.5, 4.8, -1.5, false), key);
          add(g, mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.6, 8), M(0xFF6B2C, { emissive: 0xFF4A00, emissiveIntensity: 0.6 }), 0.5, 8.3, -1.5, false), key);
          const sm = add(g, mesh(new THREE.IcosahedronGeometry(1.3, 0), M(0xE8E4DE, { transparent: true, opacity: 0.85 }), 0.9, 10.2, -1.5, false), key); bobbers.push({ g: sm, y: 10.2, p: i });
          blob(-5.5, 2.5, 1.5, 0x4FAE5C); blob(5.2, 3.6, 1.4, 0x7ACB6A); blob(-2, 5.6, 1.3, 0x4FAE5C);
        } else {   // 綠野：雪山＋樹
          add(g, mesh(new THREE.ConeGeometry(4.2, 8, 6), M(0x7FA67C), 0.5, 5.3, -1.5, false), key);
          add(g, mesh(new THREE.ConeGeometry(1.6, 3, 6), M(0xffffff), 0.5, 7.9, -1.5, false), key);
          blob(-5.5, 2.5, 1.7, 0x5FB35A); blob(5.2, 3.6, 1.5, 0x86CF6E); blob(-2, 5.6, 1.4, 0x3E9150);
        }
      }
      const lb = worldLabel((w.ghost ? '☁️ ' : w.ok ? '⛵ ' : '🔒 ') + (w.tag || 'Lv' + w.lv) + (w.ghost ? '' : ' ' + w.name));
      lb.position.set(0, w.ghost ? 6.5 : 12.5, 0); lb.renderOrder = 5; lb.userData.world = key; g.add(lb); worldPick.push(lb);
    });
  }

  // ── 每週神秘寶箱：放在風景小島朝島中心的沙灘上；點了交給 host.chestTap ──
  const chestG = new THREE.Group(); scene.add(chestG);
  let chestPick = [], chestSig = '';
  function buildChests(list) {
    const sig = JSON.stringify(list.map((c) => [c.i, c.x, c.y, c.tried])) + decorSpots.length; if (sig === chestSig) return; chestSig = sig;
    chestG.clear(); chestPick = [];
    const used = new Set();
    list.forEach((c) => {
      if (!decorSpots.length) return;
      let k = Math.abs(Math.round(c.x * 0.37 + c.y * 0.11 + c.i * 5)) % decorSpots.length;   // 同一週、同一個學生位置固定（2D 座標本來就依週＋學生 ID 挑）
      while (used.has(k) && used.size < decorSpots.length) k = (k + 1) % decorSpots.length; used.add(k);
      const d = decorSpots[k], a = Math.atan2(-d.z, -d.x) + (rnd(c.i + c.x) - 0.5) * 0.8;   // 朝島中心那一側的沙灘（2026/12/14：原本朝外，手機直式會被切掉）
      const g = new THREE.Group(); g.position.set(d.x + Math.cos(a) * (R - GAP + 0.6), -0.05, d.z + Math.sin(a) * (R - GAP + 0.6)); g.rotation.y = -a + Math.PI / 2;
      const box = new THREE.Group(); box.scale.setScalar(1.4); g.add(box);
      box.add(mesh(new THREE.BoxGeometry(1.5, 0.9, 1.0), M(0xB9773A), 0, 0.45, 0));
      box.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.5, 8, 1, false, 0, Math.PI), M(0xE09A4A), 0, 0.9, 0).rotateZ(Math.PI / 2));
      box.add(mesh(new THREE.BoxGeometry(0.34, 0.42, 0.08), M(0xFFD84D), 0, 0.7, 0.52, false));
      [-0.55, 0.55].forEach((bx) => box.add(mesh(new THREE.BoxGeometry(0.12, 0.92, 1.04), M(0x6B4423), bx, 0.46, 0, false)));
      if (!c.tried) {
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.9, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xFFD84D, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
        beam.position.y = 3.5; g.add(beam); beam.userData.chest = c.i; chestPick.push(beam);
      }
      box.children.forEach((m) => { m.userData.chest = c.i; chestPick.push(m); });
      g.userData = { box, tried: c.tried, p: c.i * 1.7 };
      if (c.tried) box.scale.setScalar(1.2);
      chestG.add(g);
    });
  }
  // ── 國中星艦：host.ship() 有回傳才出現，飄在島的右前方上空；點了交給 host.shipTap ──
  const shipG = new THREE.Group(); shipG.visible = false; scene.add(shipG);
  const SHIP_AT = { a: -32 * Math.PI / 180, r: 25, y: 13 };   // 島的右後方上空（不擋住格子）
  let shipPick = [], shipBody = null, shipLights = [], shipBeam = null, shipLabel = '';
  function buildShip(info) {
    shipG.visible = !!info; if (!info) return;
    const label = '🛸 ' + (info.label || '國中星艦');
    if (shipBody && label === shipLabel) return;
    shipLabel = label; shipG.traverse((o) => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); shipG.clear(); shipPick = []; shipLights = [];
    shipG.position.set(Math.cos(SHIP_AT.a) * SHIP_AT.r, SHIP_AT.y, Math.sin(SHIP_AT.a) * SHIP_AT.r);
    const body = new THREE.Group(); body.scale.setScalar(1.0); shipG.add(body); shipBody = body;
    const metal = new THREE.MeshStandardMaterial({ color: 0xdfe7f2, metalness: 0.7, roughness: 0.3 });
    const prof = [[0, -0.9], [1.6, -0.85], [3.4, -0.45], [4.6, 0], [3.6, 0.35], [2.2, 0.6], [0, 0.7]].map(([x, y]) => new THREE.Vector2(x, y));
    const add = (m) => { m.castShadow = false; body.add(m); shipPick.push(m); return m; };
    add(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), metal));
    add(mesh(new THREE.CylinderGeometry(1.5, 1.1, 0.4, 24), M(0x2a3550), 0, -0.95, 0, false));
    const dome = add(new THREE.Mesh(new THREE.SphereGeometry(1.9, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0x7ff0e6, transparent: true, opacity: 0.6, roughness: 0.05, emissive: 0x1d6f6a, emissiveIntensity: 0.5 })));
    dome.position.y = 0.6;
    const ring = add(new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.14, 10, 56), new THREE.MeshBasicMaterial({ color: 0x4ECDC4 })));
    ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, l = add(new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xCCFF00 })));
      l.position.set(Math.cos(a) * 3.7, 0.28, Math.sin(a) * 3.7); shipLights.push(l);
    }
    // 底下一道光束：提示「可以上去」
    shipBeam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.6, SHIP_AT.y - 1, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x9ffcf5, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    shipBeam.position.y = -(SHIP_AT.y - 1) / 2 - 1.1; shipG.add(shipBeam); shipPick.push(shipBeam);
    const lb = worldLabel(label); lb.scale.set(17, 3.7, 1); lb.position.set(0, 2.6, 0); shipG.add(lb); shipPick.push(lb);
  }
  const dotGeo = new THREE.SphereGeometry(0.2, 8, 6), dotMat = new THREE.MeshBasicMaterial({ color: 0xFFC93D });
  const pinMat = new THREE.MeshLambertMaterial({ color: 0xFFC93D, emissive: 0xFFA800, emissiveIntensity: 0.5 });
  let routeEnd = null;
  function drawRoute(from, to) {
    clearRoute();
    const dir = Math.sign(to - from), n = Math.floor(Math.abs(to - from) / 0.9);
    for (let k = 1; k < n; k++) {
      const l = from + dir * k * 0.9, r = roadAt(l), d = new THREE.Mesh(dotGeo, dotMat);
      d.position.set(r.x, GROUND + 0.22, r.z); d.userData.l = l; routeG.add(d);
    }
    const e = roadAt(to);
    routeEnd = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 12), pinMat);
    routeEnd.rotation.x = Math.PI; routeEnd.position.set(e.x, groundAt(e.x, e.z) + 5.6, e.z); routeEnd.userData.y = routeEnd.position.y;
    routeG.add(routeEnd);
  }
  function clearRoute() { routeG.clear(); routeEnd = null; }

  // ── 走路提示（點一下直接抵達）──
  const pill = document.createElement('button');
  pill.type = 'button'; pill.className = 'i3d-pill'; pill.hidden = true;
  pill.style.cssText = 'position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:3;border:0;border-radius:999px;padding:8px 14px;'
    + 'background:#1a3a1a;color:#fff;font:700 13px "Noto Sans TC",system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.18);white-space:nowrap';
  pill.addEventListener('click', (e) => { e.stopPropagation(); if (walking) walking.skip = true; if (riding && riding.phase === 'go') riding.skip = true; });
  el.appendChild(pill);

  // ── 交通工具：點遠方的島 → 跳上交通工具出海；能去的島就上岸（換網址），不能去的靠近看看再回來 ──
  // host.ride() 回傳學生選的交通工具（商店買的）；預設小舟
  const RIDES = {
    boat:    { sc: 1.4, dur: 13, air: 0,  speed: 9,  seat: 0.55, zh: '小舟', icon: '🛶' },
    jetski:  { sc: 1.5, dur: 9, air: 0,  speed: 17, seat: 0.95, zh: '水上摩托車', icon: '🌊' },
    whale:   { sc: 1.25, dur: 11, air: 0,  speed: 12, seat: 1.75, zh: '鯨魚', icon: '🐋' },
    glider:  { sc: 1, dur: 11, air: 8,  speed: 11, seat: 0,    zh: '飛行傘', icon: '🪂' },
    balloon: { sc: 1, dur: 13, air: 10, speed: 8,  seat: 0.2, zh: '熱氣球', icon: '🎈' },
    plane:   { sc: 1.4, dur: 8, air: 11, speed: 20, seat: 0.8,  zh: '飛機', icon: '✈️' },
    dragon:  { sc: 1.3, dur: 9, air: 10, speed: 18, seat: 1.05, zh: '飛龍', icon: '🐉',
      evo: [null, { zh: '火焰龍', icon: '🔥' }, { zh: '黃金神龍', icon: '✨', sc: 1.6, dur: 7.5, speed: 24 }] },   // 進化（2026/12/30）：dragon@2、dragon@3
    rocket:  { sc: 1.4, dur: 6.5, air: 16, speed: 30, seat: 0.8,  zh: '火箭太空梭', icon: '🚀' },
  };
  const rideG = new THREE.Group(); rideG.visible = false; scene.add(rideG);
  let rideKind = '', rideAnim = [], riding = null;
  const rideOf = (key) => {   // 'dragon@3' → { kind: 'dragon', lv: 3, R: 合併進化數值後的設定 }
    const [k, n] = String(key || '').split('@'), kind = RIDES[k] ? k : 'boat', base = RIDES[kind];
    const lv = base.evo && base.evo[(+n || 1) - 1] ? +n : 1;
    return { kind, lv, R: lv > 1 ? { ...base, ...base.evo[lv - 1] } : base };
  };
  function buildRide(kind, lv = 1) {   // 模型朝 +x；原點＝水面／角色腳下
    if (kind + '@' + lv === rideKind) return; rideKind = kind + '@' + lv; rideG.clear(); rideAnim = []; rideG.scale.setScalar(rideOf(kind + '@' + lv).R.sc);
    const g = rideG, A = (m) => { m.castShadow = false; g.add(m); return m; };
    const along = (geo) => { geo.rotateZ(-Math.PI / 2); return geo; };   // 圓柱／圓錐改成朝 +x
    const rod = (a, b, r, c) => {   // 兩點之間的細桿（繩子）
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, va.distanceTo(vb), 4), M(c));
      m.position.copy(va).add(vb).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); return m;
    };
    if (kind === 'boat') {
      A(mesh(new THREE.BoxGeometry(3.2, 0.7, 1.5), M(0xB07A45), 0, 0.2, 0, false));
      A(mesh(along(new THREE.ConeGeometry(0.75, 1.3, 4)), M(0xB07A45), 2.2, 0.2, 0, false)).rotation.x = Math.PI / 4;
      A(mesh(new THREE.BoxGeometry(3.3, 0.12, 1.62), M(0x7A4A26), 0, 0.58, 0, false));
      A(mesh(new THREE.BoxGeometry(0.5, 0.12, 1.4), M(0xE6D7B5), -0.7, 0.62, 0, false));
      [-1, 1].forEach((sd) => { const o = A(mesh(new THREE.BoxGeometry(0.12, 0.08, 2.2), M(0xE6D7B5), 0.4, 0.5, sd * 1.5, false)); o.userData.sd = sd; rideAnim.push((t) => (o.rotation.y = Math.sin(t * 4) * 0.5 * sd)); });
    } else if (kind === 'jetski') {
      A(mesh(new THREE.BoxGeometry(2.8, 0.7, 1.1), M(C.mint), 0, 0.3, 0, false));
      A(mesh(along(new THREE.ConeGeometry(0.6, 1.2, 4)), M(C.lime), 1.9, 0.35, 0, false)).rotation.x = Math.PI / 4;
      A(mesh(new THREE.BoxGeometry(1.3, 0.3, 0.7), M(C.ink), -0.4, 0.8, 0, false));
      A(mesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), M(C.ink), 0.8, 0.95, 0, false)); A(mesh(new THREE.BoxGeometry(0.12, 0.12, 1.1), M(C.ink), 0.8, 1.3, 0, false));
      [0, 1, 2].forEach((i) => { const sp = A(mesh(new THREE.IcosahedronGeometry(0.4 - i * 0.08, 0), M(0xffffff, { transparent: true, opacity: 0.85 }), -1.9 - i * 0.6, 0.3, 0, false)); rideAnim.push((t) => (sp.position.y = 0.3 + Math.abs(Math.sin(t * 9 + i)) * 0.6)); });
    } else if (kind === 'whale') {
      const b = A(mesh(new THREE.SphereGeometry(1.5, 12, 8), M(0x4A7FD0), 0, 0.3, 0, false)); b.scale.set(2, 1, 1.15);
      const be = A(mesh(new THREE.SphereGeometry(1.4, 12, 8), M(0xDCEBFA), 0.2, -0.05, 0, false)); be.scale.set(1.9, 0.85, 1.05);
      const tail = new THREE.Group(); tail.position.set(-2.9, 0.5, 0); g.add(tail);
      [-1, 1].forEach((sd) => { const f = mesh(along(new THREE.ConeGeometry(0.5, 1.5, 4)), M(0x4A7FD0), -0.5, 0.3, sd * 0.55, false); f.rotation.y = sd * 0.6; f.castShadow = false; tail.add(f); });
      rideAnim.push((t) => (tail.rotation.z = Math.sin(t * 3) * 0.3));
      [-1, 1].forEach((sd) => { A(mesh(new THREE.SphereGeometry(0.14, 6, 5), M(C.ink), 2.3, 0.6, sd * 0.95, false)); A(mesh(new THREE.BoxGeometry(0.9, 0.12, 0.5), M(0x3E6DB8), 0.6, -0.2, sd * 1.7, false)); });
      [0, 1, 2].forEach((i) => { const sp = A(mesh(new THREE.IcosahedronGeometry(0.22, 0), M(0xBDEFF5), 1.6 + (i - 1) * 0.3, 2, 0, false)); rideAnim.push((t) => (sp.position.y = 1.9 + ((t * 1.6 + i * 0.33) % 1) * 1.6)); });
    } else if (kind === 'glider') {   // 傘在頭上（角色高 5.4），橫跨左右
      const shell = (r, len, c) => { const ge = new THREE.CylinderGeometry(r, r, len, 14, 1, true, 0, Math.PI); ge.rotateZ(Math.PI / 2); const m = new THREE.Mesh(ge, M(c, { side: THREE.DoubleSide })); m.scale.y = 0.5; m.position.y = 6.6; g.add(m); return m; };
      shell(3.6, 2.6, C.coral); shell(3.64, 0.7, C.lime);
      [-1, 1].forEach((sd) => [-0.9, 0.9].forEach((dx) => A(rod([0, 3.4, sd * 0.7], [dx, 6.7, sd * 3.5], 0.03, C.ink))));
      rideAnim.push((t) => (g.rotation.x = Math.sin(t * 1.5) * 0.06));
    } else if (kind === 'balloon') {
      A(mesh(new THREE.SphereGeometry(3.3, 12, 10), M(C.coral), 0, 10.2, 0, false));
      [0, 1, 2, 3].forEach((i) => A(mesh(new THREE.SphereGeometry(3.35, 4, 10, i * Math.PI / 2, Math.PI / 4), M(i % 2 ? C.lime : 0xffffff), 0, 10.2, 0, false)));
      A(mesh(new THREE.CylinderGeometry(1.1, 2.4, 1.8, 10, 1, true), M(C.coral, { side: THREE.DoubleSide }), 0, 6.9, 0, false));
      A(mesh(new THREE.BoxGeometry(2.6, 1.3, 2.2), M(C.wood), 0, 0.65, 0, false)); A(mesh(new THREE.BoxGeometry(2.75, 0.16, 2.35), M(0x7A4A26), 0, 1.32, 0, false));
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => A(rod([a * 1.25, 1.3, b * 1.05], [a * 1.0, 6.1, b * 1.0], 0.035, C.ink)));
      const fl = A(mesh(new THREE.ConeGeometry(0.35, 0.8, 6), lampMat, 0, 6.3, 0, false)); rideAnim.push((t) => fl.scale.setScalar(1 + Math.sin(t * 12) * 0.2));
    } else if (kind === 'plane') {
      A(mesh(along(new THREE.CylinderGeometry(0.6, 0.45, 3.8, 10)), M(0xffffff), 0, 0.3, 0, false));
      A(mesh(along(new THREE.ConeGeometry(0.6, 0.8, 10)), M(C.coral), 2.3, 0.3, 0, false));
      A(mesh(new THREE.BoxGeometry(1.3, 0.14, 6), M(C.coral), 0.3, 0.3, 0, false));
      A(mesh(new THREE.BoxGeometry(0.8, 0.12, 2.2), M(C.coral), -1.7, 0.4, 0, false)); A(mesh(new THREE.BoxGeometry(0.8, 1.0, 0.12), M(C.lime), -1.7, 0.9, 0, false));
      const pr = A(mesh(new THREE.BoxGeometry(0.08, 2.2, 0.22), M(C.ink), 2.75, 0.3, 0, false)); rideAnim.push((t) => (pr.rotation.x = t * 30));
      [-1, 1].forEach((sd) => A(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 8), M(C.ink), 0.6, -0.5, sd * 0.8, false)).rotation.x = Math.PI / 2);
    } else if (kind === 'dragon') {   // v2（2026/12/30）：孩子說舊版像長翅膀的毛毛蟲 → 長脖子、龍頭、蝙蝠翼、四隻腳、箭頭尾巴
      const PAL = [[0x3FA45E, 0x2E7D47, 0xE3F2A6, 0xFFF1C9, 0xFFB547, 0xFF9F43, 0xC4561E],   // Lv1 飛龍
        [0xD9443A, 0xA8302A, 0xFFD9A0, 0xFFD84D, 0xFFD84D, 0xFF7A1F, 0x7A1E12],                     // Lv2 火焰龍
        [0xF5C542, 0xD9A21E, 0xFFF4C2, 0xFFFFFF, 0xFFFFFF, 0xFFF1A8, 0xD9A21E]][lv - 1];          // Lv3 黃金神龍
      const [GC, GD, BELLY, HORN, SPIKE, WING, BONE] = PAL;
      const seg = (a, b, r1, r2, c) => {   // 兩點之間、兩端粗細不同的一節（脖子、尾巴、腳）
        const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, va.distanceTo(vb), 10), M(c));
        m.position.copy(va).add(vb).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); return m;
      };
      const body = A(mesh(new THREE.SphereGeometry(1, 16, 12), M(GC), 0, 0.25, 0, false)); body.scale.set(1.75, 0.8, 0.85);
      const belly = A(mesh(new THREE.SphereGeometry(1, 14, 10), M(BELLY), 0.1, 0.02, 0, false)); belly.scale.set(1.5, 0.62, 0.72);
      // 脖子往前上方彎，頭朝前
      A(seg([1.3, 0.55, 0], [2.0, 1.25, 0], 0.55, 0.42, GC)); A(seg([2.0, 1.25, 0], [2.45, 1.95, 0], 0.42, 0.34, GC));
      const head = new THREE.Group(); head.position.set(2.6, 2.1, 0); g.add(head);
      const skull = mesh(new THREE.SphereGeometry(0.5, 12, 10), M(GC), 0, 0, 0, false); skull.scale.set(1.15, 0.9, 0.95); head.add(skull);
      const snout = mesh(new THREE.BoxGeometry(0.85, 0.36, 0.5), M(GC), 0.62, -0.1, 0, false); head.add(snout);
      const jaw = mesh(new THREE.BoxGeometry(0.75, 0.14, 0.44), M(BELLY), 0.55, -0.32, 0, false); head.add(jaw);
      [-1, 1].forEach((sd) => {
        head.add(mesh(new THREE.SphereGeometry(0.05, 6, 5), M(C.ink), 1.02, -0.02, sd * 0.13, false));            // 鼻孔
        head.add(mesh(new THREE.SphereGeometry(0.13, 8, 6), M(0xFFD84D), 0.25, 0.14, sd * 0.4, false));          // 眼睛
        head.add(mesh(new THREE.SphereGeometry(0.065, 6, 5), M(C.ink), 0.32, 0.15, sd * 0.49, false));           // 瞳孔
        const horn = mesh(new THREE.ConeGeometry(0.11, 0.7, 6), M(HORN), -0.3, 0.42, sd * 0.24, false); horn.rotation.z = Math.PI / 2.6; head.add(horn);   // 往後彎的角
      });
      rideAnim.push((t) => { head.rotation.z = Math.sin(t * 2) * 0.08; jaw.rotation.z = -Math.max(0, Math.sin(t * 1.3)) * 0.25; });
      // 背上的刺（角色坐在 x = 0，那裡留空）
      [[1.15, 0.95, 0.3], [0.8, 1.05, 0.26], [-0.85, 1.0, 0.26], [-1.25, 0.88, 0.22]].forEach(([x, y, h]) => A(mesh(new THREE.ConeGeometry(0.13, h * 1.6, 4), M(SPIKE), x, y, 0, false)));
      // 尾巴：越來越細、會擺，尾端是箭頭
      const tail = new THREE.Group(); tail.position.set(-1.55, 0.3, 0); g.add(tail);
      tail.add(seg([0, 0, 0], [-1.1, 0.25, 0], 0.42, 0.26, GC)); 
      const t2 = new THREE.Group(); t2.position.set(-1.1, 0.25, 0); tail.add(t2);
      t2.add(seg([0, 0, 0], [-1.0, 0.35, 0], 0.26, 0.12, GD));
      const tip = mesh(new THREE.OctahedronGeometry(0.32, 0), M(SPIKE), -1.15, 0.4, 0, false); tip.scale.set(1.4, 0.9, 0.35); t2.add(tip);
      rideAnim.push((t) => { tail.rotation.y = Math.sin(t * 3) * 0.25; t2.rotation.y = Math.sin(t * 3 - 0.9) * 0.4; t2.rotation.z = Math.sin(t * 3) * 0.12; });
      // 四隻腳（飛行時往後收）＋白爪子
      [[0.85, 1], [0.85, -1], [-0.85, 1], [-0.85, -1]].forEach(([x, sd]) => {
        const leg = new THREE.Group(); leg.position.set(x, -0.15, sd * 0.55); leg.rotation.z = -0.7; g.add(leg);
        leg.add(seg([0, 0, 0], [0, -0.55, 0], 0.2, 0.15, GD));
        [-0.08, 0.08].forEach((dz) => { const cl = mesh(new THREE.ConeGeometry(0.05, 0.18, 4), M(HORN), 0.1, -0.62, dz, false); cl.rotation.z = -Math.PI / 2; leg.add(cl); });
      });
      if (lv >= 2) {   // 火焰：每 2.5 秒噴一次，從嘴巴往前
        const fire = mesh(new THREE.ConeGeometry(0.32, 1.6, 8), lampMat.clone(), 1.75, -0.2, 0, false); fire.rotation.z = Math.PI / 2;
        fire.material.emissiveIntensity = 1.6; fire.material.color.set(lv === 3 ? 0xFFE27A : 0xFF8A3D); fire.material.emissive.set(lv === 3 ? 0xFFD84D : 0xFF5A1F); head.add(fire);
        rideAnim.push((t) => { const k = (t % 2.5) / 2.5, on = k < 0.35 ? Math.sin(k / 0.35 * Math.PI) : 0; fire.visible = on > 0.02; fire.scale.set(on * (1 + Math.sin(t * 40) * 0.15), 0.6 + on * 0.6, 0.6 + on * 0.6); fire.position.x = 1.0 + on * 0.75; });
      }
      if (lv >= 3) {   // 金光：尾巴後面一串閃閃的光點
        for (let i = 0; i < 9; i++) {
          const sp = mesh(new THREE.OctahedronGeometry(0.16, 0), lampMat.clone(), -4.2 - i * 0.55, 0.6, 0, false); sp.material.emissiveIntensity = 2; sp.material.color.set(0xFFF4C2); sp.material.emissive.set(0xFFD84D); g.add(sp);
          rideAnim.push((t) => { const k = (t * 1.2 + i * 0.37) % 1; sp.position.set(-4.2 - k * 4.5, 0.6 + Math.sin(t * 3 + i) * 0.5, Math.cos(t * 2 + i * 1.7) * 0.6); sp.scale.setScalar(1 - k); sp.rotation.y = t * 4; });
        }
      }
      // 蝙蝠翼：手臂骨＋三根指骨，膜在指骨之間凹進去
      [-1, 1].forEach((sd) => {
        const wing = new THREE.Group(); wing.position.set(0.45, 0.8, sd * 0.55); g.add(wing);
        const P = (x, z) => [x, 0, sd * z];
        const W = P(0.9, 1.8), O = P(0.45, 0.05);
        const rim = [P(0.25, 3.9), P(-0.2, 3.05), P(-0.95, 3.25), P(-0.85, 2.3), P(-1.6, 1.95), P(-1.0, 0.95), P(-1.15, 0.15), O];
        const v = []; for (let i = 0; i < rim.length - 1; i++) v.push(...W, ...rim[i], ...rim[i + 1]);
        const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); wg.computeVertexNormals();
        wing.add(new THREE.Mesh(wg, M(WING, { side: THREE.DoubleSide })));
        wing.add(seg([0, 0, 0], W, 0.09, 0.07, BONE));
        [rim[0], rim[2], rim[4]].forEach((f) => wing.add(seg(W, f, 0.06, 0.03, BONE)));
        rideAnim.push((t) => { wing.rotation.x = -sd * (0.2 + Math.sin(t * 5) * 0.55); });
      });
    } else if (kind === 'rocket') {
      A(mesh(along(new THREE.CylinderGeometry(0.75, 0.75, 3.4, 12)), M(0xffffff), 0, 0.3, 0, false));
      A(mesh(along(new THREE.ConeGeometry(0.75, 1.5, 12)), M(C.coral), 2.45, 0.3, 0, false));
      A(mesh(along(new THREE.CylinderGeometry(0.78, 0.78, 0.4, 12)), M(C.lime), 0.9, 0.3, 0, false));
      [0, 1, 2].forEach((i) => { const f = new THREE.Group(); f.rotation.x = i * Math.PI * 2 / 3 + Math.PI / 3; g.add(f); const fin = mesh(new THREE.BoxGeometry(1.1, 0.12, 0.9), M(C.coral), -1.5, 0, 1.0, false); fin.castShadow = false; f.add(fin); f.position.y = 0.3; });
      [-1, 1].forEach((sd) => A(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 10), M(0x7FD3FF), 0.2, 0.3, sd * 0.76, false)).rotation.x = Math.PI / 2);
      const fl = A(mesh(along(new THREE.ConeGeometry(0.6, 2.2, 8)), lampMat.clone(), -2.8, 0.3, 0, false)); fl.rotation.z = Math.PI; fl.material.emissiveIntensity = 1.5; fl.material.color.set(0xFF8A3D);
      rideAnim.push((t) => fl.scale.set(1 + Math.sin(t * 40) * 0.25, 1, 1));
    }
  }
  function startRide(key) {
    if (riding || walking) return;
    const tg = worldG.children.find((c) => c.userData.key === key); if (!tg) return;
    const RO = rideOf(host.ride && host.ride()), kind = RO.kind, R0 = RO.R;
    buildRide(kind, RO.lv);
    // 去程路線：在自己的群島外海繞小半圈 → 開向目標 → 繞目標島一圈 → 停在岸邊（讓交通工具有得看）
    const T = tg.position, th = Math.atan2(T.z, T.x), ux = Math.cos(th), uz = Math.sin(th), way = [];
    const SW = 150 * Math.PI / 180, HR = 40;
    for (let a = SW; a > 0.3; a -= 0.2) way.push(new THREE.Vector3(Math.cos(th + a) * HR, 0, Math.sin(th + a) * HR));
    const CR = (BIG + 1.8) * WORLD_K + 3.6;
    for (let a = 0; a <= Math.PI * 1.75; a += 0.3) way.push(new THREE.Vector3(T.x + Math.cos(th + Math.PI - 0.5 - a) * CR, 0, T.z + Math.sin(th + Math.PI - 0.5 - a) * CR));
    const path = new THREE.CatmullRomCurve3(way, false, 'centripetal').getSpacedPoints(260);
    const S = hero.position.clone(), D = path[0].clone(), E = path[path.length - 1].clone(), HOME = new THREE.Vector3(ux * 37, 0, uz * 37);
    const hopMs = Math.min(1100, Math.max(550, S.distanceTo(D) * 22)), goMs = host.reduce ? 600 : R0.dur * 1000;
    const backMs = host.reduce ? 600 : Math.max(2200, E.distanceTo(HOME) / R0.speed * 1000);
    riding = { key, w: tg.userData.w, kind, R0, S, D, E, HOME, path, hopMs, goMs, backMs, phase: 'hop', t0: performance.now(), skip: false };
    const d0 = path[1].clone().sub(path[0]);
    rideG.position.copy(D); rideG.position.y = -0.15; rideG.rotation.set(0, -Math.atan2(d0.z, d0.x), 0); rideG.visible = true;
    fly = null; follow = true;
    const en = host.lang && host.lang() === 'en', nm = 'Lv' + riding.w.lv + (riding.w.name ? ' ' + riding.w.name : '');
    pill.textContent = en ? `${R0.icon} Heading to ${nm} · tap to skip ›` : `${R0.icon} 搭${R0.zh}前往 ${nm}・點一下直接抵達 ›`; pill.hidden = false;
  }
  function tickRide(now, t) {
    const r = riding, R0 = r.R0, k = (ms) => Math.min(1, (now - r.t0) / ms), next = (ph) => { r.phase = ph; r.t0 = now; };
    const seatY = () => rideG.position.y + R0.seat * R0.sc;
    rideAnim.forEach((f) => f(t));
    const before = proj.copy(hero.position).project(camera).x;
    if (r.phase === 'hop' || r.phase === 'hopback') {   // 跳上／跳下交通工具
      const back = r.phase === 'hopback', kk = ease(k(r.hopMs)), a = back ? r.HOME : r.S, b = back ? r.S : r.D;
      const y0 = back ? -0.15 + R0.seat * R0.sc : r.S.y, y1 = back ? r.S.y : -0.15 + R0.seat * R0.sc;
      hero.position.set(a.x + (b.x - a.x) * kk, y0 + (y1 - y0) * kk + Math.sin(kk * Math.PI) * 7, a.z + (b.z - a.z) * kk);
      if (kk >= 1) { if (back) { riding = null; rideG.visible = false; follow = false; pill.hidden = true; return; } next('go'); }
    } else if (r.phase === 'go' || r.phase === 'back') {
      const back = r.phase === 'back', kk = r.skip ? 1 : walkEase(k(back ? r.backMs : r.goMs), back ? 0.15 : 0.06);
      const px = rideG.position.x, pz = rideG.position.z, py = rideG.position.y;
      let alt = 0;
      if (back) {   // 回程走直線
        rideG.position.x = r.E.x + (r.HOME.x - r.E.x) * kk; rideG.position.z = r.E.z + (r.HOME.z - r.E.z) * kk;
        alt = R0.air ? Math.pow(Math.sin(kk * Math.PI), 0.55) * R0.air : 0;
      } else {      // 去程沿著繞島路線；飛行類：起飛爬升 → 巡航 → 降落
        const f = kk * (r.path.length - 1), i0 = Math.min(r.path.length - 2, Math.floor(f)), a = r.path[i0], b = r.path[i0 + 1], u = f - i0;
        rideG.position.x = a.x + (b.x - a.x) * u; rideG.position.z = a.z + (b.z - a.z) * u;
        const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
        alt = R0.air ? R0.air * ss(kk / 0.14) * ss((1 - kk) / 0.14) : 0;
      }
      rideG.position.y = -0.15 + alt + Math.sin(t * (R0.air ? 2 : 3.2)) * (R0.air ? 0.25 : 0.12);
      const dx = rideG.position.x - px, dz = rideG.position.z - pz, dl = Math.hypot(dx, dz);
      if (dl > 0.002) {   // 朝行進方向（轉向放慢一點，不要抖）
        const want = -Math.atan2(dz, dx); let df = want - rideG.rotation.y; df = Math.atan2(Math.sin(df), Math.cos(df)); rideG.rotation.y += df * 0.25;
        const pitch = R0.air && r.kind !== 'balloon' && r.kind !== 'glider' ? Math.max(-0.4, Math.min(0.4, (rideG.position.y - py) / dl * 0.9)) : 0;
        rideG.rotation.z += (pitch - rideG.rotation.z) * 0.15;   // 爬升抬頭、下降低頭
      }
      hero.position.set(rideG.position.x, seatY(), rideG.position.z);
      if (kk >= 1) {
        if (back) next('hopback');
        else {
          next('wait');
          const arch = ARCH(); if (r.w.ghost) arch.ghostTap(r.w.lv); else arch.tap(r.key);
          // 能去的島：archipelago 會換網址，停在這裡等。用「現在」的登入狀態判斷（地圖畫好之後登入可能失效）
          const live = !r.w.ghost && arch.world().find((x) => x.id === r.key);
          r.stay = !!(live && live.ok);
        }
      }
    } else if (r.phase === 'wait') {
      rideG.position.y = -0.15 + Math.sin(t * 3) * 0.12; hero.position.y = seatY();
      if (now - r.t0 > (r.stay ? 5000 : 1500)) next('back');   // 等 5 秒還沒換島（網路慢、登入失效）就開回來，不要卡在海上
    }
    const after = proj.copy(hero.position).project(camera).x;
    if (Math.abs(after - before) > 0.0008) setFlip(after < before);
  }

  // ── 點選：地塊、角色 ──
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 500) return;
    if (walking) { walking.skip = true; return; }
    if (riding) { if (riding.phase === 'go') riding.skip = true; return; }
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    if (ray.intersectObject(hero, false).length) return host.heroTap();
    const mh = ray.intersectObjects(matesG.children, false)[0]; if (mh && host.mateTap) return host.mateTap(mh.object.userData.mate);
    const wh = worldPick.length && !ray.intersectObjects(pickables, false)[0] && ray.intersectObjects(worldPick, false)[0];
    if (wh) return startRide(wh.object.userData.world);
    const sh = shipG.visible && host.shipTap && ray.intersectObjects(shipPick, false)[0];
    if (sh) return host.shipTap();
    const ch = chestPick.length && ray.intersectObjects(chestPick, false)[0];
    if (ch && host.chestTap) return host.chestTap(ch.object.userData.chest);
    const hit = ray.intersectObjects(pickables, false)[0]; if (!hit) return;
    const t = tileByCode(hit.object.userData.unit); if (!t) return;
    if (t.u.locked) { t.bounce = performance.now(); return host.tileTap(t.u.code); }
    const to = standLen(t), dist = Math.abs(to - heroLen);
    if (dist < 0.3) { focus(t); return host.arrive(t.u.code); }
    if (host.reduce) { focus(t); walking = { from: heroLen, to, t0: performance.now(), dur: 0, t, skip: false }; return; }
    // 等速走路（每秒約 8 單位），最短 1 秒、最長 4.5 秒；鏡頭跟著角色走，點一下可以跳過
    walking = { from: heroLen, to, t0: performance.now(), dur: Math.min(4500, Math.max(1000, dist / 8 * 1000)), t, skip: false };
    drawRoute(heroLen, to);
    fly = null; follow = true;
    const en = host.lang && host.lang() === 'en';
    pill.textContent = en ? `🚶 Walking to ${t.u.code} · tap to skip ›` : `🚶 前往 ${t.u.code}・點一下直接抵達 ›`;
    pill.hidden = false;
  });

  // ── 更新（進度或造型改變時由 index.html 呼叫）──
  async function update() {
    const units = host.units();
    if (units.length !== curN) buildLayout(units.length);
    buildTiles(units);
    const at = tileByCode(host.heroAt()) || tiles.find((t) => !t.u.locked);
    if (at && !walking && !riding) { heroLen = standLen(at); placeHero(heroLen); hero.position.y = groundAt(hero.position.x, hero.position.z); }
    if (view === 'eye' && !walking && !follow) controls.target.copy(heroTarget());
    await refreshHero();
    refreshPets();
    refreshMates();
    if (host.chests) buildChests(host.chests());
    if (host.ship) buildShip(host.ship());
    buildWorld();
  }

  // ── 動畫迴圈：首頁看不到時暫停，省電 ──
  let frames = 0, fpsT = performance.now(), checks = 0, raf = 0, skyT = 0;
  const clock = new THREE.Clock(), proj = new THREE.Vector3();
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!host.active()) return;
    const dt = Math.min(0.1, clock.getDelta()), t = clock.elapsedTime, motion = !host.reduce;
    if (now - skyT > 30000) { skyT = now; applySky(); }   // 每 30 秒跟著時間更新天色
    if (fly) { const k = Math.min(1, (now - fly.t0) / fly.dur), e = ease(k); camera.position.lerpVectors(fly.fromP, fly.toP, e); controls.target.lerpVectors(fly.fromT, fly.toT, e); if (k >= 1) fly = null; }
    if (walking) {
      let k = Math.min(1, (now - walking.t0) / (walking.dur || 1)); if (walking.skip || !walking.dur) k = 1;
      const before = proj.copy(hero.position).project(camera).x;
      heroLen = walking.from + (walking.to - walking.from) * walkEase(k); placeHero(heroLen);
      const after = proj.copy(hero.position).project(camera).x;
      if (Math.abs(after - before) > 0.0005) setFlip(after < before);
      if (walkTex[0].length) { step = Math.floor(Math.abs(heroLen - walking.from) / STRIDE * walkTex[0].length); showHero(); heroMat.rotation = Math.sin(now / 70) * 0.02; }
      else heroMat.rotation = Math.sin(now / 70) * 0.07;
      const dir = Math.sign(walking.to - walking.from);
      routeG.children.forEach((d) => { if (d.userData.l != null) d.visible = dir * (d.userData.l - heroLen) > 0.3; });
      if (k >= 1) {
        const code = walking.t.u.code; walking = null; heroMat.rotation = 0; step = -1; showHero(); follow = false; pill.hidden = true; clearRoute();
        hero.position.y = groundAt(hero.position.x, hero.position.z);
        const toT = heroTarget(), s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
        s.radius = FOLLOW.dist; s.phi = FOLLOW.polar;
        fly = { t0: now, dur: 450, fromP: camera.position.clone(), toP: toT.clone().add(new THREE.Vector3().setFromSpherical(s)), fromT: controls.target.clone(), toT };
        host.arrive(code);
      }
    }
    if (follow) {
      const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      const fz = 1 - Math.pow(0.05, dt), ft = 1 - Math.pow(0.0005, dt);
      s.radius += ((riding ? 42 : FOLLOW.dist) - s.radius) * fz; s.phi += (FOLLOW.polar - s.phi) * fz;   // 出海時鏡頭拉遠一點看風景
      controls.target.lerp(heroTarget(), ft);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
    }
    if (motion) tickMates(dt * 1000);
    if (routeEnd && motion) routeEnd.position.y = routeEnd.userData.y + Math.sin(t * 4) * 0.25;
    if (shipG.visible && shipBody && motion) {   // 星艦：慢慢轉、上下飄、燈號閃
      shipBody.rotation.y += dt * 0.4; shipG.position.y = SHIP_AT.y + Math.sin(t * 1.3) * 0.5;
      const on = Math.floor(t * 5); shipLights.forEach((l, i) => l.material.color.setHex((i + on) % 3 ? 0xCCFF00 : 0x4ECDC4));
      if (shipBeam) shipBeam.material.opacity = 0.12 + Math.sin(t * 3) * 0.05;
    }
    const gy = groundAt(hero.position.x, hero.position.z) + (walking ? Math.abs(Math.sin(now / 70)) * 0.18 : motion ? Math.sin(t * 2.2) * 0.04 : 0);
    if (riding) tickRide(now, t); else hero.position.y += (gy - hero.position.y) * 0.35;
    hero.scale.x = HERO_H * 264 / 384 * flipScale(heroFlipT, now); if (heroFlipT && now - heroFlipT > FLIP_MS) heroFlipT = 0;
    heroShadow.visible = !riding; placeShadow(heroShadow, hero, 2.6);
    tickPets(dt, now);
    mateList.forEach((w) => { w.sp.scale.x = MATE_H * 264 / 384 * flipScale(w.ft, now); if (w.ft && now - w.ft > FLIP_MS) w.ft = 0; w.sh.visible = !!w.sp.material.map; placeShadow(w.sh, w.sp, 2.1); });
    if (motion) {
      const a = seaGeo.attributes.position, arr = a.array;
      for (let i = 0; i < arr.length; i += 3) arr[i + 1] = seaBase[i + 1] + Math.sin(seaBase[i] * 0.25 + t * 1.2) * 0.18 + Math.cos(seaBase[i + 2] * 0.3 + t) * 0.15;
      a.needsUpdate = true;
      foams.forEach((f) => { const s = 1 + Math.sin(t * 1.3 + f.p) * 0.035; f.f.scale.set(s, s, 1); f.f.material.opacity = 0.42 + Math.sin(t * 1.3 + f.p) * 0.12; });
      if (auroras.length) tickAurora(t);
      sway.forEach((s) => (s.g.rotation.z = Math.sin(t * 1.4 + s.p) * 0.035));
      tileSway.forEach((s) => (s.g.rotation.z = Math.sin(t * 1.4 + s.p) * 0.035));
      drifters.forEach((d) => (d.g.position.x = d.x0 + Math.sin(t * d.sp + d.p) * 4));
      bobbers.forEach((b) => {
        if (b.pulse) { const s = 1 + Math.sin(t * 5) * 0.12; b.g.scale.set(s, 1 + Math.sin(t * 5 + 1) * 0.2, s); return; }
        if (b.graze) { b.g.rotation.z = Math.max(0, Math.sin(t * 0.9 + b.p)) * 0.25; return; }   // 羊低頭吃草
        b.g.position.y = b.y + Math.sin(t * 1.8 + b.p) * 0.08;
        if (b.swim) { b.g.position.x = b.swim.cx + Math.cos(t * 0.4) * b.swim.rx; b.g.position.z = b.swim.cz + Math.sin(t * 0.4) * b.swim.rz; b.g.rotation.y = -t * 0.4; }
      });
      spinners.forEach((s) => { if (s.axis === 'z') s.g.rotation.z = t * s.sp; else if (s.axis === 'y') s.g.rotation.y = t * s.sp; else s.g.rotation.y = Math.sin(t * 3) * 0.25; });
      // 帆船繞島、海鷗盤旋
      const ba = t * 0.035; boat.position.set(Math.cos(ba) * 40, -0.3 + Math.sin(t * 1.8) * 0.12, Math.sin(ba) * 40); boat.rotation.set(0, -ba - Math.PI / 2, Math.sin(t * 1.3) * 0.08);
      birds.forEach((b) => { const a = t * b.sp + b.p; b.b.position.set(Math.cos(a) * b.r, b.h + Math.sin(t * 0.7 + b.p) * 0.6, Math.sin(a) * b.r); b.b.rotation.y = -a; b.b.children.forEach((w) => (w.rotation.x = 0, w.rotation.z = w.userData.side * Math.sin(t * 6 + b.p) * 0.45)); });
      chestG.children.forEach((g) => { if (g.userData.tried) return; g.userData.box.position.y = Math.abs(Math.sin(t * 2.4 + g.userData.p)) * 0.35; g.userData.box.rotation.y = Math.sin(t * 0.9 + g.userData.p) * 0.5; });
      tileAnim.forEach((c) => { if (c.userData.flag) c.rotation.y = Math.sin(t * 3) * 0.25; if (c.userData.spin) c.rotation.y = t * 0.8; });
    }
    tiles.forEach((x) => {
      let y = x.sel ? 0.45 : 0;
      if (x.bounce) { const k = (now - x.bounce) / 450; if (k < 1) y += Math.sin(k * Math.PI) * 0.6; else x.bounce = 0; }
      x.plat.position.y += (y - x.plat.position.y) * 0.18;
    });
    controls.update();
    renderer.render(scene, camera);
    adaptQuality(now);
  }

  // 每 2 秒量一次 fps：慢了先降解析度，降到 1 還是慢就關陰影（記住）；順了再慢慢升回來，連續夠順也會把陰影開回來
  let smooth = 0, upgraded = false;   // 陰影每次開啟最多自動開回一次，避免來回切換
  function adaptQuality(now) {
    frames++;
    if (now - fpsT > 2500) { frames = 0; fpsT = now; return; }   // 剛從背景回來或暫停過，重新計時
    if (now - fpsT < 2000) return;
    const fps = frames * 1000 / (now - fpsT); frames = 0; fpsT = now; checks++;
    if (checks < 2) return;   // 開場第一段載入中，不算
    if (fps < 40) {
      smooth = 0;
      if (pr > 1) setPR(Math.max(1, pr - 0.25));
      else if (quality === 'high' && fps < 30) { quality = 'low'; applyQuality(); host.setQuality('low'); }
    } else if (fps > 57) {
      if (pr < prMax()) setPR(Math.min(prMax(), pr + 0.25));
      else if (quality === 'low' && !upgraded && ++smooth >= 5) { quality = 'high'; smooth = 0; upgraded = true; applyQuality(); host.setQuality('high'); }
    } else smooth = 0;
  }

  applyQuality(); resize(); applySky();
  await update();
  setView('bird', true);
  camera.position.multiplyScalar(1.6); setView('bird');   // 開場：從遠處飛進來
  raf = requestAnimationFrame(loop);

  return {
    update, setView,
    _debug: { camera, tiles: () => tiles, hero, renderer },   // 測試用
    rideTo: (key) => startRide(key || (worldG.children[0] && worldG.children[0].userData.key)),   // 出海到某座遠方的島（沒給就去第一座）
    destroy() { cancelAnimationFrame(raf); ro.disconnect(); skyBtn.remove(); controls.dispose(); renderer.dispose(); renderer.domElement.remove(); },
  };
}
