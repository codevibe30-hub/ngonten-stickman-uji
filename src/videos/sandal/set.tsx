import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {KM} from '../../engine/kits/kampung/world';
import {Ink, M, G, Tb} from '../../engine/kits/royalcourt/mats';
import {Atmos, type Look} from '../../engine/kits/stormtown';
import {LINES} from './timeline';
import {sceneOf} from './scenes';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sandal/mix.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const ROD = {x: 1.8, base: 3.0, tip: 5.35, z: -1.4};
const lookAt = (_t: number): Look => 'morning';

// v4 (Baginda Raja 19:44 "masih ada wakrip bu sri segala"): papan fascia WARKOP
// DIHAPUS TOTAL + poster berteks dibuang, dinding cokelat berulang diganti warna
// arsitektur beda tiap diorama, sandal atap turun ke talang foreground kelihatan.
// v3 (Baginda Raja 2027-01-01 18:58 "diorama nya jangan itu itu mulu"):
// set global warung/surroundings/gerobak/motor v1-v2 DIBUANG. Tiap kelompok dialog
// dirender HANYA dioramanya sendiri (Diorama0..9), bentuk/layout/kedalaman/arsitektur
// beda total, foreground-midground-background berlapis, elemen kampung Indonesia,
// resep background permanen: procedural texture kit, softbox key kiri depan, bump/normal
// padanan tekstur, instancing rumput/genteng/seng, roughness variation + glossy permukaan
// keras, practical lights, volumetric steam, DOF/bloom/grade engine, fog, weathering.

const glossMat = (op: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.25, 2.4), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide});
const GM = {strong: glossMat(0.8), mid: glossMat(0.5), soft: glossMat(0.34)};
const Streak: React.FC<{p: [number, number, number]; s: [number, number]; r?: [number, number, number]; m?: THREE.Material}> = ({p, s, r = [0, 0, 0], m = GM.strong}) =>
  <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} renderOrder={9}><planeGeometry args={[1, 1]} /></mesh>;
const std = (color: string, rough: number, metal = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({color, roughness: rough, metalness: metal, ...extra});
const MAT = {
  zincGloss: std('#b9c6d2', 0.14, 0.85), zincRust: std('#9a7a5e', 0.55, 0.4),
  puddle: std('#2c4a66', 0.03, 0.9, {transparent: true, opacity: 0.85}),
  steam: new THREE.MeshBasicMaterial({color: '#ffffff', transparent: true, opacity: 0.17, depthWrite: false}),
  bulb: new THREE.MeshBasicMaterial({color: new THREE.Color(3.4, 2.2, 0.95), toneMapped: false}),
  leafGlow: std('#57b84a', 0.6, 0, {emissive: '#2e7a22', emissiveIntensity: 0.5, side: THREE.DoubleSide}),
  moss: std('#4a7a34', 1), stone: std('#8d8578', 0.95),
};
// rumput instancing scattering deterministik di tepi diorama outdoor
const Grass: React.FC<{seed: number; y?: number}> = ({seed, y = 0}) => {
  const items = React.useMemo(() => {
    let s = seed >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    return Array.from({length: 130}, (_, i) => {
      const side = r() < 0.5 ? -1 : 1, x = side * (1.7 + r() * 2.6), z = -2.2 + r() * 4.4, sc = 0.7 + r() * 1.1;
      return {p: [x, y + 0.13 * sc, z] as [number, number, number], r: [(r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5] as [number, number, number], s: sc, c: ['#4d9a3e', '#5fae46', '#3e8434', '#74bd4e'][i % 4]};
    });
  }, [seed, y]);
  const ref = React.useCallback((mesh: THREE.InstancedMesh | null) => {
    if (!mesh) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    items.forEach((it, i) => { e.set(...it.r); q.setFromEuler(e);
      m4.compose(new THREE.Vector3(...it.p), q, new THREE.Vector3(it.s, it.s * 1.2, it.s));
      mesh.setMatrixAt(i, m4); mesh.setColorAt(i, col.set(it.c)); });
    mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items]);
  return <instancedMesh ref={ref} args={[new THREE.ConeGeometry(0.035, 0.34, 5), std('#ffffff', 0.85), items.length]} frustumCulled={false} receiveShadow />;
};
const Clouds: React.FC<{t: number; y?: number}> = ({t, y = 5.6}) => { const m = KM(); return <Ink><group>
  {[[-3.4, y, -7], [0.4, y + 0.7, -8], [3.8, y - 0.2, -7]].map(([x, cy, z], i) => (
    <group key={i} position={[x + Math.sin(t * 0.12 + i) * 0.4, cy, z]}>
      <M g={G.sph} m={m.frame} s={[1.9, 0.62, 0.9]} sh={false} />
      <M g={G.sph} m={m.frame} p={[1.1, 0.22, 0]} s={[1.2, 0.55, 0.8]} sh={false} />
      <M g={G.sph} m={m.frame} p={[-1.15, 0.15, 0]} s={[1.05, 0.48, 0.8]} sh={false} />
    </group>))}
</group></Ink>; };
const Hills: React.FC = () => { const m = KM(); return <Ink><group>
  {[[-6, -11], [0, -13], [6, -11]].map(([x, z], i) =>
    <M key={i} g={G.sph} m={i % 2 ? m.hill : m.hillFar} p={[x, -2.4, z]} s={[6.5, 4.2, 3]} sh={false} />)}
</group></Ink>; };
const Pot: React.FC<{x: number; z: number; s?: number; y?: number}> = ({x, z, s = 1, y = 0}) => { const m = KM(); return (
  <group position={[x, y, z]} scale={[s, s, s]}>
    <M g={G.cyl} m={m.box3} p={[0, 0.18, 0]} s={[0.2, 0.36, 0.2]} />
    <M g={G.sph} m={m.leaf} p={[0, 0.52, 0]} s={[0.34, 0.3, 0.34]} />
    <M g={G.sph} m={m.box1} p={[0.2, 0.66, 0.14]} s={[0.07, 0.07, 0.07]} sh={false} />
    <M g={G.sph} m={m.jarLid} p={[-0.18, 0.7, 0.12]} s={[0.06, 0.06, 0.06]} sh={false} />
  </group>); };
const Banana: React.FC<{x: number; z: number; s?: number; t: number; ry?: number}> = ({x, z, s = 1, t, ry = 0}) => { const m = KM(); return (
  <group position={[x, 0, z]} scale={[s, s, s]} rotation={[0, ry, 0]}>
    <M g={G.cyl} m={m.trunk} p={[0, 1.3, 0]} s={[0.16, 2.6, 0.16]} />
    {Array.from({length: 8}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0, 2.65, 0]}
      rotation={[0.85 + 0.06 * Math.sin(t * 1.3 + j), j / 8 * Math.PI * 2, 0]} scale={[0.6, 1.85, 1]} castShadow />)}
    <M g={G.sph} m={m.box1} p={[0.28, 2.05, 0.18]} s={[0.18, 0.34, 0.18]} />
  </group>); };
const Steam: React.FC<{x: number; y: number; z: number; t: number; n?: number}> = ({x, y, z, t, n = 6}) => <>
  {Array.from({length: n}, (_, i) => { const u = (t * 0.22 + i / n) % 1; return (
    <mesh key={i} geometry={G.sph} material={MAT.steam}
      position={[x + Math.sin(t * 1.4 + i * 2.1) * 0.09 * u, y + u * 0.85, z]} scale={[0.14 + u * 0.3, 0.11 + u * 0.22, 0.14 + u * 0.3]} />); })}
