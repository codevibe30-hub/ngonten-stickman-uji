import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {PROPS as STORM_PROPS} from '../../engine/kits/stormtown/layout';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {barn: STORM_PROPS.barn, rod: STORM_PROPS.rod, rodTip: STORM_PROPS.rodTip};
export const TAKES: Take[] = [
  {name: 'pasang', why: 'Wiryo + warga di depan lumbung, lalu tiang besi di atap', keys: [
    K(R.pasang, ['rancher', 'shopper2', 'woman'], 'WS', 12, -2, 46, {push: 1.05}),
    K(R.pasang + 5, 'prop:rod', 'MS', 18, 2, 42, {move: 'arc', lead: 0.8, dur: 1.4, push: 1.05})]},
  {name: 'ejek', why: 'tetangga mengejek, Wiryo menjawab', keys: [
    K(R.ejek, ['rancher', 'shopper2', 'woman'], 'MS', 14, 2, 42, {push: 1.06}),
    K(R.ejek + 6, ['shopper2', 'woman'], 'MCU', 10, 2, 40, {move: 'arc', lead: 0.6, dur: 1.2, push: 1.05})]},
  {name: 'badai', why: 'badai malam di depan lumbung, warga diam', keys: [
    K(R.badai, ['rancher', 'shopper2', 'woman'], 'WS', 16, 0, 46, {push: 1.06})]},
  {name: 'sambar', why: 'petir menyambar tiang besi, lalu reaksi warga', keys: [
    K(R.sambar, 'prop:rod', 'WS', 20, 4, 46, {push: 1.06}),
    K(R.sambar + 4.5, ['rancher', 'shopper2', 'woman'], 'MS', 14, 2, 42, {move: 'arc', lead: 0.6, dur: 1.2, push: 1.05})]},
  {name: 'besok', why: 'pagi, tiga tetangga bawa besi yang sama', keys: [
    K(R.besok, ['rancher', 'shopper2', 'woman', 'youngman'], 'WS', 12, 0, 46, {push: 1.07})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
