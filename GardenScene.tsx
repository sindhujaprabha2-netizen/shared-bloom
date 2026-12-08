import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Float } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { GardenItem } from '../lib/gardenService';

function Flower({item,onPick}:{item:GardenItem;onPick:()=>void}){
 const group=useRef<THREE.Group>(null); useFrame(({clock})=>{if(group.current)group.current.rotation.z=Math.sin(clock.elapsedTime*1.4+item.x)*.045});
 const petal=item.mutation_type==='golden'?'#e8b94f':item.mutation_type==='bioluminescent'?'#72e5d2':item.color_hex;
 const stage=item.growth_stage;
 return <group ref={group} position={[item.x,.62,item.z]} rotation={[0,item.rotation_y,0]} onClick={e=>{e.stopPropagation();onPick()}}>
  <mesh position={[0,.45,0]} castShadow><cylinderGeometry args={[.035,.055,.9,5]}/><meshStandardMaterial color="#668b58" flatShading/></mesh>
  <mesh position={[-.16,.27,0]} rotation={[0,0,.7]}><coneGeometry args={[.13,.28,5]}/><meshStandardMaterial color="#7ea66d" flatShading/></mesh><mesh position={[.15,.35,0]} rotation={[0,0,-.7]}><coneGeometry args={[.12,.25,5]}/><meshStandardMaterial color="#648e5d" flatShading/></mesh>
  {stage===0?<group position={[0,.94,0]}><mesh rotation={[0,0,.5]}><sphereGeometry args={[.15,5,4]}/><meshStandardMaterial color={petal}/></mesh></group>:<group position={[0,.98,0]}>
   {item.item_type==='Lavender Sprig'?Array.from({length:6},(_,i)=><mesh key={i} position={[Math.sin(i)*.1,.04+i*.045,Math.cos(i)*.1]}><dodecahedronGeometry args={[.095,0]}/><meshStandardMaterial color={petal} flatShading emissive={item.mutation_type==='bioluminescent'?'#287d8d':'#000000'} emissiveIntensity={.5}/></mesh>):<>
    {Array.from({length:item.item_type==='Sunflower'?12:8},(_,i)=><mesh key={i} position={[Math.cos(i*Math.PI/4)*.2,.02,Math.sin(i*Math.PI/4)*.2]} rotation={[0,0,Math.cos(i*Math.PI/4)*.25]}><icosahedronGeometry args={[stage===1?.105:.14,0]}/><meshStandardMaterial color={petal} flatShading emissive={item.mutation_type==='bioluminescent'?'#39b9bf':'#000000'} emissiveIntensity={.65}/></mesh>)}
    <mesh><dodecahedronGeometry args={[.14,0]}/><meshStandardMaterial color={item.item_type==='Sunflower'?'#5b422b':'#e8bd70'} flatShading/></mesh>
   </>}
  </group>}
  {item.mutation_type!=='none'&&<pointLight position={[0,1.1,0]} color={petal} intensity={.6} distance={2}/>}<mesh position={[0,.45,0]} visible={false}><cylinderGeometry args={[.35,.35,1.5,8]}/><meshBasicMaterial transparent opacity={0}/></mesh>
 </group>
}
function Decor({item,onPick}:{item:GardenItem;onPick:()=>void}){const common={onClick:(e:any)=>{e.stopPropagation();onPick()},castShadow:true};return <group position={[item.x,.62,item.z]} rotation={[0,item.rotation_y,0]}>
 {item.item_type==='Koi Pond'?<><mesh {...common} position={[0,.02,0]}><cylinderGeometry args={[.68,.72,.12,9]}/><meshStandardMaterial color="#9b9b88" flatShading/></mesh><mesh {...common} position={[0,.09,0]}><cylinderGeometry args={[.56,.56,.035,24]}/><meshStandardMaterial color="#65aeb1" roughness={.2}/></mesh>{[0,1,2].map(i=><mesh key={i} position={[Math.cos(i*2.1)*.25,.14,Math.sin(i*2.1)*.25]}><capsuleGeometry args={[.045,.15,3,5]}/><meshStandardMaterial color={i===1?'#f0a45e':'#f1e6c8'}/></mesh>)}</>:item.item_type==='Wooden Bench'?<><mesh {...common} position={[0,.32,0]}><boxGeometry args={[1,.13,.35]}/><meshStandardMaterial color="#9a6845"/></mesh><mesh {...common} position={[0,.62,-.15]}><boxGeometry args={[1,.48,.1]}/><meshStandardMaterial color="#a97952"/></mesh>{[-.38,.38].map(x=><mesh key={x} position={[x,.12,0]}><boxGeometry args={[.09,.35,.1]}/><meshStandardMaterial color="#765039"/></mesh>)}</>:item.item_type==='Stone Fountain'?<><mesh {...common} position={[0,.12,0]}><cylinderGeometry args={[.48,.58,.22,8]}/><meshStandardMaterial color="#a7aaa0" flatShading/></mesh><mesh position={[0,.42,0]}><cylinderGeometry args={[.12,.18,.5,7]}/><meshStandardMaterial color="#929b96"/></mesh><mesh position={[0,.7,0]}><sphereGeometry args={[.2,8,5]}/><meshStandardMaterial color="#80b8b4"/></mesh></>:item.item_type==='Garden Lantern'?<><mesh {...common} position={[0,.38,0]}><boxGeometry args={[.34,.58,.34]}/><meshStandardMaterial color="#806044"/></mesh><mesh position={[0,.42,0]}><boxGeometry args={[.24,.34,.24]}/><meshStandardMaterial color="#ffe0a0" emissive="#f8b85b" emissiveIntensity={1.2}/></mesh><pointLight position={[0,.5,0]} color="#ffc978" intensity={1.3} distance={3}/></>:<><mesh {...common} position={[0,.3,0]}><boxGeometry args={[.65,.5,.18]}/><meshStandardMaterial color="#b47c54"/></mesh></>}
 </group>}
