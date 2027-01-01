import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {Warung, Bench, Gerobak, Surroundings, Motor, KM} from '../../engine/kits/kampung/world';
import {Ink, M, G, Tb} from '../../engine/kits/royalcourt/mats';
import {Atmos, type Look} from '../../engine/kits/stormtown';
import {LINES} from './timeline';
import {sceneOf} from './scenes';
import type {Stage} from './stage';
import {Recipe} from './recipe';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'sandal/mix.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
// tiang besi di atap seng lumbung/warung kampung: pangkal di bubungan, ujung jauh di atas atap
export const ROD = {x: 1.8, base: 3.0, tip: 5.35, z: -1.4};
const lookAt = (_t: number): Look => 'prestorm';

// v6 three.js dari v5: SUPER glossy/mengkilat biar kelihatan 3D — highlight specular kuat hanya di permukaan keras
// (tiang besi, atap seng, toples kaca, gerobak, tabung LPG, jalan basah, motor), muka/baju karakter tetap matte.
const glossMat = (op: number) => new THREE.MeshBasicMaterial({color: new THREE.Color(2.2, 2.25, 2.4), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide});
const GM = {strong: glossMat(0.85), mid: glossMat(0.55), soft: glossMat(0.38)};
const Streak: React.FC<{p: [number, number, number]; s: [number, number]; r?: [number, number, number]; m?: THREE.Material}> = ({p, s, r = [0, 0, 0], m = GM.strong}) =>
  <mesh position={p} rotation={r} scale={[s[0], s[1], 1]} material={m} renderOrder={9}><planeGeometry args={[1, 1]} /></mesh>;
const Gloss: React.FC<{t: number; strike: number; wet: boolean}> = ({t, strike, wet}) => {
  const hit = t >= strike && t < strike + 1.2 ? 1 : 0;
  return (<>
    {/* atap seng: sapuan kilap diagonal lebar di bidang atap */}
    <Streak p={[-1.6, 3.02, -0.55]} s={[3.4, 0.34]} r={[-Math.PI / 2 + 0.11, 0, 0.18]} m={GM.mid} />
    <Streak p={[1.7, 2.86, 0.75]} s={[3.0, 0.26]} r={[-Math.PI / 2 + 0.11, 0, 0.18]} m={GM.strong} />
    <Streak p={[0.2, 2.68, 1.75]} s={[4.2, 0.14]} r={[-Math.PI / 2 + 0.11, 0, 0.1]} m={GM.soft} />
    {/* toples kerupuk kaca di etalase */}
    {[-2.08, -1.78].map((x, i) => <Streak key={'jar' + i} p={[x, 1.17, -0.44]} s={[0.035, 0.3]} r={[0, 0, 0.12]} m={GM.strong} />)}
    {/* gerobak gorengan + tabung LPG hijau + kompor */}
    <Streak p={[2.05, 0.55, 1.16]} s={[0.09, 0.62]} r={[0, 0, 0.35]} m={GM.mid} />
    <Streak p={[2.72, 0.72, 1.16]} s={[0.05, 0.4]} r={[0, 0, 0.35]} m={GM.strong} />
    <Streak p={[1.35, 0.3, 1.42]} s={[0.045, 0.42]} r={[0, 0, 0.1]} m={GM.strong} />
    {/* motor: kilap bodi */}
    <Streak p={[-3.62, 0.62, 3.08]} s={[0.5, 0.07]} r={[0, 0.15, -0.25]} m={GM.mid} />
    {/* jalan basah sesudah hujan: pantulan memanjang */}
    {wet && <>
      <Streak p={[-1.4, 0.025, 4.6]} s={[2.6, 0.5]} r={[-Math.PI / 2, 0, 0.25]} m={GM.mid} />
      <Streak p={[1.8, 0.025, 5.6]} s={[3.2, 0.65]} r={[-Math.PI / 2, 0, -0.15]} m={GM.soft} />
      <Streak p={[0.2, 0.025, 3.8]} s={[1.8, 0.34]} r={[-Math.PI / 2, 0, 0.4]} m={GM.strong} />
    </>}
  </>);
};


