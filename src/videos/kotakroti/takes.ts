import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'kotak', why: 'dimas dan nenek di trotoar kota, push in', keys: [
    K(R.kotak, ['youngman', 'grandma'], 'FS', 20, 8, 44, {push: 1.05}),
    K(T('kotak', 'kotak'), 'youngman', 'MS', 15, 4, 40, {move: 'arc', lead: 0.3, dur: 0.8, push: 1.05})]},
  {name: 'nenek', why: 'cut ke nenek sari menjelaskan', keys: [K(R.nenek, ['youngman', 'grandma'], 'MS', -15, 4, 40, {push: 1.06})]},
  {name: 'bagi', why: 'cut lebar, roti dibagi, semua senyum', keys: [K(R.bagi, ['youngman', 'grandma'], 'FS', 10, 6, 44, {push: 1.08})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
