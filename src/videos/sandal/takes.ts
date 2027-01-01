import {K,type Take,type Kick,type Whip,type Flash,type Props} from '../../engine/camera/takes_api';
import {LINES} from './timeline';
// Kamera zoom pembicara, maks 2 orang, cut cepat antar dialog (tiap dialog take sendiri, tanpa move pelan)
export const PROPS:Props={
 sandalRoof:[[-0.82,2.42,2.02],[0.42,0.22,0.3]],
 sandalHand:[[0.55,1.28,2.78],[0.34,0.5,0.12]],
 feetSri:[[-0.82,0.18,2.72],[0.42,0.22,0.3]],
 feetDarto:[[0.82,0.18,2.72],[0.42,0.22,0.3]],
};
export const TAKES:Take[]=(LINES as any).map((L:any,i:number)=>{
 const sp=L.who, other=sp==='busri'?'pakdarto':'busri';
 let sub=[sp,other], size:any='CU';
 if(i===0||i===2){sub=[sp,'prop:sandalRoof'];size='MCU';}
 if(i===5||i===6){sub=['busri','prop:feetSri'];size='MS';}
 if(i===9||i===11){sub=[sp,'prop:sandalHand'];size='CU';}
 if(i===14||i===15){sub=['pakdarto','prop:feetDarto'];size='MS';}
 return {name:'l'+i,why:'zoom '+sp+' dialog '+(i+1),fill:false,enter:{kind:'cut'},keys:[
   K(L.start,sub,size,sp==='busri'?7:-7,2,40,{creep:0,push:1,zoom:i%3===0?1.12:1.04})
 ]};
});
export const KICKS:Kick[]=[]; export const WHIPS:Whip[]=[]; export const FLASHES:Flash[]=[];