// v5 Baginda Raja: background 3D detail berlapis, jangan terlihat kosong (aset kampung kit sendiri, three.js)
const Detail: React.FC<{t: number}> = ({t}) => {
  const m = KM();
  const house = (x: number, z: number, wall: THREE.Material, s = 1) => (
    <group position={[x, 0, z]} scale={[s, s, s]}>
      <M m={wall} p={[0, 1.35, 0]} s={[3.4, 2.7, 2.6]} />
      <M m={m.tile} p={[0, 3.05, -0.75]} s={[3.9, 0.09, 1.9]} r={[-0.52, 0, 0]} />
      <M m={m.tile} p={[0, 3.05, 0.75]} s={[3.9, 0.09, 1.9]} r={[0.52, 0, 0]} />
      <M m={m.door} p={[-0.8, 0.95, 1.33]} s={[0.8, 1.9, 0.07]} />
      <M m={m.frame} p={[0.75, 1.55, 1.33]} s={[1.05, 0.85, 0.06]} /><M m={m.win} p={[0.75, 1.55, 1.37]} s={[0.9, 0.7, 0.05]} />
      <M m={m.fence} p={[0, 0.42, 1.75]} s={[3.4, 0.06, 0.05]} />
      {Array.from({length: 9}, (_, j) => <M key={j} m={m.fence} p={[-1.55 + j * 0.39, 0.4, 1.75]} s={[0.07, 0.8, 0.05]} sh={false} />)}
    </group>);
  const banana = (x: number, z: number, s = 1) => (
    <group position={[x, 0, z]} scale={[s, s, s]}>
      <M g={G.cyl} m={m.trunk} p={[0, 1.15, 0]} s={[0.14, 2.3, 0.14]} />
      {Array.from({length: 7}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0, 2.35, 0]} rotation={[0.85 + 0.06 * Math.sin(t * 1.2 + j), j / 7 * Math.PI * 2, 0]} scale={[0.62, 1.85, 1]} castShadow />)}
      <M g={G.sph} m={m.box1} p={[0.22, 1.85, 0.15]} s={[0.16, 0.28, 0.16]} />
    </group>);
  return <Ink><group>
    {/* background jauh: bukit + awan 3D + rumah kampung lain */}
    {[-16, -6, 5, 15].map((x, i) => <M key={'hill' + i} g={G.sph} m={i % 2 ? m.hill : m.hillFar} p={[x, -2.6, -24 - i * 2]} s={[11, 6.5, 5]} sh={false} />)}
    {[[-9, 8.6, -16], [-2, 9.6, -18], [6, 8.8, -16], [12, 10, -19]].map(([x, y, z], i) => (
      <group key={'cloud' + i} position={[x + Math.sin(t * 0.12 + i) * 0.5, y, z]}>
        <M g={G.sph} m={m.frame} p={[0, 0, 0]} s={[2.6, 0.85, 1.1]} sh={false} />
        <M g={G.sph} m={m.frame} p={[1.5, 0.3, 0]} s={[1.7, 0.75, 1]} sh={false} />
        <M g={G.sph} m={m.frame} p={[-1.6, 0.2, 0]} s={[1.5, 0.65, 1]} sh={false} />
      </group>))}
    {house(-6.4, -2.6, m.wallMint)} {house(6.6, -2.8, m.wallYel, 0.94)} {house(-11, -5, m.wallPink, 1.05)} {house(11.4, -5.4, m.wallBlue, 1.02)}
    {/* midground: pohon pisang/kelapa, tiang listrik + kabel, jemuran, tumpukan kayu, ember */}
    {banana(-4.55, 0.6, 1.05)} {banana(4.7, -0.4, 0.95)} {banana(-8.6, 2.2, 1.15)}
    <group position={[8.4, 0, -3]}><Tb a={[0, 0, 0]} b={[0.7, 7.6, 0.2]} r={0.17} m={m.trunk} />
      {Array.from({length: 7}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0.7, 7.6, 0.2]} rotation={[1.1, j / 7 * Math.PI * 2, 0]} scale={[0.65, 2.6, 1]} />)}</group>
    {[[-5.6, 2.75], [5.9, 2.75]].map(([x, z], i) => <group key={'pole' + i}>
      <M g={G.cyl8} m={m.pole} p={[x, 3.4, z]} s={[0.1, 6.8, 0.1]} /><M m={m.pole} p={[x, 6.35, z]} s={[1.35, 0.09, 0.09]} />
      <M g={G.cyl} m={m.frame} p={[x - 0.45, 6.18, z]} s={[0.07, 0.18, 0.07]} /><M g={G.cyl} m={m.frame} p={[x + 0.45, 6.18, z]} s={[0.07, 0.18, 0.07]} />
    </group>)}
    <Tb a={[-5.6, 6.3, 2.75]} b={[0, 5.75, 2.55]} r={0.016} m={m.cable} /><Tb a={[0, 5.75, 2.55]} b={[5.9, 6.3, 2.75]} r={0.016} m={m.cable} />
    <Tb a={[-5.6, 6.05, 2.85]} b={[5.9, 6.05, 2.85]} r={0.013} m={m.cable} />
    {/* jemuran samping warung */}
    <Tb a={[-4.7, 2.05, 1.9]} b={[-3.75, 2.05, 1.9]} r={0.012} m={m.cable} />
    {[m.box3, m.frame, m.box2, m.box1].map((mm, i) => <M key={'jemur' + i} m={mm} p={[-4.55 + i * 0.24, 1.78, 1.9]} s={[0.2, 0.52, 0.03]} r={[0, 0.12 * Math.sin(t * 1.6 + i), 0]} />)}
    {/* prop kecil: tumpukan kayu, ember, pot tanaman, papan */}
    {[0, 1, 2, 3].map((i) => <M key={'kayu' + i} g={G.cyl} m={m.post} p={[3.95, 0.13 + (i > 1 ? 0.2 : 0), 1.55 + (i % 2) * 0.22]} s={[0.09, 0.95, 0.09]} r={[0, 0, Math.PI / 2]} />)}
    <M g={G.cyl} m={m.box2} p={[-3.35, 0.2, 2.25]} s={[0.21, 0.4, 0.21]} />
    <M g={G.cyl} m={m.box3} p={[3.35, 0.17, 2.35]} s={[0.19, 0.34, 0.19]} />
    <M g={G.sph} m={m.leaf} p={[3.35, 0.52, 2.35]} s={[0.34, 0.3, 0.34]} />
    <M m={m.plankD} p={[-3.85, 0.75, 2.55]} s={[0.62, 0.85, 0.05]} r={[0, 0.35, 0]} />
    {/* foreground: pagar bambu rendah sisi frame, tanaman, batu + marka jalan (tengah tetap bersih buat karakter/caption) */}
    {[-4.6, -4.15, -3.7, 3.7, 4.15, 4.6].map((x, i) => <M key={'pagar' + i} g={G.cyl8} m={m.bench} p={[x, 0.42, 3.05]} s={[0.045, 0.84, 0.045]} />)}
    <M m={m.bench} p={[-4.15, 0.68, 3.05]} s={[1.15, 0.06, 0.06]} /><M m={m.bench} p={[4.15, 0.68, 3.05]} s={[1.15, 0.06, 0.06]} />
    {[[-3.1, 3.7], [3.25, 3.9], [-4.3, 4.6], [4.45, 4.8]].map(([x, z], i) => <group key={'tanaman' + i} position={[x, 0, z]}>
      <M g={G.sph} m={m.leaf} p={[0, 0.3, 0]} s={[0.42, 0.34, 0.42]} />
      <M g={G.sph} m={m.box3} p={[0.22, 0.48, 0.18]} s={[0.07, 0.07, 0.07]} /><M g={G.sph} m={m.box1} p={[-0.2, 0.52, 0.15]} s={[0.06, 0.06, 0.06]} />
    </group>)}
    {[[-2.2, 4.4], [0.4, 5.1], [2.6, 4.5], [-0.9, 6.3], [1.7, 6.8]].map(([x, z], i) =>
      <M key={'marka' + i} m={m.frame} p={[x, 0.03, z]} s={[1.15, 0.025, 0.17]} r={[0, 0.12 * (i % 2 ? 1 : -1), 0]} sh={false} />)}
    {[[-3.6, 5.4], [3.8, 5.9], [-1.8, 7.2]].map(([x, z], i) =>
      <M key={'batu' + i} g={G.sph} m={m.curb} p={[x, 0.09, z]} s={[0.3, 0.16, 0.24]} />)}
  </group></Ink>;
};

