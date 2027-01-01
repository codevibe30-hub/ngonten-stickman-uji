import {K,type Take,type Kick,type Whip,type Flash,type Props} from '../../engine/camera/takes_api';
import {LINES} from './timeline';
import {sceneOf} from './scenes';
// v3: kamera zoom pembicara MS (diorama tetap kebaca), maks 2 orang, cut cepat antar dialog;
// CU khusus sol sandal. az/el beda tiap diorama (scenes.ts).
export const PROPS:Props={
 sandalRoof:[[0.55,2.62,-0.55],[0.62,0.24,0.4]],
 sandalHand:[[0.28,2.28,0.42],[0.44,0.66,0.16]],
 feetSri:[[-0.8,0.75,0.55],[0.44,0.24,0.32]],
 feetDarto:[[0.8,0.75,0.55],[0.44,0.24,0.32]],
};
export const TAKES:Take[]=(LINES as any).map((L:any,i:number)=>{
 const sp=L.who, sc=sceneOf(i);
 let sub=[sp], size:any='MS';
 if(i===0){sub=[sp,'prop:sandalRoof'];size='MS';}
 if(i===8){sub=[sp,'pakdarto'];size='MS';}
 if(i===9||i===11){sub=[sp,'prop:sandalHand'];size='CU';}
 if(i===10){sub=[sp];size='MCU';}
 if(i===14){sub=[sp,'pakdarto'];size='MS';}
 const az=sc.az+(sp==='busri'?5:-5);
 return {name:'l'+i,why:'zoom '+sp+' '+sc.name+' dialog '+(i+1),fill:false,enter:{kind:'cut'},keys:[
   K(L.start,sub,size,az,sc.el,40,{creep:0,push:1,zoom:size==='CU'?1.0:1.02})
 ]};
});
export const KICKS:Kick[]=[]; export const WHIPS:Whip[]=[]; export const FLASHES:Flash[]=[];
