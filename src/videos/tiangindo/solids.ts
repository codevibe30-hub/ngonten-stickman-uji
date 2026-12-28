import {kampungSolids} from '../../engine/kits/kampung/layout';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...kampungSolids()];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