</>;
// rusuk seng bergelombang satu-satu (procedural geometry + weathering karat) di bidang miring
const ZincRidges: React.FC<{cx: number; cy: number; cz: number; w: number; len: number; ang: number}> = ({cx, cy, cz, w, len, ang}) => <>
  {Array.from({length: Math.floor(w / 0.17)}, (_, i) => (
    <mesh key={i} position={[cx - w / 2 + 0.09 + i * 0.17, cy, cz]} rotation={[ang, 0, 0]}
      material={i % 7 === 3 ? MAT.zincRust : MAT.zincGloss} castShadow receiveShadow>
      <boxGeometry args={[0.055, 0.045, len]} /></mesh>))}
</>;

// Sandal jepit fisik: sol glossy + tali jepit; tulisan sol canvas texture terbaca close-up
const soleTex = (text?: string) => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d')!;
  g.fillStyle = '#e8442e'; g.beginPath(); g.ellipse(128, 256, 105, 240, 0, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#7a1608'; g.lineWidth = 14; g.stroke();
  g.fillStyle = '#ffd23e'; for (let y = 70; y < 470; y += 42) { g.beginPath(); g.arc(128, y, 13, 0, Math.PI * 2); g.fill(); }
  if (text) { g.fillStyle = '#fff8e6'; g.fillRect(28, 105, 200, 310); g.strokeStyle = '#111'; g.lineWidth = 6; g.strokeRect(28, 105, 200, 310);
    g.fillStyle = '#111'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center';
    text.split('\n').forEach((ln, i) => g.fillText(ln, 128, 178 + i * 56)); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
};
const Sandal: React.FC<{p: [number, number, number]; r?: [number, number, number]; s?: number; text?: string; col?: string}> = ({p, r = [0, 0, 0], s = 1, text, col}) => {
  const mat = React.useMemo(() => new THREE.MeshStandardMaterial({map: soleTex(text), roughness: 0.18, metalness: 0.05, transparent: true}), [text]);
  const strap = React.useMemo(() => new THREE.MeshStandardMaterial({color: col || '#ffd23e', roughness: 0.25}), [col]);
  return <group position={p} rotation={r} scale={[s, s, s]}>
    <mesh material={mat} castShadow><planeGeometry args={[0.24, 0.48]} /></mesh>
    <mesh position={[0, 0.1, 0.035]} rotation={[0.5, 0, 0.55]} material={strap}><torusGeometry args={[0.075, 0.018, 8, 20, Math.PI]} /></mesh>
    <mesh position={[0, 0.1, 0.035]} rotation={[0.5, 0, -0.55]} material={strap}><torusGeometry args={[0.075, 0.018, 8, 20, Math.PI]} /></mesh>
    <mesh position={[0, 0.16, 0.04]} material={strap}><sphereGeometry args={[0.028, 12, 10]} /></mesh>
  </group>;
};

// ---- DIORAMA 0: atap seng miring raksasa memenuhi frame atas, tokoh di bawah talang ----
const Diorama0: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  <M m={m.yard} p={[0, -0.06, 0.6]} s={[13, 0.12, 9]} />
  <M m={m.road} p={[0, 0.01, 3.4]} s={[13, 0.04, 3.2]} />
  {/* dinding warung rendah di belakang tokoh, papan vertikal */}
  <M m={m.wallMint} p={[0, 1.05, -1.55]} s={[7.6, 2.1, 0.18]} />
  <M m={m.wallBlue} p={[-2.5, 0.55, -1.44]} s={[2.2, 1.1, 0.05]} sh={false} />
  <M m={m.win} p={[2.15, 1.25, -1.43]} s={[1.15, 0.95, 0.06]} /><M m={m.frame} p={[2.15, 1.25, -1.4]} s={[1.3, 0.09, 0.05]} sh={false} />
  {/* BIDANG SENG MIRING BESAR dari bubungan tinggi ke talang di atas kepala tokoh */}
  <group position={[0, 3.05, -0.55]} rotation={[0.42, 0, 0]}>
    <M m={m.zinc} s={[8.6, 0.07, 3.6]} />
  </group>
  <ZincRidges cx={0} cy={3.12} cz={-0.55} w={8.6} len={3.6} ang={0.42} />
  <M g={G.cyl} m={m.post} p={[0, 3.82, -2.15]} s={[0.09, 8.6, 0.09]} r={[0, 0, Math.PI / 2]} />
  {/* talang glossy foreground atas + pipa turun kanan */}
  <M g={G.cyl} m={MAT.zincGloss as any} p={[0, 2.34, 1.08]} s={[0.09, 8.6, 0.09]} r={[0, 0, Math.PI / 2]} />
  <Tb a={[3.35, 2.34, 1.08]} b={[3.35, 0.25, 1.08]} r={0.055} m={MAT.zincGloss as any} />
  <Streak p={[-1.2, 3.28, -0.15]} s={[3.6, 0.3]} r={[-Math.PI / 2 + 0.42, 0, 0.15]} m={GM.mid} />
  <Streak p={[1.9, 2.86, 0.62]} s={[2.6, 0.2]} r={[-Math.PI / 2 + 0.42, 0, 0.15]} m={GM.strong} />
  {/* sepasang sandal REBAH di seng, besar dan kelihatan */}
  <Sandal p={[0.95, 2.16, 1.28]} r={[-Math.PI / 2 + 0.75, 0, 0.18]} s={2.3} />
  <Sandal p={[1.62, 2.2, 1.22]} r={[-Math.PI / 2 + 0.75, 0, -0.14]} s={2.3} />
  {/* tiang penyangga talang dua sisi frame */}
  {[-3.3, 3.3].map((x, i) => <M key={i} m={m.post} p={[x, 1.17, 1.08]} s={[0.14, 2.34, 0.14]} />)}
  {/* foreground: pot + ember + batu tepi jalan */}
  {Pot({x: -2.5, z: 1.7, s: 1.25})} {Pot({x: 2.65, z: 1.85, s: 1.1})}
  <M g={G.cyl} m={m.box2} p={[-3.15, 0.24, 1.15]} s={[0.26, 0.48, 0.26]} />
  <Grass seed={101} />
</group></Ink>; };

