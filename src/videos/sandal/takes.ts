import {K,type Take,type Kick,type Whip,type Flash,type Props} from '../../engine/camera/takes_api';
import {LINES} from './timeline';
import {sceneOf} from './scenes';
// Kamera zoom pembicara, maks 2 orang, cut cepat antar dialog; az/el beda tiap lokasi (scenes.ts)
export const PROPS:Props={
 sandalRoof:[[-0.72,2.66,2.08],[0.5,0.2,0.34]],
 sandalHand:[[2.32,2.42,2.5],[0.42,0.62,0.14]],
 feetSri:[[5.65,0.18,-0.3],[0.42,0.22,0.3]],
 feetDarto:[[7.05,0.18,-0.3],[0.42,0.22,0.3]],
};
export const TAKES:Take[]=(LINES as any).map((L:any,i:number)=>{
 const sp=L.who, sc=sceneOf(i);
 let sub=[sp], size:any='MCU';
 if(i===0){sub=[sp,'prop:sandalRoof'];size='MCU';}
 if(i===2){sub=[sp];size='MCU';}
 if(i===5||i===6){sub=[sp];size='MS';}
 if(i===8){sub=[sp,'pakdarto'];size='MCU';}
 if(i===9||i===10||i===11){sub=[sp,'prop:sandalHand'];size='CU';}
 if(i===14||i===15){sub=[sp];size='MS';}
 const az=sc.az+(sp==='busri'?5:-5);
 return {name:'l'+i,why:'zoom '+sp+' '+sc.name+' dialog '+(i+1),fill:false,enter:{kind:'cut'},keys:[
   K(L.start,sub,size,az,sc.el,40,{creep:0,push:1,zoom:size==='CU'?1.0:1.02})
 ]};
});
export const KICKS:Kick[]=[]; export const WHIPS:Whip[]=[]; export const FLASHES:Flash[]=[];
