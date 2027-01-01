// v2 revisi Baginda Raja 2027-01-01: background/POV BEDA tiap kelompok dialog,
// bukan satu set warkop ditempel terus. 10 lokasi kampung, 2 dialog per lokasi.
import type {V3} from '../../engine/core/clock';
export type Scene = {name: string; bs: V3; pd: V3; az: number; el: number};
export const SCENES: Scene[] = [
  {name: 'depan warung atap seng', bs: [-0.82, 0, 2.62], pd: [0.82, 0, 2.62], az: 12, el: 7},
  {name: 'dalam warung rak toples sachet', bs: [-1.55, 0, 0.62], pd: [0.05, 0, 0.62], az: -15, el: 4},
  {name: 'gang samping jemuran', bs: [-5.65, 0, 2.35], pd: [-4.25, 0, 2.35], az: 19, el: 5},
  {name: 'bawah pohon pisang halaman', bs: [4.55, 0, 2.45], pd: [5.95, 0, 2.45], az: -17, el: 5},
  {name: 'tangga naik atap', bs: [1.15, 0, 2.75], pd: [2.62, 1.02, 2.18], az: 11, el: -7},
  {name: 'close sol latar atap langit', bs: [1.15, 0, 2.75], pd: [2.62, 1.02, 2.18], az: -9, el: -15},
  {name: 'jalan kampung tiang listrik', bs: [-1.7, 0, 5.7], pd: [-0.3, 0, 5.7], az: 31, el: 6},
  {name: 'teras rumah Bu Sri', bs: [5.65, 0, -0.45], pd: [7.05, 0, -0.45], az: -13, el: 5},
  {name: 'samping gerobak gorengan', bs: [1.35, 0, 2.55], pd: [2.85, 0, 2.55], az: 24, el: 5},
  {name: 'pos ronda kampung', bs: [-7.15, 0, 3.1], pd: [-5.75, 0, 3.1], az: -21, el: 6},
];
export const sceneOf = (line: number): Scene => SCENES[Math.min(9, Math.floor(line / 2))];