// ---- DIORAMA 1: interior lorong rak — rak dua sisi konvergen ke pintu terang jauh ----
const Diorama1: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <M m={m.counterTop} p={[0, -0.05, -1.6]} s={[7.4, 0.1, 9.5]} />
  {/* dinding + langit-langit lorong */}
  <M m={m.wallBlue} p={[-2.55, 1.6, -1.6]} s={[0.16, 3.2, 9.5]} />
  <M m={m.wallYel} p={[2.55, 1.6, -1.6]} s={[0.16, 3.2, 9.5]} />
  <M m={m.wallMint} p={[0, 3.22, -1.6]} s={[5.3, 0.14, 9.5]} />
  {[0.9, -1.1, -3.1].map((z, i) => <M key={'beam' + i} m={m.post} p={[0, 3.02, z]} s={[5.2, 0.16, 0.16]} />)}
  {/* pintu terang di ujung lorong (background) */}
  <M m={m.skyH} p={[0, 1.45, -6.25]} s={[1.7, 2.9, 0.08]} sh={false} />
  <M m={m.post} p={[-0.92, 1.45, -6.2]} s={[0.14, 2.9, 0.1]} /><M m={m.post} p={[0.92, 1.45, -6.2]} s={[0.14, 2.9, 0.1]} />
  {/* rak bertingkat dua sisi penuh kotak/toples, makin jauh makin kecil perspektif */}
  {[-1, 1].map((side) => <group key={'rack' + side}>
    {[0.45, 1.15, 1.85, 2.5].map((y, lvl) => <group key={'lvl' + lvl}>
      <M m={m.shelf} p={[side * 2.08, y, -1.7]} s={[0.78, 0.05, 7.6]} />
      {Array.from({length: 9}, (_, i) => <M key={i} m={[m.box1, m.box2, m.box3, m.box4][(i + lvl) % 4]}
        p={[side * 2.08, y + 0.2, 1.55 - i * 0.82]} s={[0.58, 0.36, 0.62]} />)}
    </group>)}
    {[1.9, -0.6, -3.1, -5.2].map((z, i) => <M key={'up' + i} m={m.post} p={[side * 1.72, 1.45, z]} s={[0.09, 2.9, 0.09]} />)}
  </group>)}
  {/* toples kerupuk kaca glossy di rak depan */}
  {[-1.95, 1.95].map((x, i) => <group key={'jar' + i} position={[x, 1.18, 1.35]}>
    <M g={G.cyl} m={m.glass} p={[0, 0.26, 0]} s={[0.2, 0.52, 0.2]} sh={false} />
    <M g={G.cyl} m={m.kerupuk} p={[0, 0.19, 0]} s={[0.19, 0.38, 0.19]} sh={false} />
    <M g={G.cyl} m={m.jarLid} p={[0, 0.55, 0]} s={[0.21, 0.06, 0.21]} />
    <Streak p={[-0.08, 0.3, 0.2]} s={[0.04, 0.4]} r={[0, 0, 0.12]} m={GM.strong} />
  </group>)}
  {/* renteng sachet gantung melintang lorong */}
  {[0.55, -1.7].map((z, r) => <group key={'sac' + r}>
    <Tb a={[-1.7, 2.72, z]} b={[1.7, 2.72, z]} r={0.014} m={m.post} />
    {Array.from({length: 7}, (_, i) => <M key={i} m={[m.box3, m.box1, m.box2][i % 3]}
      p={[-1.35 + i * 0.45, 2.42, z]} s={[0.3, 0.56, 0.03]} r={[0, 0.1 * Math.sin(t * 1.5 + i + r), 0]} sh={false} />)}
  </group>)}
  {/* lampu gantung berderet ke dalam + practical light hangat */}
  {[1.3, -0.9, -3.1].map((z, i) => <group key={'lamp' + i}>
    <Tb a={[0, 3.15, z]} b={[0, 2.78, z]} r={0.01} m={m.cable} />
    <M g={G.cone} m={m.box3} p={[0, 2.7, z]} s={[0.24, 0.18, 0.24]} />
    <mesh position={[0, 2.58, z]}><sphereGeometry args={[0.075, 12, 10]} /><primitive object={MAT.bulb} attach="material" /></mesh>
  </group>)}
  <pointLight position={[0, 2.45, 0.8]} intensity={9} distance={6} decay={1.8} color="#ffc37a" />
  {/* foreground: kardus + toples kecil tepi bawah frame saja */}
  <M m={m.box4} p={[-1.85, 0.24, 1.9]} s={[0.62, 0.48, 0.52]} r={[0, 0.3, 0]} />
  <M m={m.box1} p={[1.9, 0.2, 1.95]} s={[0.55, 0.4, 0.48]} r={[0, -0.25, 0]} />
</group></Ink>; };

// ---- DIORAMA 2: gang sempit — dinding bata + papan dua sisi, jemuran di atas kepala ----
const Diorama2: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Clouds t={t} y={6.4} />
  <M m={m.curb} p={[0, -0.05, -1.2]} s={[3.1, 0.1, 10]} />
  {/* dinding kiri bata (wallPink) tinggi, kanan papan — gang menyempit ke belakang */}
  <group position={[-2.35, 0, -1.2]} rotation={[0, 0.07, 0]}>
    <M m={m.wallPink} p={[0, 1.9, 0]} s={[0.22, 3.8, 10]} />
    <M m={m.tile} p={[-0.35, 4.05, 0]} s={[1.5, 0.09, 10]} r={[0, 0, 0.42]} />
    {[1.8, -0.6, -3.0].map((z, i) => <group key={'w' + i}>
      <M m={m.frame} p={[0.13, 2.35, z]} s={[0.06, 1.05, 0.9]} /><M m={m.win} p={[0.15, 2.35, z]} s={[0.05, 0.9, 0.75]} sh={false} />
    </group>)}
    <M m={MAT.moss as any} p={[0.14, 0.22, 1.2]} s={[0.06, 0.44, 2.6]} sh={false} />
  </group>
  <group position={[2.35, 0, -1.2]} rotation={[0, -0.07, 0]}>
    <M m={m.wallPink} p={[0, 1.7, 0]} s={[0.2, 3.4, 10]} />
    <M m={m.zinc} p={[0.4, 3.62, 0]} s={[1.7, 0.07, 10]} r={[0, 0, -0.38]} />
    <M m={m.door} p={[-0.13, 1.0, -1.9]} s={[0.07, 2.0, 0.95]} />
  </group>
  {/* ujung gang: cahaya + rumah jauh */}
  <M m={m.skyH} p={[0, 1.9, -6.3]} s={[3.4, 3.8, 0.1]} sh={false} />
  <M m={m.wallYel} p={[-0.9, 1.1, -5.9]} s={[1.7, 2.2, 0.3]} /><M m={m.tile} p={[-0.9, 2.45, -5.9]} s={[2.0, 0.09, 0.9]} r={[0.5, 0, 0]} />
  {/* jemuran dua tali diagonal di atas kepala tokoh */}
  {[[2.95, 1.15], [3.25, -0.85]].map(([y, z], r) => <group key={'jem' + r}>
    <Tb a={[-2.25, y, z]} b={[2.25, y - 0.18, z - 0.5]} r={0.013} m={m.cable} />
    {[m.box3, m.frame, m.box2, m.box1, m.wallMint].map((mm, i) =>
      <M key={i} m={mm} p={[-1.7 + i * 0.85, y - 0.42 - i * 0.035, z - i * 0.1]} s={[0.56, 0.8, 0.03]}
        r={[0, 0.16 * Math.sin(t * 1.7 + i + r * 2), 0]} />)}
  </group>)}
  {/* genangan planar reflection + ember + kardus foreground */}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.35, 0.03, 1.65]} scale={[1.15, 0.62, 1]} material={MAT.puddle} receiveShadow>
    <circleGeometry args={[0.72, 28]} /></mesh>
  <Streak p={[0.35, 0.05, 1.65]} s={[0.9, 0.16]} r={[-Math.PI / 2, 0, 0.3]} m={GM.mid} />
  <M g={G.cyl} m={m.box2} p={[-1.28, 0.26, 1.55]} s={[0.27, 0.52, 0.27]} />
  <M m={m.box4} p={[1.3, 0.28, 1.35]} s={[0.6, 0.56, 0.55]} r={[0, 0.3, 0]} />
  <M m={m.box1} p={[1.28, 0.76, 1.38]} s={[0.5, 0.42, 0.47]} r={[0, -0.15, 0]} />
  {Pot({x: -1.35, z: -0.35, s: 1.05})} {Pot({x: 1.4, z: -2.6, s: 0.95})}
  {/* kabel listrik menyilang atas gang */}
  <Tb a={[-1.8, 3.9, 2.0]} b={[1.8, 3.55, -2.4]} r={0.015} m={m.cable} />
  <Tb a={[1.8, 3.8, 1.6]} b={[-1.8, 3.45, -3.2]} r={0.013} m={m.cable} />
