import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Warung, Bench, Gerobak, Surroundings, Motor, KM} from '../../engine/kits/kampung/world';
import {Ink, M, G, Tb} from '../../engine/kits/royalcourt/mats';
import {LooseRod, Atmos, Rain, Bolt, Current, type Look} from '../../engine/kits/stormtown';
import {SHOT_REAL} from './timeline';
import type {Stage} from './stage';
import {Recipe} from './recipe';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'tiangbesi/mix.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
// tiang besi di atap seng lumbung/warung kampung: pangkal di bubungan, ujung jauh di atas atap
export const ROD = {x: 1.8, base: 3.0, tip: 5.35, z: -1.4};
const lookAt = (t: number): Look => t < SHOT_REAL.badai ? 'prestorm' : t < SHOT_REAL.besok ? 'storm' : 'morning';

// v6 three.js dari v5: SUPER glossy/mengkilat biar kelihatan 3D — highlight specular kuat hanya di permukaan keras
// (tiang besi, atap seng, toples kaca, gerobak, tabung LPG, jalan basah, motor), muka/baju karakter tetap matte.
const glossMat = (op: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.25, 2.4), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide});
const GM = {strong: glossMat(0.85), mid: glossMat(0.55), soft: glossMat(0.38)};
const Streak: React.FC<{p: [number, number, number]; s: [number, number]; r?: [number, number, number]; m?: THREE.Material}> = ({p, s, r = [0, 0, 0], m = GM.strong}) =>
  <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} renderOrder={9}><planeGeometry args={[1, 1]} /></mesh>;
const Gloss: React.FC<{t: number; strike: number; wet: boolean}> = ({t, strike, wet}) => {
  const hit = t >= strike && t < strike + 1.2 ? 1 : 0;
  return (<>
    {/* tiang besi utama: kilap logam vertikal sepanjang batang + ujung emas, menyala pas kesambar */}
    <Streak p={[ROD.x - 0.035, (ROD.base + ROD.tip) / 2, ROD.z + 0.05]} s={[0.045, ROD.tip - ROD.base]} m={hit ? GM.strong : GM.mid} />
    <Streak p={[ROD.x + 0.05, (ROD.base + ROD.tip) / 2, ROD.z + 0.04]} s={[0.02, ROD.tip - ROD.base]} m={GM.soft} />
    <Streak p={[ROD.x, ROD.tip + 0.12, ROD.z + 0.09]} s={[0.09, 0.2]} r={[0, 0, 0.5]} m={GM.strong} />
    {/* atap seng: sapuan kilap diagonal lebar di bidang atap */}
    <Streak p={[-1.6, 3.02, -0.55]} s={[3.4, 0.34]} r={[-Math.PI / 2 + 0.11, 0, 0.18]} m={GM.mid} />
    <Streak p={[1.7, 2.86, 0.75]} s={[3.0, 0.26]} r={[-Math.PI / 2 + 0.11, 0, 0.18]} m={GM.strong} />
    <Streak p={[0.2, 2.68, 1.75]} s={[4.2, 0.14]} r={[-Math.PI / 2 + 0.11, 0, 0.1]} m={GM.soft} />
    {/* toples kerupuk kaca di etalase */}
    {[-2.08, -1.78].map((x, i) => <Streak key={'jar' + i} p={[x, 1.17, -0.44]} s={[0.035, 0.3]} r={[0, 0, 0.12]} m={GM.strong} />)}
    {/* gerobak gorengan + tabung LPG hijau + kompor */}
    <Streak p={[2.05, 0.55, 1.16]} s={[0.09, 0.62]} r={[0, 0, 0.35]} m={GM.mid} />
    <Streak p={[2.72, 0.72, 1.16]} s={[0.05, 0.4]} r={[0, 0, 0.35]} m={GM.strong} />
    <Streak p={[1.35, 0.3, 1.42]} s={[0.045, 0.42]} r={[0, 0, 0.1]} m={GM.strong} />
    {/* motor: kilap bodi */}
    <Streak p={[-3.62, 0.62, 3.08]} s={[0.5, 0.07]} r={[0, 0.15, -0.25]} m={GM.mid} />
    {/* jalan basah sesudah hujan: pantulan memanjang */}
    {wet && <>
      <Streak p={[-1.4, 0.025, 4.6]} s={[2.6, 0.5]} r={[-Math.PI / 2, 0, 0.25]} m={GM.mid} />
      <Streak p={[1.8, 0.025, 5.6]} s={[3.2, 0.65]} r={[-Math.PI / 2, 0, -0.15]} m={GM.soft} />
      <Streak p={[0.2, 0.025, 3.8]} s={[1.8, 0.34]} r={[-Math.PI / 2, 0, 0.4]} m={GM.strong} />
    </>}
  </>);
};


