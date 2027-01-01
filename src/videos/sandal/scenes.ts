// v3 revisi Baginda Raja 2027-01-01 18:58: DIORAMA-nya jangan itu-itu mulu.
// Tiap kelompok dialog diorama 3D SENDIRI beda total: bentuk/layout/kedalaman/arsitektur
// beda nyata, dibangun di sekitar tokoh (set.tsx Diorama0..9), BUKAN set warung global
// yang sama diganti prop. Tokoh dinormalisasi ke origin, kamera az/el beda tiap diorama.
import type {V3} from '../../engine/core/clock';
export type Scene = {name: string; bs: V3; pd: V3; az: number; el: number};
export const SCENES: Scene[] = [
  {name: 'diorama atap seng miring foreground besar', bs: [-0.8, 0, 0.55], pd: [0.85, 0, 0.55], az: 14, el: -3},
  {name: 'diorama interior lorong rak warung', bs: [-0.72, 0, 0.35], pd: [0.72, 0, 0.35], az: -10, el: 3},
  {name: 'diorama gang sempit dinding dua sisi jemuran atas', bs: [-0.62, 0, 0.4], pd: [0.62, 0, 0.4], az: 10, el: 6},
  {name: 'diorama halaman sumur melingkar pohon pisang', bs: [-0.8, 0, 0.65], pd: [0.8, 0, 0.65], az: -18, el: 8},
  {name: 'diorama tangga bambu diagonal naik atap', bs: [-0.95, 0, 0.75], pd: [0.8, 1.02, 0.05], az: 12, el: -6},
  {name: 'diorama close sol atas seng bergelombang', bs: [-0.95, 0, 0.75], pd: [0.62, 0.88, 0.1], az: -14, el: -12},
  {name: 'diorama jalan kampung menurun tiang berderet', bs: [-0.8, 0.32, 0.45], pd: [0.8, 0.02, 0.45], az: 28, el: 7},
  {name: 'diorama teras rumah panggung', bs: [-0.8, 0.58, 0.25], pd: [0.8, 0.58, 0.25], az: -16, el: 2},
  {name: 'diorama gerobak gorengan close foreground payung', bs: [-0.95, 0, 0.55], pd: [0.45, 0, 0.55], az: -12, el: 5},
  {name: 'diorama pos ronda kayu terbuka atap piramida', bs: [-0.8, 0.38, 0.45], pd: [0.8, 0.38, 0.45], az: 16, el: 4},
];
export const sceneOf = (line: number): Scene => SCENES[Math.min(9, Math.floor(line / 2))];