</group></Ink>; };

// ---- DIORAMA 3: halaman sumur melingkar — paving cincin, sumur tengah, kanopi pisang ----
const Diorama3: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  <M g={G.cyl32} m={m.yard} p={[0, -0.07, -0.4]} s={[5.6, 0.14, 5.6]} />
  {/* cincin paving konsentris layout melingkar */}
  {[3.1, 2.35, 1.6].map((r, i) => <mesh key={'ring' + i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015 + i * 0.008, -0.4]} receiveShadow>
    <ringGeometry args={[r - 0.3, r, 44]} /><meshStandardMaterial color={['#cbb28c', '#c9b18c', '#bfa87e'][i]} roughness={0.9} /></mesh>)}
  {/* sumur batu melingkar tengah-belakang + katrol timba */}
  <group position={[1.45, 0, -2.05]}>
    <M g={G.cyl32} m={m.curb} p={[0, 0.42, 0]} s={[0.95, 0.84, 0.95]} />
    <M g={G.cyl32} m={MAT.stone as any} p={[0, 0.88, 0]} s={[1.02, 0.12, 1.02]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.86, 0]} material={MAT.puddle}><circleGeometry args={[0.8, 32]} /></mesh>
    <Streak p={[-0.25, 0.9, 0.15]} s={[0.7, 0.13]} r={[-Math.PI / 2, 0, 0.35]} m={GM.strong} />
    <Tb a={[-1.05, 0, 0]} b={[-1.05, 2.15, 0]} r={0.055} m={m.post} /><Tb a={[1.05, 0, 0]} b={[1.05, 2.15, 0]} r={0.055} m={m.post} />
    <Tb a={[-1.05, 2.15, 0]} b={[1.05, 2.15, 0]} r={0.045} m={m.post} />
    <M m={m.tile} p={[0, 2.52, -0.42]} s={[2.9, 0.08, 1.25]} r={[-0.45, 0, 0]} />
    <M m={m.tile} p={[0, 2.52, 0.42]} s={[2.9, 0.08, 1.25]} r={[0.45, 0, 0]} />
    <Tb a={[0, 2.15, 0]} b={[0, 1.45, 0]} r={0.012} m={m.cable} />
    <M g={G.cyl} m={m.box3} p={[0, 1.28, 0]} s={[0.2, 0.34, 0.2]} />
    <M g={G.cyl} m={m.glass} p={[0, 1.44, 0]} s={[0.18, 0.03, 0.18]} sh={false} />
  </group>
  {/* kanopi pisang melengkung dua sisi + kelapa belakang */}
  {Banana({x: -2.35, z: -1.35, s: 1.2, t, ry: 0.5})} {Banana({x: 2.45, z: -1.55, s: 1.1, t, ry: -0.6})}
  <group position={[4.3, 0, -3.6]}><Tb a={[0, 0, 0]} b={[0.8, 6.4, 0.2]} r={0.15} m={m.trunk} />
    {Array.from({length: 7}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0.8, 6.4, 0.2]}
      rotation={[1.1, j / 7 * Math.PI * 2, 0]} scale={[0.6, 2.4, 1]} />)}</group>
  {/* pagar bambu melengkung mengikuti cincin halaman */}
  {Array.from({length: 13}, (_, i) => { const a = Math.PI * (0.08 + i * 0.07);
    return <M key={'fence' + i} g={G.cyl8} m={m.bench} p={[Math.cos(a) * 4.35, 0.42, -0.4 - Math.sin(a) * 3.4]} s={[0.045, 0.84, 0.045]} />; })}
  {Pot({x: -2.35, z: 1.55, s: 1.2})} {Pot({x: 2.45, z: 1.7, s: 1.05})}
  <M g={G.cyl} m={m.box2} p={[1.95, 0.22, 0.95]} s={[0.24, 0.44, 0.24]} />
  <Grass seed={303} />
</group></Ink>; };

// ---- DIORAMA 4: tangga bambu diagonal raksasa membelah frame, Pak Darto di atas ----
const Diorama4: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  <M m={m.yard} p={[0, -0.06, 0.4]} s={[13, 0.12, 9]} />
  {/* dinding + bidang seng miring belakang tangga */}
  <M m={m.wallYel} p={[0.6, 1.15, -1.9]} s={[8.2, 2.3, 0.18]} />
  <group position={[0.6, 3.0, -1.15]} rotation={[0.4, 0, 0]}><M m={m.zinc} s={[8.8, 0.07, 3.1]} /></group>
  <ZincRidges cx={0.6} cy={3.07} cz={-1.15} w={8.8} len={3.1} ang={0.4} />
  <Streak p={[2.0, 3.05, -0.55]} s={[2.8, 0.22]} r={[-Math.PI / 2 + 0.4, 0, 0.12]} m={GM.strong} />
  {/* TANGGA BAMBU DIAGONAL dari foreground kiri-bawah ke atap kanan-atas */}
  <Tb a={[-1.65, 0.02, 1.55]} b={[1.55, 3.05, -0.75]} r={0.06} m={m.bench} />
  <Tb a={[-1.05, 0.02, 1.75]} b={[2.1, 3.05, -0.55]} r={0.06} m={m.bench} />
  {Array.from({length: 9}, (_, i) => { const u = 0.08 + i * 0.105;
    return <Tb key={'rung' + i} a={[-1.65 + 3.2 * u, 3.03 * u, 1.55 - 2.3 * u]} b={[-1.05 + 3.15 * u, 3.03 * u, 1.75 - 2.3 * u]} r={0.04} m={m.post} />; })}
  {/* sandal di seng dekat ujung tangga */}
  <Sandal p={[1.85, 2.78, -0.42]} r={[-Math.PI / 2 + 0.4, 0, 0.15]} s={1.7} />
  <Sandal p={[2.38, 2.84, -0.55]} r={[-Math.PI / 2 + 0.4, 0, -0.12]} s={1.7} />
  {/* bangku + ember + tumpukan genteng foreground */}
  <M m={m.bench} p={[-2.35, 0.52, 1.35]} s={[0.85, 0.08, 0.5]} />
  {[[-0.32, -0.17], [0.32, -0.17], [-0.32, 0.17], [0.32, 0.17]].map(([lx, lz], j) =>
    <M key={'bk' + j} m={m.bench} p={[-2.35 + lx, 0.26, 1.35 + lz]} s={[0.07, 0.52, 0.07]} />)}
  <M g={G.cyl} m={m.box3} p={[2.55, 0.24, 1.45]} s={[0.27, 0.48, 0.27]} />
  {[0, 1, 2].map((i) => <M key={'gt' + i} m={m.tile} p={[-3.0, 0.12 + i * 0.14, 0.55]} s={[0.85, 0.09, 0.6]} r={[0, 0.12 * i, 0]} />)}
  {Banana({x: -3.6, z: -1.2, s: 1.05, t})}
  <Grass seed={404} />
