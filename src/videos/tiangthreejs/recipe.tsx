// v6 three.js (perintah Baginda Raja 30 Des 2026 "ganti pake three js", gantiin background Blender
// yang putus berulang di Colab): lapisan resep background permanen di atas scene v5 tiangindo.
// Resep: 10 efek @ekoprwnt + 12 istilah @_bye.u_ + 9 istilah @barengrozi.ai (SKILL.md poin 8-10).
// Yang sudah dari engine kit: bloom + grade teal/amber, N8AO ambient occlusion, DOF miniatur,
// god rays volumetric light, atmospheric fog, soft shadow mapping, procedural canvas textures
// kampung (seng/papan/genteng/aspal/daun alpha-mask), hujan particle, petir emissive.
// Lapisan ini nambahin: procedural geometry genteng+seng satu-satu (instancing), instance
// scattering rumput/batu, fractal branching dahan, displacement padanan dinding batu retak,
// weathering lumut/kusam, roughness variation + glossy super mengkilat (roughness rendah,
// metalness/clearcoat padanan MeshStandardMaterial), planar reflection padanan genangan/jalan
// basah + flow ripple, water refraction padanan (transparansi + batu bawah genangan),
// volumetric steam uap gerobak/kopi, practical lights string lights emissive, SSS daun padanan
// (emissive hijau tembus cahaya), softbox key light satu sisi (directional kiri depan).
import React from 'react';
import * as THREE from 'three';
import {KM} from '../../engine/kits/kampung/world';
import {Ink, M, G, Tb} from '../../engine/kits/royalcourt/mats';

// RNG deterministik: frame yang sama selalu sama di chunk mana pun (render per chunk Colab).
const rng = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

type Inst = {p: [number, number, number]; r?: [number, number, number]; s: [number, number, number]; c?: string};
const Instanced: React.FC<{geo: THREE.BufferGeometry; mat: THREE.Material; items: Inst[]; shadow?: boolean}> = ({geo, mat, items, shadow = false}) => {
  const ref = React.useCallback((mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    items.forEach((it, i) => {
      e.set(...(it.r ?? [0, 0, 0])); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(...it.s));
      mesh.setMatrixAt(i, m4);
      if (it.c) mesh.setColorAt(i, col.set(it.c));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh key={items.length} ref={ref} args={[geo, mat, items.length]} castShadow={shadow} receiveShadow frustumCulled={false} />;
};

// material glossy super mengkilat: roughness rendah berdampingan kusam (roughness variation)
const std = (color: string, rough: number, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});

const GEO = {
  blade: new THREE.ConeGeometry(0.035, 0.34, 5),
  tile: new THREE.CylinderGeometry(0.16, 0.16, 0.34, 8, 1, true, 0, Math.PI),
  ridge: new THREE.BoxGeometry(0.055, 0.045, 1),
  stone: new THREE.DodecahedronGeometry(0.16, 0),
  puff: new THREE.SphereGeometry(0.16, 12, 10),
};
const MAT = {
  grass: std('#ffffff', 0.85),
  genteng: std('#ffffff', 0.38),              // genteng basah mengkilat
  sengRidge: std('#ffffff', 0.12, 0.85),      // seng logam super mengkilat
  stone: std('#ffffff', 0.95),                // batu kusam (roughness variation)
  moss: std('#4a7a34', 1),
  puddle: std('#2c4a66', 0.03, 0.9, {transparent: true, opacity: 0.82}), // planar reflection padanan
  wetRoad: std('#33333c', 0.08, 0.55, {transparent: true, opacity: 0.55}),
  leafGlow: std('#57b84a', 0.6, 0, {emissive: '#2e7a22', emissiveIntensity: 0.55, side: THREE.DoubleSide}), // SSS daun padanan
  steam: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.16, depthWrite: false}),
  bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(3.4, 2.2, 0.95), toneMapped: false}), // emissive + bloom
  bark: std('#5d4630', 0.95),
};

