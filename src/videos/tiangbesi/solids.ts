import {stormSolids} from '../../engine/kits/stormtown/layout';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...stormSolids()];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
