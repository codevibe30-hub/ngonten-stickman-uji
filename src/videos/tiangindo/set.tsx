import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Warung, Bench, Gerobak, Surroundings, Motor} from '../../engine/kits/kampung/world';
import {LooseRod, Atmos, Rain, Bolt, Current, type Look} from '../../engine/kits/stormtown';
import {SHOT_REAL} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'tiangbesi/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
// tiang besi di atap seng lumbung/warung kampung: pangkal di bubungan, ujung jauh di atas atap
export const ROD = {x: 1.8, base: 3.0, tip: 5.35, z: -1.4};
const lookAt = (t: number): Look => t < SHOT_REAL.badai ? 'prestorm' : t < SHOT_REAL.besok ? 'storm' : 'morning';

// v5 Baginda Raja: SUPER glossy/mengkilat biar kelihatan 3D — highlight specular kuat hanya di permukaan keras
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

export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30;
  const strike = SHOT_REAL.sambar + 0.7;
  const distant = [SHOT_REAL.badai + 5.2, SHOT_REAL.badai + 6.2, SHOT_REAL.badai + 7.2];
  const flash = Math.max(0, ...[...distant, strike].map((s) => (t >= s && t < s + 0.5 ? 1 - (t - s) / 0.5 : 0)));
  const storm = t >= SHOT_REAL.badai && t < SHOT_REAL.besok;
  return (<>
    <Atmos look={lookAt(t)} t={t} flash={flash} flashAt={[ROD.x, ROD.tip, ROD.z]} shadowAt={[0, 2, 0]} shadowR={18} />
    <Surroundings t={t} />
    <Warung clockSec={t} />
    <Bench />
    <Gerobak flame={storm ? 0 : 0.7} gas={0} knob={storm ? 1 : 0} t={t} />
    <Motor p={[-3.5, 0, 2.9]} ry={0.15} col="#2a5fa8" run={0} spin={0} t={t} id={1} />
    <LooseRod p={[ROD.x, ROD.base, ROD.z]} len={2.2} k={1.3} />
    <Gloss t={t} strike={strike} wet={t >= SHOT_REAL.badai} />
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