// v5 Baginda Raja: background 3D detail berlapis, jangan terlihat kosong (aset kampung kit sendiri, three.js)
const Detail: React.FC<{t: number}> = ({t}) => {
  const m = KM();
  const house = (x: number, z: number, wall: THREE.Material, s = 1) => (
    <group position={[x, 0, z]} scale={[s, s, s]}>
      <M m={wall} p={[0, 1.35, 0]} s={[3.4, 2.7, 2.6]} />
      <M m={m.tile} p={[0, 3.05, -0.75]} s={[3.9, 0.09, 1.9]} r={[-0.52, 0, 0]} />
      <M m={m.tile} p={[0, 3.05, 0.75]} s={[3.9, 0.09, 1.9]} r={[0.52, 0, 0]} />
      <M m={m.door} p={[-0.8, 0.95, 1.33]} s={[0.8, 1.9, 0.07]} />
      <M m={m.frame} p={[0.75, 1.55, 1.33]} s={[1.05, 0.85, 0.06]} /><M m={m.win} p={[0.75, 1.55, 1.37]} s={[0.9, 0.7, 0.05]} />
      <M m={m.fence} p={[0, 0.42, 1.75]} s={[3.4, 0.06, 0.05]} />
      {Array.from({length: 9}, (_, j) => <M key={j} m={m.fence} p={[-1.55 + j * 0.39, 0.4, 1.75]} s={[0.07, 0.8, 0.05]} sh={false} />)}
    </group>);
  const banana = (x: number, z: number, s = 1) => (
    <group position={[x, 0, z]} scale={[s, s, s]}>
      <M g={G.cyl} m={m.trunk} p={[0, 1.15, 0]} s={[0.14, 2.3, 0.14]} />
      {Array.from({length: 7}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0, 2.35, 0]} rotation={[0.85 + 0.06 * Math.sin(t * 1.2 + j), j / 7 * Math.PI * 2, 0]} scale={[0.62, 1.85, 1]} castShadow />)}
      <M g={G.sph} m={m.box1} p={[0.22, 1.85, 0.15]} s={[0.16, 0.28, 0.16]} />
    </group>);
  return <Ink><group>
    {/* background jauh: bukit + awan 3D + rumah kampung lain */}
    {[-16, -6, 5, 15].map((x, i) => <M key={'hill' + i} g={G.sph} m={i % 2 ? m.hill : m.hillFar} p={[x, -2.6, -24 - i * 2]} s={[11, 6.5, 5]} sh={false} />)}
    {[[-9, 8.6, -16], [-2, 9.6, -18], [6, 8.8, -16], [12, 10, -19]].map(([x, y, z], i) => (
      <group key={'cloud' + i} position={[x + Math.sin(t * 0.12 + i) * 0.5, y, z]}>
        <M g={G.sph} m={m.frame} p={[0, 0, 0]} s={[2.6, 0.85, 1.1]} sh={false} />
        <M g={G.sph} m={m.frame} p={[1.5, 0.3, 0]} s={[1.7, 0.75, 1]} sh={false} />
        <M g={G.sph} m={m.frame} p={[-1.6, 0.2, 0]} s={[1.5, 0.65, 1]} sh={false} />
      </group>))}
    {house(-6.4, -2.6, m.wallMint)} {house(6.6, -2.8, m.wallYel, 0.94)} {house(-11, -5, m.wallPink, 1.05)} {house(11.4, -5.4, m.wallBlue, 1.02)}
    {/* midground: pohon pisang/kelapa, tiang listrik + kabel, jemuran, tumpukan kayu, ember */}
    {banana(-4.55, 0.6, 1.05)} {banana(4.7, -0.4, 0.95)} {banana(-8.6, 2.2, 1.15)}
    <group position={[8.4, 0, -3]}><Tb a={[0, 0, 0]} b={[0.7, 7.6, 0.2]} r={0.17} m={m.trunk} />
      {Array.from({length: 7}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0.7, 7.6, 0.2]} rotation={[1.1, j / 7 * Math.PI * 2, 0]} scale={[0.65, 2.6, 1]} />)}</group>
    {[[-5.6, 2.75], [5.9, 2.75]].map(([x, z], i) => <group key={'pole' + i}>
      <M g={G.cyl8} m={m.pole} p={[x, 3.4, z]} s={[0.1, 6.8, 0.1]} /><M m={m.pole} p={[x, 6.35, z]} s={[1.35, 0.09, 0.09]} />
      <M g={G.cyl} m={m.frame} p={[x - 0.45, 6.18, z]} s={[0.07, 0.18, 0.07]} /><M g={G.cyl} m={m.frame} p={[x + 0.45, 6.18, z]} s={[0.07, 0.18, 0.07]} />
    </group>)}
    <Tb a={[-5.6, 6.3, 2.75]} b={[0, 5.75, 2.55]} r={0.016} m={m.cable} /><Tb a={[0, 5.75, 2.55]} b={[5.9, 6.3, 2.75]} r={0.016} m={m.cable} />
    <Tb a={[-5.6, 6.05, 2.85]} b={[5.9, 6.05, 2.85]} r={0.013} m={m.cable} />
    {/* jemuran samping warung */}
    <Tb a={[-4.7, 2.05, 1.9]} b={[-3.75, 2.05, 1.9]} r={0.012} m={m.cable} />
    {[m.box3, m.frame, m.box2, m.box1].map((mm, i) => <M key={'jemur' + i} m={mm} p={[-4.55 + i * 0.24, 1.78, 1.9]} s={[0.2, 0.52, 0.03]} r={[0, 0.12 * Math.sin(t * 1.6 + i), 0]} />)}
    {/* prop kecil: tumpukan kayu, ember, pot tanaman, papan */}
    {[0, 1, 2, 3].map((i) => <M key={'kayu' + i} g={G.cyl} m={m.post} p={[3.95, 0.13 + (i > 1 ? 0.2 : 0), 1.55 + (i % 2) * 0.22]} s={[0.09, 0.95, 0.09]} r={[0, 0, Math.PI / 2]} />)}
    <M g={G.cyl} m={m.box2} p={[-3.35, 0.2, 2.25]} s={[0.21, 0.4, 0.21]} />
    <M g={G.cyl} m={m.box3} p={[3.35, 0.17, 2.35]} s={[0.19, 0.34, 0.19]} />
    <M g={G.sph} m={m.leaf} p={[3.35, 0.52, 2.35]} s={[0.34, 0.3, 0.34]} />
    <M m={m.plankD} p={[-3.85, 0.75, 2.55]} s={[0.62, 0.85, 0.05]} r={[0, 0.35, 0]} />
    {/* foreground: pagar bambu rendah sisi frame, tanaman, batu + marka jalan (tengah tetap bersih buat karakter/caption) */}
    {[-4.6, -4.15, -3.7, 3.7, 4.15, 4.6].map((x, i) => <M key={'pagar' + i} g={G.cyl8} m={m.bench} p={[x, 0.42, 3.05]} s={[0.045, 0.84, 0.045]} />)}
    <M m={m.bench} p={[-4.15, 0.68, 3.05]} s={[1.15, 0.06, 0.06]} /><M m={m.bench} p={[4.15, 0.68, 3.05]} s={[1.15, 0.06, 0.06]} />
    {[[-3.1, 3.7], [3.25, 3.9], [-4.3, 4.6], [4.45, 4.8]].map(([x, z], i) => <group key={'tanaman' + i} position={[x, 0, z]}>
      <M g={G.sph} m={m.leaf} p={[0, 0.3, 0]} s={[0.42, 0.34, 0.42]} />
      <M g={G.sph} m={m.box3} p={[0.22, 0.48, 0.18]} s={[0.07, 0.07, 0.07]} /><M g={G.sph} m={m.box1} p={[-0.2, 0.52, 0.15]} s={[0.06, 0.06, 0.06]} />
    </group>)}
    {[[-2.2, 4.4], [0.4, 5.1], [2.6, 4.5], [-0.9, 6.3], [1.7, 6.8]].map(([x, z], i) =>
      <M key={'marka' + i} m={m.frame} p={[x, 0.03, z]} s={[1.15, 0.025, 0.17]} r={[0, 0.12 * (i % 2 ? 1 : -1), 0]} sh={false} />)}
    {[[-3.6, 5.4], [3.8, 5.9], [-1.8, 7.2]].map(([x, z], i) =>
      <M key={'batu' + i} g={G.sph} m={m.curb} p={[x, 0.09, z]} s={[0.3, 0.16, 0.24]} />)}
  </group></Ink>;
};