// instance scattering rumput: 1 rumpun jadi ratusan, acak ukuran+rotasi, hindari tengah jalan/karakter
const grassItems = (): Inst[] => {
  const r = rng(20261230), out: Inst[] = [];
  for (let i = 0; i < 520; i++) {
    const side = r() < 0.5 ? -1 : 1;
    const x = side * (2.9 + r() * 6.5), z = -1.6 + r() * 8.6;
    if (Math.abs(x) < 3.1 && z > 1.4 && z < 3.4) continue;
    const s = 0.7 + r() * 1.15;
    out.push({p: [x, 0.15 * s, z], r: [(r() - 0.5) * 0.5, r() * Math.PI * 2, (r() - 0.5) * 0.5], s: [s, s * (0.8 + r() * 0.7), s],
      c: ['#4d9a3e', '#5fae46', '#3e8434', '#74bd4e'][i % 4]});
  }
  return out;
};
// procedural geometry: genteng satu-satu di lereng depan rumah tetangga v5 (house di set.tsx)
const tileItems = (): Inst[] => {
  const r = rng(777), out: Inst[] = [];
  for (const [hx, hz, sc] of [[-6.4, -2.6, 1], [6.6, -2.8, 0.94], [-11, -5, 1.05], [11.4, -5.4, 1.02]] as const)
    for (let row = 0; row < 5; row++) for (let colI = 0; colI < 11; colI++) {
      const lx = (-1.75 + colI * 0.35 + (row % 2) * 0.17) * sc;
      const lz = (1.42 - row * 0.34) * sc, ly = (2.72 + row * 0.165) * sc;
      out.push({p: [hx + lx, ly, hz + lz], r: [0.52, 0, Math.PI / 2], s: [sc, sc, sc],
        c: ['#c65a2e', '#d8703e', '#b44e26', '#cf6634'][Math.floor(r() * 4)]}); // procedural noise variasi warna genteng
    }
  return out;
};
// seng satu-satu: rusuk bergelombang di atap warung (WARUNG roofBack 3.05 -> roofFront 2.55)
const ridgeItems = (): Inst[] => {
  const out: Inst[] = [], ang = Math.atan2(3.05 - 2.55, 1.9 + 0.35 + 2.2), len = Math.hypot(4.45, 0.5);
  for (let i = 0; i < 46; i++)
    out.push({p: [-3.7 + i * 0.165, (3.05 + 2.55) / 2 + 0.1, (1.9 + 0.35 - 2.2) / 2], r: [ang, 0, 0], s: [1, 1, len],
      c: i % 7 === 3 ? '#9a7a5e' : '#b9c6d2'}); // weathering: sebagian rusuk karatan kusam
  return out;
};
// displacement padanan: dinding batu retak dari batu-batu menonjol beda kedalaman + lumut
const stoneItems = (): Inst[] => {
  const r = rng(4242), out: Inst[] = [];
  for (const sx of [-4.35, 4.35]) for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++)
    out.push({p: [sx + (r() - 0.5) * 0.1, 0.18 + row * 0.27, 2.15 + i * 0.24], r: [r() * 0.6, r() * 3, r() * 0.6],
      s: [0.9 + r() * 0.5, 0.75 + r() * 0.4, 0.9 + r() * 0.5], c: row === 0 && i % 2 ? '#5d7a44' : '#8d8578'});
  return out;
};

// fractal branching: dahan pecah jadi ranting (rekursif, deterministik), daun alpha-mask kit + SSS padanan
const Branch: React.FC<{a: [number, number, number]; dir: [number, number, number]; len: number; rad: number; depth: number; seed: number}> =
({a, dir, len, rad, depth, seed}) => {
  const b: [number, number, number] = [a[0] + dir[0] * len, a[1] + dir[1] * len, a[2] + dir[2] * len];
  const r = rng(seed);
  const kids = depth <= 0 ? [] : [0, 1].map((i) => {
    const spread = 0.45 + r() * 0.3, az = r() * Math.PI * 2;
    const d: [number, number, number] = [dir[0] + Math.cos(az) * spread, Math.abs(dir[1]) * 0.85 + 0.25, dir[2] + Math.sin(az) * spread];
    const n = Math.hypot(...d);
    return <Branch key={i} a={b} dir={[d[0] / n, d[1] / n, d[2] / n]} len={len * 0.68} rad={rad * 0.62} depth={depth - 1} seed={seed * 3 + i + 1} />;
  });
  return <>{<Tb a={a} b={b} r={rad} m={MAT.bark as any} />}{kids}
    {depth === 0 && <mesh geometry={G.plane} material={MAT.leafGlow} position={b} rotation={[0.7, seed % 6, 0.2]} scale={[0.55, 1.1, 1]} castShadow />}</>;
};