</group></Ink>; };

// ---- DIORAMA 5: di atas seng bergelombang — gelombang seng foreground, langit + antena ----
const Diorama5: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Clouds t={t} y={4.6} /><Hills />
  {/* bidang seng miring tempat Pak Darto berdiri */}
  <group position={[0, 1.75, -1.55]} rotation={[0.34, 0, 0]}><M m={m.zinc} s={[9.5, 0.08, 3.4]} /></group>
  <ZincRidges cx={0} cy={1.83} cz={-1.55} w={9.5} len={3.4} ang={0.34} />
  <Streak p={[-1.6, 1.95, -0.35]} s={[3.2, 0.26]} r={[-Math.PI / 2 + 0.34, 0, 0.14]} m={GM.mid} />
  <Streak p={[2.1, 1.62, 0.45]} s={[2.4, 0.18]} r={[-Math.PI / 2 + 0.34, 0, 0.14]} m={GM.strong} />
  {/* bubungan + genteng nok di belakang atas */}
  <M g={G.cyl} m={m.post} p={[0, 2.42, -2.95]} s={[0.1, 9.5, 0.1]} r={[0, 0, Math.PI / 2]} />
  {Array.from({length: 12}, (_, i) => <M key={'nok' + i} g={G.cyl} m={m.tile} p={[-4.1 + i * 0.75, 2.52, -2.95]} s={[0.3, 0.62, 0.3]} r={[0, 0, Math.PI / 2]} />)}
  {/* gelombang seng FOREGROUND bawah frame (rusuk besar dekat kamera) */}
  {[-2.6, -1.55, -0.5, 0.55, 1.6, 2.65].map((x, i) => (
    <mesh key={'wave' + i} position={[x, -0.28, 2.7]} rotation={[0.34, 0, 0]} material={i % 3 === 2 ? MAT.zincRust : MAT.zincGloss} castShadow receiveShadow>
      <boxGeometry args={[0.16, 0.14, 2.4]} /></mesh>))}
  {/* antena TV + kabel + layangan nyangkut */}
  <Tb a={[-3.15, 1.9, -2.2]} b={[-3.15, 4.9, -2.2]} r={0.03} m={m.pole} />
  {[4.75, 4.35, 3.95].map((y, i) => <Tb key={'ant' + i} a={[-3.15 - (0.75 - i * 0.18), y, -2.2]} b={[-3.15 + (0.75 - i * 0.18), y, -2.2]} r={0.018} m={m.pole} />)}
  <Tb a={[-3.15, 4.4, -2.2]} b={[0.4, 2.6, -2.9]} r={0.01} m={m.cable} />
  <M m={m.box3} p={[-1.85, 3.62, -2.55]} s={[0.42, 0.55, 0.02]} r={[0, 0.3, 0.5]} sh={false} />
  {/* cerobong + tangki air tetangga di kejauhan kanan */}
  <M m={m.wallBlue} p={[4.15, 1.15, -3.4]} s={[2.2, 2.3, 1.6]} />
  <M m={m.tile} p={[4.15, 2.62, -3.4]} s={[2.6, 0.09, 2.1]} r={[0.42, 0, 0]} />
  <M g={G.cyl32} m={m.box2} p={[3.35, 3.25, -3.55]} s={[0.42, 0.85, 0.42]} />
  <Streak p={[3.18, 3.3, -3.1]} s={[0.09, 0.65]} r={[0, 0, 0.1]} m={GM.strong} />
  {/* kucing siluet di bubungan (penyebab cerita) */}
  <group position={[-2.15, 2.62, -2.9]}>
    <M g={G.sph} m={m.hand} s={[0.3, 0.2, 0.18]} sh={false} />
    <M g={G.sph} m={m.hand} p={[0.3, 0.14, 0]} s={[0.15, 0.15, 0.15]} sh={false} />
    <M g={G.cone} m={m.hand} p={[0.24, 0.3, 0.07]} s={[0.06, 0.13, 0.06]} sh={false} />
    <M g={G.cone} m={m.hand} p={[0.24, 0.3, -0.07]} s={[0.06, 0.13, 0.06]} sh={false} />
    <Tb a={[-0.28, 0.05, 0]} b={[-0.55, 0.42 + 0.06 * Math.sin(t * 2.2), 0]} r={0.035} m={m.hand} />
  </group>
</group></Ink>; };

// ---- DIORAMA 6: jalan kampung menurun — aspal miring, tiang berderet perspektif ----
const Diorama6: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  {/* bidang jalan menurun dari kiri-atas ke kanan-bawah */}
  <group position={[0, 0.05, 0.7]} rotation={[0, 0, -0.085]}>
    <M m={m.road} s={[15, 0.1, 4.6]} />
    {[-4.5, -2.7, -0.9, 0.9, 2.7, 4.5].map((x, i) =>
      <M key={'mark' + i} m={m.frame} p={[x, 0.07, 0.7]} s={[1.15, 0.03, 0.18]} sh={false} />)}
    <M m={m.curb} p={[0, 0.09, -1.65]} s={[15, 0.14, 0.32]} />
    <M m={m.curb} p={[0, 0.09, 2.25]} s={[15, 0.14, 0.32]} />
  </group>
  <mesh rotation={[-Math.PI / 2, 0, 0.085]} position={[1.9, 0.06, 2.15]} scale={[1.3, 0.6, 1]} material={MAT.puddle} receiveShadow>
    <circleGeometry args={[0.72, 28]} /></mesh>
  {/* rumah bertangga menurun mengikuti jalan */}
  {[[-4.6, 0.72, m.wallMint], [-1.55, 0.46, m.wallYel], [1.55, 0.2, m.wallPink], [4.6, -0.05, m.wallBlue]].map(([x, y, wall]: any, i) => (
    <group key={'house' + i} position={[x, y, -2.35]}>
      <M m={wall} p={[0, 1.25, 0]} s={[2.7, 2.5, 2.0]} />
      <M m={m.tile} p={[0, 2.82, -0.55]} s={[3.15, 0.09, 1.55]} r={[-0.5, 0, 0]} />
      <M m={m.tile} p={[0, 2.82, 0.55]} s={[3.15, 0.09, 1.55]} r={[0.5, 0, 0]} />
      <M m={m.door} p={[-0.62, 0.9, 1.03]} s={[0.72, 1.8, 0.07]} />
      <M m={m.frame} p={[0.62, 1.45, 1.03]} s={[0.95, 0.8, 0.06]} /><M m={m.win} p={[0.62, 1.45, 1.07]} s={[0.8, 0.65, 0.05]} sh={false} />
    </group>))}
  {/* tiang listrik berderet mengecil ke kanan + kabel melengkung */}
  {[[-3.9, 0.62, 1], [-0.4, 0.32, 0.88], [3.1, 0.02, 0.76]].map(([x, y, s]: any, i) => <group key={'pole' + i} position={[x, y, -0.55]} scale={[s, s, s]}>
    <M g={G.cyl8} m={m.pole} p={[0, 3.1, 0]} s={[0.1, 6.2, 0.1]} />
    <M m={m.pole} p={[0, 5.85, 0]} s={[1.45, 0.09, 0.09]} />
    <M g={G.cyl} m={m.frame} p={[-0.5, 5.66, 0]} s={[0.075, 0.2, 0.075]} />
    <M g={G.cyl} m={m.frame} p={[0.5, 5.66, 0]} s={[0.075, 0.2, 0.075]} />
  </group>)}
  <Tb a={[-4.4, 6.05, -0.95]} b={[-0.85, 5.35, -0.95]} r={0.015} m={m.cable} />
  <Tb a={[-0.85, 5.35, -0.95]} b={[2.72, 4.62, -0.95]} r={0.015} m={m.cable} />
  <Tb a={[-3.4, 6.05, -0.95]} b={[0.05, 5.35, -0.95]} r={0.013} m={m.cable} />
  {/* motor parkir foreground kiri + pot kanan */}
  <group position={[-2.75, 0.28, 1.95]} rotation={[0, 0.5, 0]}>
    <M g={G.torus} m={m.tire} p={[-0.42, 0.26, 0]} s={[0.26, 0.26, 0.5]} />
    <M g={G.torus} m={m.tire} p={[0.45, 0.26, 0]} s={[0.26, 0.26, 0.5]} />
    <M m={m.box2} p={[0.02, 0.55, 0]} s={[0.95, 0.34, 0.3]} r={[0, 0, 0.1]} />
    <M m={m.hand} p={[-0.18, 0.82, 0]} s={[0.62, 0.13, 0.34]} />
    <Tb a={[0.42, 0.55, 0]} b={[0.62, 1.02, 0]} r={0.035} m={m.rim} />
    <Streak p={[0.05, 0.62, 0.17]} s={[0.55, 0.08]} r={[0, 0, -0.2]} m={GM.mid} />
  </group>
  {Pot({x: 2.9, z: 1.75, s: 1.15, y: -0.12})}
  <Grass seed={606} />
