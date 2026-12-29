import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
// halaman depan warung/lumbung kampung, di depan bangku+gerobak, tidak ada pagar melintang di badan
const W: V3 = [-1.35, 0, 2.55], N1: V3 = [0.0, 0, 2.65], N2: V3 = [1.3, 0, 2.55], N3: V3 = [2.45, 0, 2.65];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'pasang':
      P.push({who: 'pakjoko', sleeve: 'short', p: W, seed: 1, laughStyle: 3, ...seq(lf, [[0, 'present', 'proud'], [90, 'handOut', 'happy'], [180, 'present', 'calm']]), gaze: 'pakdarto'});
      P.push({who: 'pakdarto', sleeve: 'long', p: N1, seed: 2, laughStyle: 2, prop: 'cup', propHand: 'R', act: 'idle', expr: 'happy', gaze: 'pakjoko'});
      P.push({who: 'pakujang', sleeve: '3/4', p: N2, seed: 3, act: 'idle', expr: 'calm', gaze: 'pakjoko'}); break;
    case 'ejek':
      P.push({who: 'pakjoko', sleeve: 'short', p: W, seed: 1, laughStyle: 3, ...seq(lf, [[0, 'idle', 'calm'], [170, 'handOut', 'happy'], [230, 'present', 'proud']]), gaze: 'pakdarto'});
      P.push({who: 'pakdarto', sleeve: 'long', p: N1, seed: 2, laughStyle: 2, prop: 'cup', propHand: 'R', ...seq(lf, [[0, 'laugh', 'laugh'], [150, 'idle', 'smirk']])});
      P.push({who: 'pakujang', sleeve: '3/4', p: N2, seed: 3, ...seq(lf, [[0, 'idle', 'grin'], [90, 'laugh', 'laugh'], [180, 'idle', 'happy']])}); break;
    case 'badai':
      P.push({who: 'pakjoko', sleeve: 'short', p: W, seed: 1, laughStyle: 3, act: 'idle', expr: 'calm', gaze: 'cam'});
      P.push({who: 'pakdarto', sleeve: 'long', p: N1, seed: 2, laughStyle: 2, prop: 'cup', propHand: 'R', ...seq(lf, [[0, 'idle', 'worried'], [150, 'idle', 'calm']])});
      P.push({who: 'pakujang', sleeve: '3/4', p: N2, seed: 3, act: 'idle', expr: 'worried'}); break;
    case 'sambar':
      P.push({who: 'pakjoko', sleeve: 'short', p: W, seed: 1, laughStyle: 3, ...seq(lf, [[0, 'idle', 'startled'], [60, 'present', 'proud']]), gaze: 'cam'});
      P.push({who: 'pakdarto', sleeve: 'long', p: N1, seed: 2, laughStyle: 2, prop: 'cup', propHand: 'R', ...seq(lf, [[0, 'idle', 'jawDrop'], [90, 'idle', 'worried']])});
      P.push({who: 'pakujang', sleeve: '3/4', p: N2, seed: 3, ...seq(lf, [[0, 'idle', 'dumbstruck'], [90, 'idle', 'worried']])}); break;
    case 'besok':
      P.push({who: 'pakjoko', sleeve: 'short', p: W, seed: 1, laughStyle: 3, ...seq(lf, [[0, 'present', 'happy'], [150, 'wave', 'happy'], [300, 'present', 'proud']]), gaze: 'cam'}); // frame akhir pose = frame awal (loop)
      P.push({who: 'pakdarto', sleeve: 'long', p: N1, seed: 2, laughStyle: 2, prop: 'cup', propHand: 'R', act: 'present', expr: 'happy'});
      P.push({who: 'pakujang', sleeve: '3/4', p: N2, seed: 3, act: 'present', expr: 'happy'});
      P.push({who: 'busri', sleeve: 'short', p: N3, seed: 4, act: 'present', expr: 'happy'}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 17 + f / 30 / 120, nStoryCars: 0};
}