export const Recipe: React.FC<{t: number; storm: boolean; wet: boolean}> = ({t, storm, wet}) => {
  const m = KM();
  const grass = React.useMemo(grassItems, []), tiles = React.useMemo(tileItems, []),
    ridges = React.useMemo(ridgeItems, []), stones = React.useMemo(stoneItems, []);
  // volumetric steam: uap gerobak gorengan + kopi, naik membesar kena cahaya belakang
  const steam = (x: number, y: number, z: number, n: number, ph: number) => Array.from({length: n}, (_, i) => {
    const u = ((t * 0.22 + i / n + ph) % 1);
    return <mesh key={i} geometry={GEO.puff} material={MAT.steam}
      position={[x + Math.sin(t * 1.4 + i * 2.1) * 0.09 * u, y + u * 0.85, z]} scale={[0.5 + u * 1.5, 0.4 + u * 1.1, 0.5 + u * 1.5]} />;
  });
  // practical lights: string lights warung, emissive menyala senja/malam + point light hangat
  const bulbs = Array.from({length: 11}, (_, i) => {
    const x = -3.3 + i * 0.66, sag = Math.sin((i / 10) * Math.PI) * -0.22;
    return <group key={i}><Tb a={[x, 2.52 + sag, 2.05]} b={[x, 2.4 + sag, 2.05]} r={0.008} m={m.cable} />
      <mesh position={[x, 2.36 + sag, 2.05]}><sphereGeometry args={[0.045, 12, 10]} />
        <primitive object={storm || t > 40 ? MAT.bulb : m.frame} attach="material" /></mesh></group>;
  });
  return <group>
    {/* softbox key light satu sisi: matahari pagi/sore kiri depan, bayangan lembut */}
    <directionalLight position={[-9, 11, 9]} intensity={storm ? 0.25 : 1.15} color="#ffd9a8" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-11} shadow-camera-right={11}
      shadow-camera-top={11} shadow-camera-bottom={-11} shadow-radius={6} shadow-bias={-0.0004} />
    <Instanced geo={GEO.blade} mat={MAT.grass} items={grass} />
    <Instanced geo={GEO.tile} mat={MAT.genteng} items={tiles} shadow />
    <Instanced geo={GEO.ridge} mat={MAT.sengRidge} items={ridges} />
    <Instanced geo={GEO.stone} mat={MAT.stone} items={stones} shadow />
    {/* pohon fractal di sisi frame */}
    <Branch a={[-5.15, 0, 1.15]} dir={[0.12, 1, 0.05]} len={1.7} rad={0.13} depth={3} seed={11} />
    <Branch a={[5.3, 0, 0.7]} dir={[-0.1, 1, -0.04]} len={1.55} rad={0.12} depth={3} seed={29} />
    {/* weathering lumut/kusam di kaki dinding warung + tiang */}
    {[[-3.2, 0.16, 1.86], [-1.1, 0.13, 1.9], [2.9, 0.15, 1.88], [-3.45, 0.5, 1.8], [3.45, 0.42, 1.8]].map(([x, y, z], i) =>
      <mesh key={'moss' + i} geometry={G.sph} material={MAT.moss} position={[x, y, z]} scale={[0.55, 0.22, 0.12]} />)}
    {/* genangan: planar reflection + refraction padanan (batu bawah kelihatan) + flow ripple */}
    {wet && <>{[[-1.7, 4.35, 1.5], [1.55, 5.15, 1.9], [0.15, 6.4, 1.25]].map(([x, z, s], i) => <group key={'pud' + i}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.035, z]} scale={[s, s * 0.55, 1]} material={MAT.puddle} receiveShadow>
        <circleGeometry args={[0.72, 28]} /></mesh>
      {[0, 1].map((k) => { const u = ((t * 0.5 + k * 0.5 + i * 0.31) % 1);
        return <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.045, z]} scale={[0.2 + u * s * 0.75, (0.2 + u * s * 0.75) * 0.55, 1]}>
          <ringGeometry args={[0.92, 1, 28]} />
          <meshBasicMaterial color="#cfe8ff" transparent opacity={0.4 * (1 - u)} depthWrite={false} /></mesh>; })}
      <mesh geometry={GEO.stone} material={MAT.stone} position={[x - 0.3, 0.045, z + 0.12]} scale={[0.55, 0.3, 0.55]} />
    </group>)}
    {/* jalan basah glossy reflektif sesudah hujan */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, 6.7]} material={MAT.wetRoad} receiveShadow>
      <planeGeometry args={[26, 7]} /></mesh></>}
    {steam(2.35, 1.35, 0.85, 7, 0)}
    {steam(-1.2, 1.15, 1.05, 5, 0.45)}
    <Ink><group>{bulbs}</group></Ink>
    {(storm || t > 40) && <pointLight position={[0, 2.3, 2.3]} intensity={16} distance={8} decay={1.9} color="#ffb45c" />}
    {/* atmospheric fog lapisan jauh (fog utama dari look engine) */}
    <mesh position={[0, 3.2, -13]}><planeGeometry args={[46, 7]} />
      <meshBasicMaterial color="#cfe0e8" transparent opacity={storm ? 0.34 : 0.2} depthWrite={false} fog={false} /></mesh>
  </group>;
};