export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30;
  const strike = SHOT_REAL.sambar + 0.7;
  const distant = [SHOT_REAL.badai + 5.2, SHOT_REAL.badai + 6.2, SHOT_REAL.badai + 7.2];
  const flash = Math.max(0, ...[...distant, strike].map((s) => (t >= s && t < s + 0.5 ? 1 - (t - s) / 0.5 : 0)));
  const storm = t >= SHOT_REAL.badai && t < SHOT_REAL.besok;
  return (<>
    <Atmos look={lookAt(t)} t={t} flash={flash} flashAt={[ROD.x, ROD.tip, ROD.z]} shadowAt={[0, 2, 0]} shadowR={18} />
    <Surroundings t={t} />
    <Detail t={t} />
    <Recipe t={t} storm={storm} wet={t >= SHOT_REAL.badai} />
    <Warung clockSec={t} />
    <Bench />
    <Gerobak flame={storm ? 0 : 0.7} gas={0} knob={storm ? 1 : 0} t={t} />
    <Motor p={[-3.5, 0, 2.9]} ry={0.15} col="#2a5fa8" run={0} spin={0} t={t} id={1} />
    <LooseRod p={[ROD.x, ROD.base, ROD.z]} len={2.2} k={1.3} />
    <Gloss t={t} strike={strike} wet={t >= SHOT_REAL.badai} />

    {/* v5: lampu warung nyala pas badai (cahaya sore->malam mengikuti cerita) */}
    {storm && <>
      <pointLight position={[0, 2.35, 1.2]} intensity={28} distance={9} decay={1.8} color="#ffb45c" />
      <mesh position={[0, 2.42, 1.55]}><sphereGeometry args={[0.09, 16, 12]} /><meshBasicMaterial color={new THREE.Color(3.2, 2.1, 0.9)} toneMapped={false} /></mesh>
      <Streak p={[0, 2.42, 1.62]} s={[0.55, 0.55]} m={GM.soft} />
    </>}
    {storm && <Rain t={t} intensity={0.85} at={[0, 6, 0]} radius={14} floorY={0} />}
    {distant.map((s, i) => t >= s && t < s + 0.7 ? <Bolt key={i} from={[-5 + i * 5, 13, 1.2]} to={[-5 + i * 5, 2.4, 1.2]} t={t - s} seed={11 + i} /> : null)}
    {t >= strike && t < strike + 0.9 && <Bolt from={[ROD.x + 1.2, ROD.tip + 7, ROD.z]} to={[ROD.x, ROD.tip, ROD.z]} t={t - strike} seed={7} width={1.5} />}
    {t >= strike && t < strike + 2.4 && <Current path={[[ROD.x, ROD.tip, ROD.z], [ROD.x, ROD.base, ROD.z], [2.0, 2.55, 0.6], [2.15, 0.05, 2.3]]} u={Math.min(1, (t - strike) / 1.6)} fade={Math.max(0, 1 - (t - strike - 1.2) / 1.2)} width={1.4} />}
    {t >= SHOT_REAL.besok && <>
      <LooseRod p={[0.55, 0, 2.95]} len={2.1} /><LooseRod p={[1.85, 0, 2.95]} len={2.1} /><LooseRod p={[-0.75, 0, 2.95]} len={2.1} />{[0.55, 1.85, -0.75].map((x, i) => <Streak key={'nr' + i} p={[x - 0.03, 1.05, 3.0]} s={[0.04, 2.1]} m={GM.mid} />)}
    </>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