function Island({items,onPick,onGround}:{items:GardenItem[];onPick:(i:GardenItem)=>void;onGround:(p:{x:number;z:number})=>void}){const root=useRef<THREE.Group>(null);useFrame(({clock})=>{if(root.current)root.current.position.y=Math.sin(clock.elapsedTime*.55)*.07});return <group ref={root}>
 <mesh position={[0,-.13,0]} receiveShadow castShadow onClick={e=>{e.stopPropagation();onGround({x:e.point.x,z:e.point.z})}}><boxGeometry args={[9.8,.48,9.8,1,1,1]}/><meshStandardMaterial color="#8a624b" flatShading/></mesh>
 <mesh position={[0,.16,0]} receiveShadow castShadow onClick={e=>{e.stopPropagation();onGround({x:e.point.x,z:e.point.z})}}><boxGeometry args={[9.65,.22,9.65]}/><meshStandardMaterial color="#88a875" flatShading/></mesh>
 <mesh position={[0,-.55,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[4.1,1.1,4]}/><meshStandardMaterial color="#80634e" flatShading/></mesh>
 {Array.from({length:24},(_,i)=><mesh key={i} position={[(Math.sin(i*12.3)*4.55),.31,(Math.cos(i*8.1)*4.55)]} rotation={[0,i,0]}><coneGeometry args={[.12,.3,4]}/><meshStandardMaterial color="#779c69" flatShading/></mesh>)}
 <group position={[3.85,.34,3.75]} onClick={e=>{e.stopPropagation();window.dispatchEvent(new Event('open-guestbook'))}}><mesh castShadow><cylinderGeometry args={[.07,.09,.95,6]}/><meshStandardMaterial color="#805438"/></mesh><mesh position={[0,.55,0]}><boxGeometry args={[.85,.42,.12]}/><meshStandardMaterial color="#9a6947"/></mesh><Html position={[0,.55,.08]} center distanceFactor={8}><div className="sign-label">GUESTBOOK</div></Html></group>
 {items.map(item=><group key={item.id}>{item.category==='flower'?<Flower item={item} onPick={()=>onPick(item)}/>:<Decor item={item} onPick={()=>onPick(item)}/>}</group>)}
 </group>}
export default function GardenScene({items,onPick,onGround,time,weather}:{items:GardenItem[];onPick:(i:GardenItem)=>void;onGround:(p:{x:number;z:number})=>void;time:string;weather:string}){const bg=time==='Starry Night'?'#202b48':time==='Golden Hour'?'#f0b994':'#cfe2dc';const particles=useMemo(()=>Array.from({length:weather==='Clear'?18:weather==='Rain'?100:70},()=>({x:(Math.random()-.5)*13,y:Math.random()*7+1,z:(Math.random()-.5)*13,s:.025+Math.random()*.035})),[weather]);return <Canvas shadows dpr={[1,1.7]} camera={{position:[12,12,12],fov:34}} gl={{antialias:true,preserveDrawingBuffer:true}}>
 <color attach="background" args={[bg]}/><fog attach="fog" args={[bg,17,30]}/><ambientLight intensity={time==='Starry Night'?.5:1.05}/><hemisphereLight args={['#fff2dc','#718b70',time==='Starry Night'?.5:1.1]}/><directionalLight position={time==='Golden Hour'?[-5,8,4]:[6,10,5]} intensity={time==='Starry Night'?.65:2} castShadow shadow-mapSize={[1024,1024]}/>
 <Island items={items} onPick={onPick} onGround={onGround}/>
 {particles.map((p,i)=><mesh key={i} position={[p.x,p.y,p.z]}><sphereGeometry args={[p.s,5,4]}/><meshBasicMaterial color={weather==='Rain'?'#c5e9f2':weather==='Snow'?'#fffdf2':weather==='Autumn'?'#d88d50':weather==='Blossoms'?'#efb2c6':'#fff4d5'} transparent opacity={.7}/></mesh>)}
 <OrbitControls makeDefault enableDamping minPolarAngle={Math.PI/6} maxPolarAngle={Math.PI/2.35} minDistance={9} maxDistance={22} target={[0,0,0]}/>
 </Canvas>}