</group></Ink>; };

// ---- DIORAMA 7: teras rumah panggung — platform tinggi, tangga foreground, railing ----
const Diorama7: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  <M m={m.yard} p={[0, -0.06, 1.2]} s={[13, 0.12, 8]} />
  {/* badan rumah panggung di belakang */}
  <M m={m.wallBlue} p={[0, 2.15, -2.15]} s={[7.8, 3.1, 0.22]} />
  <M m={m.door} p={[0, 1.85, -2.0]} s={[1.05, 2.5, 0.09]} />
  {[-2.6, 2.6].map((x, i) => <group key={'win' + i}>
    <M m={m.frame} p={[x, 2.45, -2.0]} s={[1.35, 1.25, 0.08]} />
    <M m={m.win} p={[x, 2.45, -1.95]} s={[1.15, 1.05, 0.06]} sh={false} />
    <M m={m.box3} p={[x - 0.82, 2.45, -1.97]} s={[0.3, 1.25, 0.06]} /><M m={m.box3} p={[x + 0.82, 2.45, -1.97]} s={[0.3, 1.25, 0.06]} />
  </group>)}
  {/* atap genteng besar menjorok di atas teras */}
  <M m={m.tile} p={[0, 4.25, -1.55]} s={[8.8, 0.1, 3.4]} r={[0.46, 0, 0]} />
  {Array.from({length: 14}, (_, i) => <M key={'gt' + i} m={m.tile} p={[-3.9 + i * 0.6, 3.72, -0.28]} s={[0.5, 0.08, 0.55]} r={[0.46, 0, 0]} sh={false} />)}
  {/* PLATFORM PANGGUNG kayu + tiang penyangga + kolong gelap */}
  <M m={m.bench} p={[0, 0.5, -0.55]} s={[7.4, 0.16, 3.3]} />
  <M m={m.hand} p={[0, 0.2, -0.55]} s={[7.0, 0.44, 2.9]} sh={false} />
  {[-3.4, -1.7, 0, 1.7, 3.4].map((x, i) => <M key={'stilt' + i} m={m.post} p={[x, 0.22, 1.0]} s={[0.16, 0.5, 0.16]} />)}
  {[-3.45, 3.45].map((x, i) => <M key={'pillar' + i} m={m.post} p={[x, 2.05, 0.95]} s={[0.17, 3.1, 0.17]} />)}
  <M m={m.post} p={[0, 3.55, 0.95]} s={[7.1, 0.16, 0.16]} />
  {/* railing teras dua sisi, tengah terbuka buat tangga */}
  {[-1, 1].map((side) => <group key={'rail' + side}>
    <M m={m.bench} p={[side * 2.45, 1.32, 1.02]} s={[2.5, 0.07, 0.07]} />
    <M m={m.bench} p={[side * 2.45, 0.95, 1.02]} s={[2.5, 0.05, 0.05]} />
    {Array.from({length: 6}, (_, i) => <M key={i} m={m.bench} p={[side * (1.35 + i * 0.45), 1.0, 1.02]} s={[0.05, 0.72, 0.05]} />)}
  </group>)}
  {/* TANGGA kayu foreground tengah turun ke halaman */}
  {[0, 1, 2, 3].map((i) => <M key={'step' + i} m={m.plankD} p={[0, 0.42 - i * 0.13, 1.35 + i * 0.34]} s={[1.7, 0.09, 0.4]} />)}
  <Tb a={[-0.92, 1.15, 1.15]} b={[-0.92, 0.55, 2.55]} r={0.04} m={m.post} />
  <Tb a={[0.92, 1.15, 1.15]} b={[0.92, 0.55, 2.55]} r={0.04} m={m.post} />
  {/* kursi rotan + meja kopi + keset di platform */}
  {[-2.55, 2.55].map((x, i) => <group key={'chair' + i} position={[x, 0.58, -0.9]} rotation={[0, i ? -0.35 : 0.35, 0]}>
    <M m={m.bench} p={[0, 0.42, 0]} s={[0.62, 0.07, 0.58]} /><M m={m.bench} p={[0, 0.85, -0.28]} s={[0.62, 0.85, 0.07]} r={[-0.14, 0, 0]} />
    {[[-0.26, -0.23], [0.26, -0.23], [-0.26, 0.23], [0.26, 0.23]].map(([lx, lz], j) =>
      <M key={j} m={m.post} p={[lx, 0.21, lz]} s={[0.06, 0.42, 0.06]} />)}
  </group>)}
  <M g={G.cyl32} m={m.counterWood} p={[2.55, 1.02, -0.05]} s={[0.42, 0.06, 0.42]} />
  <M g={G.cyl} m={m.post} p={[2.55, 0.8, -0.05]} s={[0.06, 0.42, 0.06]} />
  <Steam x={2.5} y={1.18} z={-0.05} t={t} n={4} />
  <M m={m.box3} p={[0, 0.6, 0.55]} s={[1.5, 0.03, 0.7]} sh={false} />
  <M m={m.box1} p={[0, 0.615, 0.55]} s={[1.25, 0.03, 0.5]} sh={false} />
  {Pot({x: -3.15, z: 0.55, s: 1.1, y: 0.58})} {Pot({x: 3.2, z: 1.9, s: 1.2})}
  <Grass seed={707} />
</group></Ink>; };

