import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {BY} from '../../engine/kits/stormtown/layout';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
// yard east/south of the barn (barn x330 z-12, rod on ridge): people readable, barn+rod behind them
const W: V3 = [332.4, BY, -0.8], N1: V3 = [333.8, BY, -0.2], N2: V3 = [331.2, BY, -0.2], N3: V3 = [335.0, BY, -1.2];
export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  switch (s.name) {
    case 'pasang':
      P.push({who: 'rancher', p: W, ...seq(lf, [[0, 'present', 'proud'], [120, 'idle', 'calm']]), gaze: 'cam'});
      P.push({who: 'shopper2', p: N1, act: 'idle', expr: 'happy'}); P.push({who: 'woman', p: N2, act: 'idle', expr: 'calm'}); break;
    case 'ejek':
      P.push({who: 'rancher', p: W, ...seq(lf, [[0, 'idle', 'calm'], [200, 'present', 'proud']]), gaze: 'cam'});
      P.push({who: 'shopper2', p: N1, ...seq(lf, [[0, 'laugh', 'laugh'], [150, 'idle', 'smug']])});
      P.push({who: 'woman', p: N2, ...seq(lf, [[0, 'idle', 'grin'], [90, 'laugh', 'laugh'], [180, 'idle', 'happy']])}); break;
    case 'badai':
      P.push({who: 'rancher', p: W, act: 'idle', expr: 'stern', gaze: 'cam'});
      P.push({who: 'shopper2', p: N1, ...seq(lf, [[0, 'idle', 'worried'], [150, 'idle', 'calm']])});
      P.push({who: 'woman', p: N2, act: 'idle', expr: 'worried'}); break;
    case 'sambar':
      P.push({who: 'rancher', p: W, ...seq(lf, [[0, 'idle', 'startled'], [60, 'present', 'proud']]), gaze: 'cam'});
      P.push({who: 'shopper2', p: N1, ...seq(lf, [[0, 'idle', 'startled'], [90, 'idle', 'dumbstruck']])});
      P.push({who: 'woman', p: N2, ...seq(lf, [[0, 'idle', 'startled'], [90, 'idle', 'surprised']])}); break;
    case 'besok':
      P.push({who: 'rancher', p: W, ...seq(lf, [[0, 'present', 'happy'], [180, 'wave', 'grin']]), gaze: 'cam'});
      P.push({who: 'shopper2', p: N1, act: 'present', expr: 'happy'});
      P.push({who: 'woman', p: N2, act: 'present', expr: 'happy'});
      P.push({who: 'youngman', p: N3, act: 'present', expr: 'happy'}); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 17 + f / 30 / 120, nStoryCars: 0};
}
