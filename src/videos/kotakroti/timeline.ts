// Cerita bikinan sendiri: Kotak Roti di Trotoar (uji kit Ngonten AI Stickman Studio, tanpa VO, caption saja)
export const FPS = 30;
export const OLD_TOTAL = 450;
export const WORDS: [string, number, number][] = [["pagi", 0.2, 0.6], ["itu", 0.7, 1.1], ["dimas", 1.2, 1.6], ["nemu", 1.7, 2.1], ["kotak", 2.2, 2.6], ["roti", 2.7, 3.1], ["di", 3.2, 3.6], ["trotoar", 3.7, 4.1], ["kota", 4.2, 4.6], ["nenek", 5.2, 5.6], ["sari", 5.7, 6.1], ["bilang", 6.2, 6.6], ["roti", 6.7, 7.1], ["itu", 7.2, 7.6], ["buat", 7.7, 8.1], ["siapa", 8.2, 8.6], ["saja", 8.7, 9.1], ["dimas", 9.7, 10.1], ["membaginya", 10.2, 10.6], ["dan", 10.7, 11.1], ["semua", 11.2, 11.6], ["pulang", 11.7, 12.1], ["sambil", 12.2, 12.6], ["tersenyum", 12.7, 13.1], ["lebar", 13.2, 13.6]];
export const CAPS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 13], [14, 15], [16, 17], [18, 19], [20, 21], [22, 23], [24, 24]];
export const SHOT_START: Record<string, number> = {kotak: 0, nenek: 150, bagi: 300};
export const SHOT_REAL: Record<string, number> = {kotak: 0, nenek: 5, bagi: 10};
export const WORDS_REAL = WORDS;
export const END_REAL = 15.0;
export const VOICE_END = 15.0;
export const WARP: [number, number][] = [[0, 0], [15, 15]];
export const warp = (t: number) => t;