// ---- DIORAMA 8: gerobak gorengan CLOSE foreground kanan + payung raksasa ----
const Diorama8: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} />
  <M m={m.yard} p={[0, -0.06, 0.3]} s={[13, 0.12, 9]} />
  <M m={m.road} p={[0, 0.01, 3.1]} s={[13, 0.04, 2.8]} />
  {/* latar jauh: deret rumah kecil + pisang (bukan warung) */}
  {[[-4.4, m.wallYel], [-1.2, m.wallBlue], [2.2, m.wallPink], [5.2, m.wallMint]].map(([x, wall]: any, i) => (
    <group key={'far' + i} position={[x, 0, -3.6]}>
      <M m={wall} p={[0, 1.05, 0]} s={[2.5, 2.1, 1.7]} />
      <M m={m.tile} p={[0, 2.42, 0]} s={[2.9, 0.09, 2.2]} r={[0.48, 0, 0]} />
      <M m={m.win} p={[0.5, 1.25, 0.88]} s={[0.75, 0.7, 0.06]} sh={false} />
    </group>))}
  {Banana({x: -3.4, z: -2.2, s: 1.1, t})}
  {/* GEROBAK BESAR foreground kanan: etalase kaca, roda, kompor, LPG */}
  <group position={[2.5, 0, 0.65]} rotation={[0, -0.32, 0]}>
    <M m={m.cartBody} p={[0, 0.78, 0]} s={[1.9, 1.15, 1.0]} />
    <M m={m.cartTrim} p={[0, 1.38, 0]} s={[1.96, 0.07, 1.06]} />
    <M m={m.goreng} p={[-0.25, 1.68, 0]} s={[1.25, 0.5, 0.85]} />
    <M m={m.glass} p={[-0.25, 1.7, 0]} s={[1.32, 0.58, 0.92]} sh={false} />
    <M m={m.cartTrim} p={[-0.25, 2.02, 0]} s={[1.38, 0.06, 0.98]} />
    <Streak p={[-0.75, 1.72, 0.48]} s={[0.07, 0.5]} r={[0, 0, 0.3]} m={GM.strong} />
    <Streak p={[0.15, 1.68, 0.48]} s={[0.05, 0.42]} r={[0, 0, 0.3]} m={GM.mid} />
    {[-0.62, 0.62].map((x, i) => <group key={'wheel' + i} position={[x, 0.34, 0.56]}>
      <mesh geometry={G.torus} material={m.tire} scale={[0.34, 0.34, 0.55]} />
      <M g={G.cyl} m={m.rim} s={[0.06, 0.08, 0.06]} r={[Math.PI / 2, 0, 0]} sh={false} />
      {[0, 1, 2].map((j) => <M key={j} m={m.rim} s={[0.6, 0.035, 0.035]} r={[0, 0, j * Math.PI / 3]} sh={false} />)}
    </group>)}
    {/* kompor + wajan + api + uap */}
    <M m={m.stoveBody} p={[0.72, 1.45, 0.05]} s={[0.52, 0.12, 0.52]} />
    <M g={G.cyl32} m={m.wok} p={[0.72, 1.6, 0.05]} s={[0.34, 0.14, 0.34]} />
    <M g={G.cone} m={m.box1} p={[0.72, 1.48, 0.05]} s={[0.16, 0.2 + 0.03 * Math.sin(t * 17), 0.16]} sh={false} />
    <Steam x={0.72} y={1.78} z={0.05} t={t} n={7} />
    {/* tabung LPG melon + selang */}
    <group position={[1.25, 0, 0.55]}>
      <M g={G.sph} m={m.tubeG} p={[0, 0.34, 0]} s={[0.26, 0.36, 0.26]} />
      <M g={G.cyl} m={m.rim} p={[0, 0.74, 0]} s={[0.07, 0.1, 0.07]} />
      <Streak p={[-0.14, 0.4, 0.22]} s={[0.06, 0.5]} r={[0, 0, 0.12]} m={GM.strong} />
    </group>
    <Tb a={[1.25, 0.78, 0.55]} b={[0.85, 1.42, 0.2]} r={0.018} m={m.hose} />
    {/* tiang + PAYUNG RAKSASA menaungi gerobak */}
    <Tb a={[0.55, 0.4, -0.35]} b={[0.55, 3.35, -0.35]} r={0.04} m={m.post} />
    <M g={G.cone} m={m.box1} p={[0.55, 3.55, -0.35]} s={[2.15, 0.75, 2.15]} />
    <M g={G.cone} m={m.box3} p={[0.55, 3.62, -0.35]} s={[1.45, 0.62, 1.45]} />
    <M g={G.sph} m={m.box3} p={[0.55, 4.05, -0.35]} s={[0.09, 0.14, 0.09]} sh={false} />
  </group>
  {/* krat botol + galon + kursi bakso foreground kiri */}
  {[0, 1].map((r) => <group key={'krat' + r} position={[-2.65, 0.26 + r * 0.52, 1.5]}>
    <M m={r ? m.box2 : m.box3} s={[0.66, 0.48, 0.5]} />
    {[-0.2, 0, 0.2].map((lx, j) => <M key={j} g={G.cyl} m={m.glass} p={[lx, 0.34, 0]} s={[0.06, 0.22, 0.06]} sh={false} />)}
  </group>)}
  <group position={[-1.85, 0, 1.95]}>
    <M g={G.cyl} m={m.glass} p={[0, 0.38, 0]} s={[0.22, 0.66, 0.22]} sh={false} />
    <M g={G.cyl} m={m.box2} p={[0, 0.78, 0]} s={[0.08, 0.14, 0.08]} />
    <Streak p={[-0.12, 0.42, 0.2]} s={[0.05, 0.5]} r={[0, 0, 0.1]} m={GM.strong} />
  </group>
  {[-2.2, -0.55].map((x, i) => <group key={'stool' + i} position={[x, 0, 2.35]} rotation={[0, 0.4 - i * 0.7, 0]}>
    <M m={i ? m.box2 : m.box3} p={[0, 0.46, 0]} s={[0.46, 0.06, 0.44]} />
    <M m={i ? m.box2 : m.box3} p={[0, 0.82, -0.21]} s={[0.46, 0.68, 0.06]} />
    {[[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]].map(([lx, lz], j) =>
      <M key={j} m={i ? m.box2 : m.box3} p={[lx, 0.23, lz]} s={[0.055, 0.46, 0.055]} />)}
  </group>)}
  <Grass seed={808} />
</group></Ink>; };