// Sandal jepit fisik: sol glossy + tali jepit; tulisan sol via canvas texture terbaca close-up
const soleTex=(text?:string)=>{
 const c=document.createElement('canvas'); c.width=256;c.height=512; const g=c.getContext('2d')!;
 g.fillStyle='#e8442e'; g.beginPath(); g.ellipse(128,256,105,240,0,0,Math.PI*2); g.fill();
 g.strokeStyle='#7a1608'; g.lineWidth=14; g.stroke();
 g.fillStyle='#ffd23e'; for(let y=70;y<470;y+=42){g.beginPath();g.arc(128,y,13,0,Math.PI*2);g.fill();}
 if(text){g.fillStyle='#fff8e6';g.fillRect(28,105,200,310);g.strokeStyle='#111';g.lineWidth=6;g.strokeRect(28,105,200,310);g.fillStyle='#111';g.font='bold 34px sans-serif';g.textAlign='center';
  text.split('\\n').forEach((ln,i)=>g.fillText(ln,128,178+i*56));}
 const tx=new THREE.CanvasTexture(c); tx.colorSpace=THREE.SRGBColorSpace; return tx;
};
const Sandal:React.FC<{p:[number,number,number];r?:[number,number,number];s?:number;text?:string;col?:string}>=({p,r=[0,0,0],s=1,text,col})=>{
 const mat=React.useMemo(()=>new THREE.MeshStandardMaterial({map:soleTex(text),roughness:0.18,metalness:0.05,transparent:true}),[text]);
 const strap=React.useMemo(()=>new THREE.MeshStandardMaterial({color:col||'#ffd23e',roughness:0.25}),[col]);
 return <group position={p} rotation={r} scale={[s,s,s]}>
  <mesh material={mat} castShadow><planeGeometry args={[0.24,0.48]}/></mesh>
  <mesh position={[0,0.1,0.035]} rotation={[0.5,0,0.55]} material={strap}><torusGeometry args={[0.075,0.018,8,20,Math.PI]}/></mesh>
  <mesh position={[0,0.1,0.035]} rotation={[0.5,0,-0.55]} material={strap}><torusGeometry args={[0.075,0.018,8,20,Math.PI]}/></mesh>
  <mesh position={[0,0.16,0.04]} material={strap}><sphereGeometry args={[0.028,12,10]}/></mesh>
 </group>;
};
// v2: set piece beda tiap lokasi dialog (scenes.ts) — elemen kampung Indonesia, glossy permukaan keras
const SceneSets: React.FC<{li: number; t: number}> = ({li, t}) => {
  const m = KM(); const si = Math.min(9, Math.floor(li / 2));
  const pot = (x: number, z: number, s = 1) => <group key={'pot' + x + z} position={[x, 0, z]} scale={[s, s, s]}>
    <M g={G.cyl} m={m.box3} p={[0, 0.18, 0]} s={[0.2, 0.36, 0.2]} />
    <M g={G.sph} m={m.leaf} p={[0, 0.52, 0]} s={[0.34, 0.3, 0.34]} />
    <M g={G.sph} m={m.box1} p={[0.2, 0.66, 0.14]} s={[0.07, 0.07, 0.07]} />
    <M g={G.sph} m={m.jarLid} p={[-0.18, 0.7, 0.12]} s={[0.06, 0.06, 0.06]} /></group>;
  const kursi = (x: number, z: number, mm: any, ry = 0) => <group key={'kursi' + x} position={[x, 0, z]} rotation={[0, ry, 0]}>
    <M m={mm} p={[0, 0.45, 0]} s={[0.44, 0.05, 0.42]} /><M m={mm} p={[0, 0.78, -0.2]} s={[0.44, 0.62, 0.05]} />
    {[[-0.18, -0.16], [0.18, -0.16], [-0.18, 0.16], [0.18, 0.16]].map(([lx, lz], j) =>
      <M key={j} m={mm} p={[lx, 0.22, lz]} s={[0.05, 0.45, 0.05]} />)}</group>;
  return <Ink><group>
    {si === 1 && <>{/* dalam warung: lampu gantung, toples besar, rak kanan, kipas dinding */}
      <Tb a={[-0.75, 2.55, 0.1]} b={[-0.75, 2.15, 0.1]} r={0.012} m={m.cable} />
      <M g={G.cone} m={m.box3} p={[-0.75, 2.08, 0.1]} s={[0.2, 0.16, 0.2]} />
      <M g={G.sph} m={m.frame} p={[-0.75, 1.98, 0.1]} s={[0.07, 0.09, 0.07]} sh={false} />
      <pointLight position={[-0.75, 1.95, 0.35]} intensity={7} distance={5} decay={1.8} color="#ffc37a" />
      {[1.55, 1.95].map((x, i) => <group key={'tj' + i} position={[x, 0.99, -0.45]}>
        <M g={G.cyl} m={m.glass} p={[0, 0.22, 0]} s={[0.15, 0.44, 0.15]} sh={false} />
        <M g={G.cyl} m={m.kerupuk} p={[0, 0.16, 0]} s={[0.14, 0.32, 0.14]} sh={false} />
        <M g={G.cyl} m={m.jarLid} p={[0, 0.46, 0]} s={[0.16, 0.05, 0.16]} /></group>)}
      <M m={m.shelf} p={[2.35, 1.35, -2.0]} s={[1.7, 0.05, 0.32]} />
      {[0, 1, 2, 3, 4].map((i) => <M key={'rk' + i} m={[m.box2, m.box1, m.box4, m.box3, m.box2][i]} p={[1.75 + i * 0.32, 1.52, -2.0]} s={[0.26, 0.3, 0.24]} />)}
      <group position={[3.35, 2.05, -1.2]} rotation={[0, -0.5, 0]}>
        <M g={G.cyl32} m={m.frame} s={[0.34, 0.05, 0.34]} r={[Math.PI / 2, 0, 0]} sh={false} />
        {[0, 1, 2].map((i) => <M key={'fan' + i} m={m.box2} p={[0, 0, 0.04]} s={[0.13, 0.3, 0.02]} r={[0, 0, i * 2.1 + t * 7]} sh={false} />)}
      </group>
    </>}
    {si === 2 && <>{/* gang samping: dinding papan, jemuran besar, ember, pot, kardus */}
      <M m={m.plankD} p={[-4.95, 1.35, 1.05]} s={[3.6, 2.7, 0.14]} />
      <M m={m.zinc} p={[-4.95, 2.82, 1.3]} s={[3.9, 0.06, 1.1]} r={[0.22, 0, 0]} />
      <Tb a={[-6.5, 2.25, 1.5]} b={[-3.4, 2.25, 1.5]} r={0.014} m={m.cable} />
      {[m.box3, m.frame, m.box2, m.box1, m.wallPink, m.box4].map((mm, i) =>
        <M key={'jm' + i} m={mm} p={[-6.2 + i * 0.52, 1.86, 1.5]} s={[0.44, 0.74, 0.03]} r={[0, 0.14 * Math.sin(t * 1.7 + i), 0]} />)}
      <M g={G.cyl} m={m.box2} p={[-6.35, 0.24, 2.5]} s={[0.26, 0.48, 0.26]} />
      <M g={G.cyl} m={m.glass} p={[-6.35, 0.47, 2.5]} s={[0.24, 0.03, 0.24]} sh={false} />
      {pot(-3.55, 2.65, 1.1)} {pot(-6.55, 1.75, 0.9)}
      <M m={m.box4} p={[-3.7, 0.26, 1.6]} s={[0.55, 0.52, 0.5]} r={[0, 0.3, 0]} />
      <M m={m.box1} p={[-3.72, 0.72, 1.62]} s={[0.46, 0.4, 0.44]} r={[0, -0.15, 0]} />
    </>}
    {si === 3 && <>{/* halaman pohon pisang: pisang besar, sumur timba, pagar bambu, pot */}
      <group position={[5.25, 0, 0.75]}>
        <M g={G.cyl} m={m.trunk} p={[0, 1.35, 0]} s={[0.17, 2.7, 0.17]} />
        {Array.from({length: 8}, (_, j) => <mesh key={j} geometry={G.plane} material={m.leaf} position={[0, 2.75, 0]}
          rotation={[0.85 + 0.06 * Math.sin(t * 1.3 + j), j / 8 * Math.PI * 2, 0]} scale={[0.75, 2.2, 1]} castShadow />)}
        <M g={G.sph} m={m.box1} p={[0.3, 2.1, 0.2]} s={[0.2, 0.36, 0.2]} />
        <M g={G.sph} m={m.box1} p={[-0.28, 1.95, 0.15]} s={[0.17, 0.3, 0.17]} />
      </group>
      <group position={[6.85, 0, 1.15]}>
        <M g={G.cyl32} m={m.curb} p={[0, 0.32, 0]} s={[0.52, 0.64, 0.52]} />
        <M g={G.cyl32} m={m.win} p={[0, 0.6, 0]} s={[0.44, 0.06, 0.44]} sh={false} />
        <Tb a={[-0.55, 0, 0]} b={[-0.55, 1.5, 0]} r={0.04} m={m.post} /><Tb a={[0.55, 0, 0]} b={[0.55, 1.5, 0]} r={0.04} m={m.post} />
        <Tb a={[-0.55, 1.5, 0]} b={[0.55, 1.5, 0]} r={0.035} m={m.post} />
        <Tb a={[0, 1.5, 0]} b={[0, 0.95, 0]} r={0.01} m={m.cable} />
        <M g={G.cyl} m={m.box3} p={[0, 0.82, 0]} s={[0.16, 0.26, 0.16]} />
      </group>
      {[-1, 0, 1, 2, 3, 4, 5, 6].map((i) => <M key={'pg' + i} g={G.cyl8} m={m.bench} p={[3.6 + i * 0.55, 0.42, 0.35]} s={[0.045, 0.84, 0.045]} />)}
      <M m={m.bench} p={[5.25, 0.68, 0.35]} s={[3.9, 0.06, 0.06]} />
      {pot(3.85, 2.7, 1.15)} {pot(6.6, 2.75, 1)}
    </>}
    {(si === 4 || si === 5) && <>{/* tangga bambu naik atap + bangku + ember */}
      <Tb a={[2.32, 0, 2.95]} b={[2.78, 2.72, 1.98]} r={0.045} m={m.bench} />
      <Tb a={[2.92, 0, 2.95]} b={[3.32, 2.72, 1.98]} r={0.045} m={m.bench} />
      {[0.14, 0.3, 0.46, 0.62, 0.78, 0.94].map((u, i) =>
        <Tb key={'rung' + i} a={[2.32 + 0.46 * u, 2.72 * u, 2.95 - 0.97 * u]} b={[2.92 + 0.4 * u, 2.72 * u, 2.95 - 0.97 * u]} r={0.032} m={m.post} />)}
      <M m={m.bench} p={[1.95, 0.5, 2.95]} s={[0.62, 0.07, 0.4]} />
      {[[-0.24, -0.14], [0.24, -0.14], [-0.24, 0.14], [0.24, 0.14]].map(([lx, lz], j) =>
        <M key={'bk' + j} m={m.bench} p={[1.95 + lx, 0.25, 2.95 + lz]} s={[0.06, 0.5, 0.06]} />)}
      <M g={G.cyl} m={m.box3} p={[3.45, 0.22, 2.9]} s={[0.24, 0.44, 0.24]} />
      <M g={G.cyl} m={m.frame} p={[3.45, 0.43, 2.9]} s={[0.22, 0.03, 0.22]} sh={false} />
    </>}
    {si === 6 && <>{/* jalan kampung: tiang listrik dekat + kabel + papan + marka */}
      <M g={G.cyl8} m={m.pole} p={[-3.35, 3.5, 3.3]} s={[0.11, 7, 0.11]} />
      <M m={m.pole} p={[-3.35, 6.55, 3.3]} s={[1.5, 0.09, 0.09]} />
      <M g={G.cyl} m={m.frame} p={[-3.85, 6.36, 3.3]} s={[0.08, 0.2, 0.08]} />
      <M g={G.cyl} m={m.frame} p={[-2.85, 6.36, 3.3]} s={[0.08, 0.2, 0.08]} />
      <Tb a={[-3.85, 6.45, 3.3]} b={[0.5, 5.9, 2.9]} r={0.016} m={m.cable} />
      <Tb a={[-2.85, 6.45, 3.3]} b={[1.5, 6.0, 2.9]} r={0.016} m={m.cable} />
      <M m={m.box1} p={[-3.35, 2.5, 3.42]} s={[0.72, 0.95, 0.05]} r={[0, 0.18, 0]} />
      <M m={m.box3} p={[-3.35, 2.78, 3.46]} s={[0.6, 0.2, 0.03]} r={[0, 0.18, 0]} sh={false} />
      <M m={m.frame} p={[-3.35, 2.38, 3.46]} s={[0.55, 0.42, 0.03]} r={[0, 0.18, 0]} sh={false} />
      {[[-2.4, 6.9], [-0.6, 7.4], [1.2, 6.9]].map(([x, z], i) =>
        <M key={'mk' + i} m={m.frame} p={[x, 0.04, z]} s={[1.3, 0.03, 0.2]} r={[0, 0.1, 0]} sh={false} />)}
      {pot(1.15, 4.6, 1.05)}
    </>}
    {si === 7 && <>{/* teras rumah Bu Sri: slab, tiang, atap seng teras, kursi plastik, pot, keset */}
      <M m={m.curb} p={[6.35, 0.07, -0.35]} s={[3.6, 0.14, 2.1]} />
      {[4.75, 7.95].map((x, i) => <M key={'tp' + i} g={G.cyl8} m={m.post} p={[x, 1.3, 0.55]} s={[0.07, 2.6, 0.07]} />)}
      <M m={m.zinc} p={[6.35, 2.68, -0.25]} s={[3.9, 0.06, 2.3]} r={[0.16, 0, 0]} />
      {kursi(4.95, -0.75, m.box2, 0.25)} {kursi(7.75, -0.7, m.box3, -0.2)}
      <M m={m.box3} p={[6.35, 0.16, 0.35]} s={[1.1, 0.03, 0.55]} sh={false} />
      <M m={m.box1} p={[6.35, 0.175, 0.35]} s={[0.9, 0.03, 0.38]} sh={false} />
      {pot(5.15, 0.55, 1.1)} {pot(7.55, 0.6, 1)}
      <M m={m.plankD} p={[7.9, 0.55, -1.15]} s={[0.7, 1.1, 0.08]} />
      {[0, 1, 2].map((i) => <M key={'rak' + i} m={m.shelf} p={[7.9, 0.28 + i * 0.34, -1.02]} s={[0.62, 0.04, 0.22]} />)}
    </>}
    {si === 8 && <>{/* samping gerobak: krat botol, galon, kursi bakso, payung */}
      {[0, 1].map((r) => <group key={'krat' + r} position={[0.55, 0.24 + r * 0.48, 1.55]}>
        <M m={r ? m.box2 : m.box3} s={[0.58, 0.44, 0.44]} />
        {[-0.18, 0, 0.18].map((lx, j) => <M key={j} g={G.cyl} m={m.glass} p={[lx, 0.3, 0]} s={[0.055, 0.2, 0.055]} sh={false} />)}
      </group>)}
      <group position={[3.65, 0, 1.7]}>
        <M g={G.cyl} m={m.glass} p={[0, 0.32, 0]} s={[0.19, 0.55, 0.19]} sh={false} />
        <M g={G.cyl} m={m.box2} p={[0, 0.64, 0]} s={[0.07, 0.12, 0.07]} />
      </group>
      {kursi(0.75, 2.75, m.box3, 0.4)} {kursi(3.55, 2.8, m.box2, -0.35)}
      <Tb a={[3.9, 0, 1.15]} b={[3.9, 2.35, 1.15]} r={0.03} m={m.post} />
      <M g={G.cone} m={m.box1} p={[3.9, 2.42, 1.15]} s={[1.05, 0.42, 1.05]} />
    </>}
    {si === 9 && <>{/* pos ronda: tiang, atap genteng, bangku panjang, papan, kentongan, lampu */}
      <group position={[-6.45, 0, 0.95]}>
        {[[-1.25, -0.85], [1.25, -0.85], [-1.25, 0.85], [1.25, 0.85]].map(([lx, lz], i) =>
          <M key={'pp' + i} g={G.cyl8} m={m.post} p={[lx, 1.25, lz]} s={[0.08, 2.5, 0.08]} />)}
        <M m={m.tile} p={[0, 2.78, -0.62]} s={[3.3, 0.08, 1.55]} r={[-0.42, 0, 0]} />
        <M m={m.tile} p={[0, 2.78, 0.62]} s={[3.3, 0.08, 1.55]} r={[0.42, 0, 0]} />
        <M m={m.bench} p={[0, 0.52, 0.55]} s={[2.5, 0.07, 0.45]} />
        <M m={m.bench} p={[0, 0.52, -0.55]} s={[2.5, 0.07, 0.45]} />
        <M m={m.plankD} p={[0, 0.3, 0]} s={[2.6, 0.08, 1.7]} />
        <M m={m.box4} p={[-0.75, 1.75, -0.88]} s={[1.15, 0.85, 0.05]} />
        <M m={m.box3} p={[-0.75, 2.02, -0.84]} s={[1.0, 0.2, 0.03]} sh={false} />
        {[0, 1, 2].map((i) => <M key={'jd' + i} m={m.win} p={[-0.75, 1.72 - i * 0.22, -0.84]} s={[0.85, 0.07, 0.03]} sh={false} />)}
        <Tb a={[0.95, 2.45, 0.8]} b={[0.95, 2.0, 0.8]} r={0.012} m={m.cable} />
        <M g={G.cyl} m={m.post} p={[0.95, 1.72, 0.8]} s={[0.11, 0.55, 0.11]} />
        <M g={G.sph} m={m.frame} p={[0, 2.32, 0]} s={[0.08, 0.1, 0.08]} sh={false} />
        <pointLight position={[0, 2.25, 0.3]} intensity={6} distance={5} decay={1.8} color="#ffc37a" />
      </group>
      {pot(-4.55, 2.5, 1.05)} {pot(-8.35, 2.45, 0.95)}
    </>}
  </group></Ink>;
};
export const SetBefore: React.FC<P> = ({f}) => {
  const t=f/30; const li=Math.max(0,(LINES as any).findIndex((L:any,i:number)=>t>=L.start&&((LINES as any)[i+1]?t<(LINES as any)[i+1].start:true)));
  return (<>
    <Atmos look={lookAt(t)} t={t} flash={0} flashAt={[0,5,0]} shadowAt={[0,2,0]} shadowR={18} />
    <Surroundings t={t} /><Detail t={t} />
    <Recipe t={t} storm={false} wet={false} />
    <Warung clockSec={t} /><Bench />
    <Gerobak flame={0.7} gas={0} knob={0} t={t} />
    <Motor p={[-3.5,0,2.9]} ry={0.15} col="#2a5fa8" run={0} spin={0} t={t} id={1} />
    <Gloss t={t} strike={-9} wet={false} />
    <SceneSets li={li} t={t} />
    {/* sepasang sandal REBAH di bidang seng atap (bukan menggantung papan), dialog awal + tangga */}
    {li<12&&<><Sandal p={[-0.95,2.68,2.02]} r={[-Math.PI/2+0.11,0,0.16]} s={1.55}/>
    <Sandal p={[-0.48,2.7,1.98]} r={[-Math.PI/2+0.11,0,-0.12]} s={1.55}/></>}
    {/* sandal kaki ngikut posisi tokoh tiap lokasi: Bu Sri satu sandal, Pak Darto sempit sebelah */}
    {(()=>{const sc=sceneOf(li);return <>
      <Sandal p={[sc.bs[0]-0.16,sc.bs[1]+0.09,sc.bs[2]+0.36]} r={[-Math.PI/2,0,0.1]} s={1.35}/>
      <Sandal p={[sc.pd[0]-0.2,sc.pd[1]+0.09,sc.pd[2]+0.36]} r={[-Math.PI/2,0,-0.08]} s={0.95} col="#2a9df4"/>
      <Sandal p={[sc.pd[0]+0.2,sc.pd[1]+0.09,sc.pd[2]+0.36]} r={[-Math.PI/2,0,0.08]} s={1.35} col="#2a9df4"/>
    </>;})()}
    {/* sandal di tangan Pak Darto di tangga, sol + tulisan besar menghadap kamera dialog 10-12 */}
    {li>=9&&li<=11&&<Sandal p={[2.32,2.42,2.5]} r={[0,0,0.06]} s={1.45} text={"MILIK\nBU SRI\nJANGAN\nDIPINJAM\nPAK DARTO"}/>}
  </>);
};
export const SetAfter: React.FC<P> = () => null;
