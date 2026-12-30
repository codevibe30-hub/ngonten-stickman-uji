import type {Tod} from '../../engine/look/look';
import {flash, type MoodKey, type FxEvent} from '../../engine/look/moods';
import {SHOT_REAL as R} from './timeline';
export const TOD: [number, Tod][] = [[0, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const MOODS: MoodKey[] = [
  {at: 'pasang', mood: 'golden'},
  {at: 'ejek', mood: 'golden'},
  {at: 'badai', mood: 'storm', blend: 2},
  {at: 'sambar', mood: 'storm'},
  {at: 'besok', mood: 'day', blend: 1.5},
];
export const FX: FxEvent[] = [
  flash(R.badai + 5.2, 0.7), flash(R.badai + 6.2, 0.7), flash(R.badai + 7.2, 0.8), flash(R.sambar + 0.7, 1.0),
];
export const TRANSITIONS = [
  {at: 'ejek', kind: 'dissolve'}, {at: 'badai', kind: 'dip'}, {at: 'sambar', kind: 'flash'}, {at: 'besok', kind: 'dissolve', frames: 10},
] as const;

export const CHROMA = true;