// ---- DIORAMA 9: pos ronda kayu terbuka — atap piramida genteng, bangku keliling ----
const Diorama9: React.FC<{t: number}> = ({t}) => { const m = KM(); return <Ink><group>
  <Hills /><Clouds t={t} y={6.0} />
  <M g={G.cyl32} m={m.yard} p={[0, -0.07, 0]} s={[6.2, 0.14, 6.2]} />
  {/* platform kayu pos */}
  <M m={m.bench} p={[0, 0.3, -0.35]} s={[5.6, 0.16, 4.3]} />
  {[-2.55, -0.85, 0.85, 2.55].map((x, i) => <M key={'base' + i} m={m.post} p={[x, 0.12, 1.55]} s={[0.18, 0.28, 0.18]} />)}
  {/* empat tiang sudut + balok keliling */}
  {[[-2.55, 1.55], [2.55, 1.55], [-2.55, -2.25], [2.55, -2.25]].map(([x, z], i) =>
    <M key={'post' + i} g={G.cyl8} m={m.post} p={[x, 1.85, z]} s={[0.11, 3.0, 0.11]} />)}
  <M m={m.post} p={[0, 3.32, 1.55]} s={[5.4, 0.15, 0.15]} />
  <M m={m.post} p={[0, 3.32, -2.25]} s={[5.4, 0.15, 0.15]} />
  <Tb a={[-2.55, 3.32, 1.55]} b={[-2.55, 3.32, -2.25]} r={0.07} m={m.post} sq />
  <Tb a={[2.55, 3.32, 1.55]} b={[2.55, 3.32, -2.25]} r={0.07} m={m.post} sq />
  {/* ATAP PIRAMIDA genteng dua tingkat */}
  <M g={G.cone} m={m.tile} p={[0, 4.35, -0.35]} s={[4.35, 1.85, 3.55]} r={[0, Math.PI / 4, 0]} />
  <M g={G.cone} m={m.tile} p={[0, 5.35, -0.35]} s={[2.2, 1.15, 1.8]} r={[0, Math.PI / 4, 0]} />
  <M g={G.sph} m={m.box3} p={[0, 6.02, -0.35]} s={[0.13, 0.2, 0.13]} sh={false} />
  {/* dinding belakang rendah + papan jadwal ronda */}
  <M m={m.wallPink} p={[0, 1.05, -2.28]} s={[5.3, 1.35, 0.14]} />
  <M m={m.box4} p={[-1.35, 2.15, -2.18]} s={[1.7, 1.15, 0.06]} />
  <M m={m.box3} p={[-1.35, 2.55, -2.14]} s={[1.5, 0.28, 0.04]} sh={false} />
  {[0, 1, 2, 3].map((i) => <M key={'jd' + i} m={m.win} p={[-1.35, 2.18 - i * 0.24, -2.14]} s={[1.3, 0.09, 0.04]} sh={false} />)}
  <M m={m.clockRim} p={[1.55, 2.3, -2.16]} s={[0.62, 0.62, 0.07]} />
  <mesh geometry={G.circ} material={m.clockFace} position={[1.55, 2.3, -2.11]} scale={[0.27, 0.27, 1]} />
  {/* bangku panjang keliling tiga sisi */}
  <M m={m.bench} p={[0, 0.72, -1.75]} s={[4.6, 0.09, 0.55]} />
  <M m={m.bench} p={[-2.25, 0.72, -0.35]} s={[0.55, 0.09, 3.2]} />
  <M m={m.bench} p={[2.25, 0.72, -0.35]} s={[0.55, 0.09, 3.2]} />
  {[-2.0, 0, 2.0].map((x, i) => <M key={'bl' + i} m={m.post} p={[x, 0.5, -1.75]} s={[0.12, 0.4, 0.45]} />)}
  {/* kentongan gantung + lampu practical tengah */}
  <Tb a={[2.35, 3.25, 1.35]} b={[2.35, 2.72, 1.35]} r={0.013} m={m.cable} />
  <M g={G.cyl} m={m.post} p={[2.35, 2.32, 1.35]} s={[0.14, 0.78, 0.14]} />
  <M g={G.cyl} m={m.hand} p={[2.35, 2.32, 1.48]} s={[0.05, 0.4, 0.03]} sh={false} />
  <Tb a={[0, 3.3, -0.35]} b={[0, 2.95, -0.35]} r={0.011} m={m.cable} />
  <mesh position={[0, 2.85, -0.35]}><sphereGeometry args={[0.09, 12, 10]} /><primitive object={MAT.bulb} attach="material" /></mesh>
  <pointLight position={[0, 2.75, 0.1]} intensity={8} distance={6} decay={1.8} color="#ffc37a" />
  {/* termos + gelas kopi di bangku, sandal cadangan di platform */}
  <M g={G.cyl} m={m.box3} p={[-1.85, 1.02, -1.75]} s={[0.13, 0.5, 0.13]} />
  <Streak p={[-1.95, 1.05, -1.6]} s={[0.04, 0.4]} r={[0, 0, 0.1]} m={GM.strong} />
  <M g={G.cyl} m={m.glass} p={[-1.45, 0.86, -1.7]} s={[0.07, 0.18, 0.07]} sh={false} />
  <Steam x={-1.45} y={1.0} z={-1.7} t={t} n={3} />
  {Pot({x: -3.3, z: 1.8, s: 1.2})} {Pot({x: 3.35, z: 1.85, s: 1.1})}
  {Banana({x: -4.15, z: -2.4, s: 1.05, t})} {Banana({x: 4.25, z: -2.6, s: 0.95, t, ry: 1.2})}
  <Grass seed={909} />
</group></Ink>; };

const DIORAMAS = [Diorama0, Diorama1, Diorama2, Diorama3, Diorama4, Diorama5, Diorama6, Diorama7, Diorama8, Diorama9];
export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30;
  const li = Math.max(0, (LINES as any).findIndex((L: any, i: number) => t >= L.start && ((LINES as any)[i + 1] ? t < (LINES as any)[i + 1].start : true)));
  const si = Math.min(9, Math.floor(li / 2));
  const Diorama = DIORAMAS[si];
  const sc = sceneOf(li);
  return (<>
    <Atmos look={lookAt(t)} t={t} flash={0} flashAt={[0, 5, 0]} shadowAt={[0, 2, 0]} shadowR={18} />
    {/* softbox key light satu sisi: matahari pagi kiri depan, bayangan lembut */}
    <directionalLight position={[-9, 11, 9]} intensity={1.15} color="#ffd9a8" castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-left={-11} shadow-camera-right={11}
      shadow-camera-top={11} shadow-camera-bottom={-11} shadow-radius={6} shadow-bias={-0.0004} />
    {/* HANYA diorama kelompok dialog ini yang dirender — tidak ada set global */}
    <Diorama t={t} />
    {/* atmospheric fog lapisan jauh */}
    <mesh position={[0, 3.4, -12]}><planeGeometry args={[44, 7.5]} />
      <meshBasicMaterial color="#cfe0e8" transparent opacity={0.18} depthWrite={false} fog={false} /></mesh>
    {/* sandal kaki ngikut posisi tokoh tiap diorama: Bu Sri satu sandal, Pak Darto sempit sebelah */}
    <Sandal p={[sc.bs[0] - 0.16, sc.bs[1] + 0.09, sc.bs[2] + 0.36]} r={[-Math.PI / 2, 0, 0.1]} s={1.0} />
    <Sandal p={[sc.pd[0] - 0.2, sc.pd[1] + 0.09, sc.pd[2] + 0.36]} r={[-Math.PI / 2, 0, -0.08]} s={0.72} col="#2a9df4" />
    <Sandal p={[sc.pd[0] + 0.2, sc.pd[1] + 0.09, sc.pd[2] + 0.36]} r={[-Math.PI / 2, 0, 0.08]} s={1.0} col="#2a9df4" />
    {/* sandal di tangan Pak Darto, sol + tulisan besar menghadap kamera dialog 10-12 */}
    {li >= 9 && li <= 11 && <Sandal p={[0.28, 2.28, 0.42]} r={[0, 0, 0.06]} s={1.5} text={"MILIK\nBU SRI\nJANGAN\nDIPINJAM\nPAK DARTO"} />}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
