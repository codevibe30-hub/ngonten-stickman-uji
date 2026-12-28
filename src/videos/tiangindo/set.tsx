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
    {storm && <Rain t={t} intensity={0.85} at={[0, 6, 0]} radius={14} floorY={0} />}
    {distant.map((s, i) => t >= s && t < s + 0.7 ? <Bolt key={i} from={[-5 + i * 5, 13, 1.2]} to={[-5 + i * 5, 2.4, 1.2]} t={t - s} seed={11 + i} /> : null)}
    {t >= strike && t < strike + 0.9 && <Bolt from={[ROD.x + 1.2, ROD.tip + 7, ROD.z]} to={[ROD.x, ROD.tip, ROD.z]} t={t - strike} seed={7} width={1.5} />}
    {t >= strike && t < strike + 2.4 && <Current path={[[ROD.x, ROD.tip, ROD.z], [ROD.x, ROD.base, ROD.z], [2.0, 2.55, 0.6], [2.15, 0.05, 2.3]]} u={Math.min(1, (t - strike) / 1.6)} fade={Math.max(0, 1 - (t - strike - 1.2) / 1.2)} width={1.4} />}
    {t >= SHOT_REAL.besok && <>
      <LooseRod p={[0.55, 0, 2.95]} len={2.1} /><LooseRod p={[1.85, 0, 2.95]} len={2.1} /><LooseRod p={[-0.75, 0, 2.95]} len={2.1} />
    </>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
