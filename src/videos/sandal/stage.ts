import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {LINES, LINE_WORDS, WORDS} from './timeline';
import {sceneOf} from './scenes';
export {TOTAL, shotAt};
export type Stage={people:PersonP[];carts:CartP[];extra:string[];cars:CarP[];meters:MeterP[];things:Things;clock:number;nStoryCars:number};
const acts:any[]=['pointUp','shrug','pointUp','laugh','point','shrug','handOut','laugh','point','holdUp','think','present','armsUp','shrug','point','jawDrop','point','shrug','present','present'];
const exprs:any[]=['shock','smirk','rage','grin','rage','smirk','worried','laugh','rage','shock','worried','proud','shock','worried','smirk','jawDrop','rage','smirk','grin','happy'];
export function stage(f:number):Stage{
 const s=shotAt(f), i=Number(s.name.slice(1)), line=(LINES as any)[i], speaker=line.who;
 const sc=sceneOf(i), BS=sc.bs, PD=sc.pd;
 const [a,b]=(LINE_WORDS as any)[i]; const say=WORDS.slice(a,b+1);
 const mk=(who:string,p:V3,seed:number,sleeve:string):PersonP=>{
   const speaking=who===speaker;
   return {who:who as any,p,seed,sleeve,laughStyle:2,
     act:speaking?acts[i]:'idle', expr:speaking?exprs[i]:(i%2?'calm':'worried'),
     ...(speaking?{say}:{}), gaze:(who==='busri'?PD:BS) as V3};
 };
 const P=[mk('busri',BS,4,'short'),mk('pakdarto',PD,2,'long')];
 autoGaze(P,[]);
 return {people:P,carts:[],extra:[],cars:[],meters:[],things:{},clock:9+f/30/240,nStoryCars:0};
}
