import {Canvas} from '@react-three/fiber';
import {OrbitControls,Grid} from '@react-three/drei';
import {useMemo} from 'react';
import * as THREE from 'three';
import type {SceneDocument,SceneObject,Wall} from './types';
export type Selection={type:'wall'|'room'|'object';id:string};
function Floor({boundary,color,onClick}:{boundary:[number,number][];color:string;onClick:()=>void}){
 const shape=useMemo(()=>{const s=new THREE.Shape();boundary.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();return s},[boundary]);
 return <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.005,0]} onClick={e=>{e.stopPropagation();onClick()}} receiveShadow><shapeGeometry args={[shape]}/><meshStandardMaterial color={color} side={THREE.DoubleSide}/></mesh>
}
function WallMesh({wall,doc,selected,cutaway,onSelect}:{wall:Wall;doc:SceneDocument;selected:boolean;cutaway:boolean;onSelect:()=>void}){
 const [x,z]=wall.start,[ex,ez]=wall.end,dx=ex-x,dz=ez-z,len=Math.hypot(dx,dz),h=cutaway?Math.min(.65,wall.height):wall.height;
 const left=doc.materials[wall.left_material_id]?.base_color||'#eee4d6',right=doc.materials[wall.right_material_id]?.base_color||left;
 return <mesh position={[(x+ex)/2,h/2,(z+ez)/2]} rotation={[0,-Math.atan2(dz,dx),0]} onClick={e=>{e.stopPropagation();onSelect()}} castShadow receiveShadow><boxGeometry args={[len,h,wall.thickness]}/>{[left,left,left,left,left,right].map((c,i)=><meshStandardMaterial key={i} attach={'material-'+i} color={c} emissive={selected?'#ad7744':'#000000'} emissiveIntensity={selected?.25:0}/>)}</mesh>
}
function ObjectMesh({o,color,selected,onSelect}:{o:SceneObject;color:string;selected:boolean;onSelect:()=>void}){
 const [w,h,d]=o.dimensions;
 const block=(p:[number,number,number],s:[number,number,number],c=color,key='main')=><mesh key={key} position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} emissive={selected?'#ad7744':'#000000'} emissiveIntensity={selected?.25:0}/></mesh>;
 return <group position={o.position} rotation={o.rotation} onClick={e=>{e.stopPropagation();onSelect()}}>
 {o.category==='Sofa'||o.category==='Chair'?<>{block([0,h*.24,0],[w,h*.48,d])}{block([0,h*.7,-d*.38],[w,h*.6,d*.24],color,'back')}{block([-w*.44,h*.46,0],[w*.12,h*.5,d],color,'left')}{block([w*.44,h*.46,0],[w*.12,h*.5,d],color,'right')}</>:o.category==='Bed'?<>{block([0,h*.2,0],[w,h*.4,d],color)}{block([0,h*.52,0],[w*.97,h*.25,d*.96],'#eee9df','mattress')}{block([0,h*.7,-d*.4],[w*.82,h*.18,d*.2],'#faf6eb','pillow')}{block([0,h*.45,-d*.48],[w,h*.9,d*.06],color,'head')}</>:o.category==='Table'?<>{block([0,h*.94,0],[w,h*.12,d])}{[-1,1].flatMap(x=>[-1,1].map(z=>block([x*w*.42,h*.44,z*d*.4],[.07,h*.88,.07],color,x+':'+z)))}</>:block([0,h/2,0],[w,h,d])}
 {selected&&<mesh position={[0,h/2,0]}><boxGeometry args={[w+.04,h+.04,d+.04]}/><meshBasicMaterial color="#b66e3c" wireframe transparent opacity={.5}/></mesh>}
 </group>
}
export function Viewport({doc,level,all,plan,cutaway,selection,onSelect}:{doc:SceneDocument;level:string;all:boolean;plan:boolean;cutaway:boolean;selection:Selection|null;onSelect:(s:Selection|null)=>void}){
 return <Canvas key={plan?'plan':'orbit'} orthographic={plan} camera={plan?{position:[0,18,.001],zoom:65,near:.1,far:200}:{position:[9,8,10],fov:42}} shadows onPointerMissed={()=>onSelect(null)}>
 <color attach="background" args={['#e9e6df']}/><ambientLight intensity={doc.environment.ambient_intensity}/><directionalLight position={[5,9,4]} intensity={doc.environment.sunlight_intensity} castShadow shadow-mapSize={[1024,1024]}/>
 <Grid args={[40,40]} position={[0,-.04,0]} cellSize={doc.editor.grid_size} sectionSize={1} cellColor="#c2beb4" sectionColor="#a5a198" fadeDistance={30}/>
 {doc.levels.filter(l=>all||l.id===level).map(l=><group key={l.id} position={[0,l.elevation,0]}>
 {doc.rooms.filter(r=>r.level_id===l.id).map(r=><Floor key={r.id} boundary={r.boundary} color={doc.materials[r.floor_material_id]?.base_color||'#be9c78'} onClick={()=>onSelect({type:'room',id:r.id})}/>)}
 {doc.walls.filter(w=>w.level_id===l.id).map(w=><WallMesh key={w.id} wall={w} doc={doc} selected={selection?.id===w.id} cutaway={cutaway||plan} onSelect={()=>onSelect({type:'wall',id:w.id})}/>)}
 {doc.objects.filter(o=>o.level_id===l.id&&o.visible).map(o=><ObjectMesh key={o.id} o={o} color={doc.materials[o.material_slots.main]?.base_color||'#aa9980'} selected={selection?.id===o.id} onSelect={()=>onSelect({type:'object',id:o.id})}/>)}
 </group>)}
 <OrbitControls makeDefault enableRotate={!plan} minDistance={1} maxDistance={80} maxPolarAngle={Math.PI/2-.01}/>
 </Canvas>
}
