import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {PROPS as STORM_PROPS} from '../../engine/kits/stormtown/layout';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {barn: STORM_PROPS.barn, rod: STORM_PROPS.rod, rodTip: STORM_PROPS.rodTip};
export const TAKES: Take[] = [
  {name: 'pasang', why: 'lumbung + tiang besi di atap, Pak Wiryo di halaman', keys: [
    K(R.pasang, ['rancher', 'prop:barn'], 'EWS', 38, 6, 46, {push: 1.05}),
    K(R.pasang + 4.5, ['rancher', 'shopper2', 'woman'], 'MS', 28, 4, 42, {move: 'arc', lead: 0.6, dur: 1.2, push: 1.05})]},
  {name: 'ejek', why: 'tetangga mengejek, Wiryo menjawab', keys: [
    K(R.ejek, ['rancher', 'shopper2', 'woman'], 'MS', 24, 4, 42, {push: 1.06}),
    K(R.ejek + 6, ['shopper2', 'woman'], 'MCU', 18, 3, 40, {move: 'arc', lead: 0.6, dur: 1.2, push: 1.05})]},
  {name: 'badai', why: 'badai malam, lumbung dan warga diam', keys: [
    K(R.badai, ['rancher', 'shopper2', 'woman', 'prop:barn'], 'EWS', 42, 8, 46, {push: 1.06})]},
  {name: 'sambar', why: 'petir menyambar tiang besi di atap lumbung', keys: [
    K(R.sambar, ['prop:barn', 'rancher'], 'EWS', 36, 10, 46, {push: 1.08}),
    K(R.sambar + 5, ['rancher', 'shopper2', 'woman'], 'MS', 26, 4, 42, {move: 'arc', lead: 0.6, dur: 1.2, push: 1.05})]},
  {name: 'besok', why: 'pagi, tiga tetangga bawa besi yang sama', keys: [
    K(R.besok, ['rancher', 'shopper2', 'woman', 'youngman', 'prop:barn'], 'EWS', 34, 6, 46, {push: 1.07})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
