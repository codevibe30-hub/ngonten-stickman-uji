import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {StormTown, Barn, LightningRod, LooseRod, Atmos, Rain, Bolt, Current, BY, ROD, PATHS, type Look} from '../../engine/kits/stormtown';
import {SHOT_REAL} from './timeline';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'tiangbesi/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
const lookAt = (t: number): Look => t < SHOT_REAL.ejek ? 'prestorm' : t < SHOT_REAL.badai ? 'prestorm' : t < SHOT_REAL.besok ? 'storm' : 'morning';
export const SetBefore: React.FC<P> = ({f}) => {
  const t = f / 30;
  const strike = SHOT_REAL.sambar + 0.7;
  const distant = [SHOT_REAL.badai + 5.2, SHOT_REAL.badai + 6.2, SHOT_REAL.badai + 7.2];
  const glow = t > strike && t < strike + 2.2 ? Math.max(0, 1 - (t - strike) / 2.2) : 0;
  const flash = Math.max(0, ...[...distant, strike].map((s) => (t >= s && t < s + 0.5 ? 1 - (t - s) / 0.5 : 0)));
  return (<>
    <Atmos look={lookAt(t)} t={t} flash={flash} flashAt={[ROD.x, ROD.tip, -12]} shadowAt={[335, BY + 4, -8]} shadowR={26} />
    <StormTown />
    <Barn />
    <LightningRod glow={glow} />
    {t >= SHOT_REAL.badai && t < SHOT_REAL.besok && <Rain t={t} intensity={0.85} at={[338, BY + 6, -6]} radius={20} floorY={BY} />}
    {distant.map((s, i) => t >= s && t < s + 0.7 ? <Bolt key={i} from={[352 + i * 4, BY + 34, 14]} to={[350 + i * 4, BY, 12]} t={t - s} seed={11 + i} /> : null)}
    {t >= strike && t < strike + 0.9 && <Bolt from={[ROD.x + 3, ROD.tip + 26, -12]} to={[ROD.x, ROD.tip, -12]} t={t - strike} seed={7} width={1.5} />}
    {t >= strike && t < strike + 2.4 && <Current path={PATHS.rod} u={Math.min(1, (t - strike) / 1.6)} fade={Math.max(0, 1 - (t - strike - 1.2) / 1.2)} width={1.4} />}
    {t >= SHOT_REAL.besok && <>
      <LooseRod p={[340.9, BY, -3.2]} len={2.1} /><LooseRod p={[337.2, BY, -2.4]} len={2.1} /><LooseRod p={[342.4, BY, -5.6]} len={2.1} />
    </>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
