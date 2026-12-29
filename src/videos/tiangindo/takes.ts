// v5 Baginda Raja: perpindahan kamera 2x lebih cepat (lead/dur separuh, push+creep dobel), timing VO tetap
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
export const PROPS: Props = {rod: [[1.8, 4.2, -1.4], [0.7, 2.6, 0.7]], rodTip: [[1.8, 5.1, -1.4], 0.5]};
export const TAKES: Take[] = [
  {name: 'pasang', why: 'Wiryo (Pak Joko) + warga di halaman warung kampung, lalu tiang besi di atap seng', keys: [
    K(R.pasang, ['pakjoko', 'pakdarto', 'pakujang'], 'MS', 8, 3, 44, {push: 1.10, creep: 7}),
    K(R.pasang + 5, ['pakjoko', 'prop:rod'], 'MS', 8, 2, 44, {move: 'arc', lead: 0.4, dur: 0.7, push: 1.10, creep: 7})]},
  {name: 'ejek', why: 'tetangga mengejek di depan warung, Wiryo menjawab', keys: [
    K(R.ejek, ['pakjoko', 'pakdarto', 'pakujang'], 'MS', 8, 3, 42, {push: 1.12, creep: 7}),
    K(R.ejek + 6, ['pakdarto', 'pakujang'], 'MCU', 6, 2, 40, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.10, creep: 7})]},
  {name: 'badai', why: 'badai malam di kampung, warga diam', keys: [
    K(R.badai, ['pakjoko', 'pakdarto', 'pakujang'], 'MS', 10, 3, 44, {push: 1.12, creep: 7})]},
  {name: 'sambar', why: 'petir menyambar tiang besi di atap, lalu reaksi warga', keys: [
    K(R.sambar, ['pakjoko', 'pakdarto', 'prop:rod'], 'MS', 8, 2, 44, {push: 1.12, creep: 7}),
    K(R.sambar + 4.5, ['pakjoko', 'pakdarto', 'pakujang'], 'MS', 8, 3, 42, {move: 'arc', lead: 0.3, dur: 0.6, push: 1.10, creep: 7})]},
  {name: 'besok', why: 'pagi kampung, tiga tetangga bawa besi yang sama', keys: [
    K(R.besok, ['pakjoko', 'pakdarto', 'pakujang', 'busri'], 'MS', 6, 3, 44, {push: 1.14, creep: 7}),
    K(R.besok + 10.8, ['pakjoko', 'pakdarto', 'pakujang'], 'MS', 8, 3, 44, {move: 'arc', lead: 0.35, dur: 0.7, push: 1.10, creep: 7})]}, // loop: framing akhir = awal
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
