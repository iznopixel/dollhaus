import {Canvas} from '@react-three/fiber';
import {OrbitControls,Grid} from '@react-three/drei';
import {useMemo,useEffect} from 'react';
import {tableSections,type TableShape} from './furniture';
import type {WallTexture} from './types';
import * as THREE from 'three';
import type {SceneDocument,SceneObject,Wall} from './types';
export type Selection={type:'wall'|'room'|'object';id:string};
function Floor({boundary,color,onClick}:{boundary:[number,number][];color:string;onClick:()=>void}){
 const shape=useMemo(()=>{const s=new THREE.Shape();boundary.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();return s},[boundary]);
 return <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.005,0]} onClick={e=>{e.stopPropagation();onClick()}} receiveShadow><shapeGeometry args={[shape]}/><meshStandardMaterial color={color} side={THREE.DoubleSide}/></mesh>
}
function useTexture(kind:WallTexture|undefined){
 const map=useMemo(()=>{if(!kind||kind==='smooth')return null;const n=128, data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=(y*n+x)*4;const noise=Math.sin(x*12.9898+y*78.233)*43758.5453;const rand=noise-Math.floor(noise);const cx=x%32-16,cy=y%32-16;const angle=Math.atan2(cy,cx),radius=Math.hypot(cx,cy);const val=kind==='mop_head'?128+45*Math.sin(radius*.65+Math.sin(angle*7)*2)*Math.max(0,1-radius/22)+rand*15:kind==='orange_peel'?100+rand*80:110+Math.min(.7,rand)*65;data[i]=data[i+1]=data[i+2]=Math.max(0,Math.min(255,val));data[i+3]=255}const t=new THREE.DataTexture(data,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(8,4);t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t},[kind]);useEffect(()=>()=>map?.dispose(),[map]);return map;
}
function WallMesh({wall,doc,selected,cutaway,onSelect}:{wall:Wall;doc:SceneDocument;selected:boolean;cutaway:boolean;onSelect:()=>void}){
 const [x,z]=wall.start,[ex,ez]=wall.end,dx=ex-x,dz=ez-z,len=Math.hypot(dx,dz),h=cutaway?Math.min(.65,wall.height):wall.height;
 const left=doc.materials[wall.left_material_id]?.base_color||'#eee4d6',right=doc.materials[wall.right_material_id]?.base_color||left;
 const leftTex=useTexture(doc.materials[wall.left_material_id]?.texture),rightTex=useTexture(doc.materials[wall.right_material_id]?.texture);
 const trim=(key:string,p:[number,number,number],s:[number,number,number],c:string)=><mesh key={key} position={p}><boxGeometry args={s}/><meshStandardMaterial color={c}/></mesh>;
 return <group position={[(x+ex)/2,0,(z+ez)/2]} rotation={[0,-Math.atan2(dz,dx),0]} onClick={e=>{e.stopPropagation();onSelect()}}>
 <mesh position={[0,h/2,0]} castShadow receiveShadow><boxGeometry args={[len,h,wall.thickness]}/>{[left,left,left,left,left,right].map((c,i)=><meshStandardMaterial key={i} attach={'material-'+i} color={c} bumpMap={i===4?leftTex:i===5?rightTex:null} bumpScale={.012} emissive={selected?'#ad7744':'#000000'} emissiveIntensity={selected?.25:0}/>)}</mesh>
 {wall.treatments.map(t=>{const side=t.properties?.side==='right'?-1:1,depth=Math.max(.005,t.depth),height=Math.min(t.height,h),z=side*(wall.thickness/2+depth/2),c=doc.materials[t.material_id]?.base_color||'#e4e0d6',rail=Math.min(.065,height);
 if(t.type==='baseboard')return trim(t.id,[0,height/2,z],[len,height,depth],c);
 if(t.type==='crown_molding')return cutaway?null:trim(t.id,[0,h-height/2,z],[len,height,depth],c);
 if(t.type==='chair_rail')return t.height>h?null:trim(t.id,[0,height-rail/2,z],[len,rail,depth],c);
 const count=Math.min(80,Math.max(1,Math.round(len/Math.max(.1,t.properties?.spacing||.45))));const pitch=len/count;
 return <group key={t.id}>{trim('panel',[0,height/2,z],[len,height,depth*.55],c)}{trim('top',[0,height-rail/2,z+side*depth*.35],[len,rail,depth],c)}{trim('base',[0,rail/2,z+side*depth*.35],[len,rail,depth],c)}{Array.from({length:count+1},(_,i)=>trim('batten'+i,[-len/2+i*pitch,height/2,z+side*depth*.45],[Math.min(.045,pitch*.25),height,depth],c))}{t.type==='wainscoting'&&Array.from({length:count},(_,i)=>trim('inset'+i,[-len/2+(i+.5)*pitch,height*.5,z+side*depth*.32],[pitch*.73,height*.62,depth*.45],c))}</group>})}
 </group>
}
function ObjectMesh({o,color,selected,onSelect}:{o:SceneObject;color:string;selected:boolean;onSelect:()=>void}){
 const [w,h,d]=o.dimensions;
 const block=(p:[number,number,number],s:[number,number,number],c=color,key='main')=><mesh key={key} position={p} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} emissive={selected?'#ad7744':'#000000'} emissiveIntensity={selected?.25:0}/></mesh>;
 const shape=(o.geometry.shape||'rect') as TableShape;
 const cylinder=(key:string,p:[number,number,number],s:[number,number,number],top=.5,bottom=.5,c=color)=><mesh key={key} position={p} scale={s} castShadow receiveShadow><cylinderGeometry args={[top,bottom,1,48]}/><meshStandardMaterial color={c}/></mesh>;
 return <group position={o.position} rotation={o.rotation} onClick={e=>{e.stopPropagation();onSelect()}}>
 {o.category==='Sofa'||o.category==='Chair'?<>{block([0,h*.24,0],[w,h*.48,d])}{block([0,h*.7,-d*.38],[w,h*.6,d*.24],color,'back')}{block([-w*.44,h*.46,0],[w*.12,h*.5,d],color,'left')}{block([w*.44,h*.46,0],[w*.12,h*.5,d],color,'right')}</>:o.category==='Bed'?<>{block([0,h*.2,0],[w,h*.4,d],color)}{block([0,h*.52,0],[w*.97,h*.25,d*.96],'#eee9df','mattress')}{block([0,h*.7,-d*.4],[w*.82,h*.18,d*.2],'#faf6eb','pillow')}{block([0,h*.45,-d*.48],[w,h*.9,d*.06],color,'head')}</>:o.category==='Table'?<>{shape==='ellipse'?cylinder('top',[0,h*.94,0],[w,h*.12,d]):tableSections(w,d,shape).map((s,i)=>block([s.x,h*.94,s.z],[s.w,h*.12,s.d],color,'top'+i))}{tableSections(w,d,shape).flatMap((s,i)=>[-1,1].flatMap(x=>[-1,1].map(z=>block([s.x+x*s.w*(shape==='ellipse'?.28:.38),h*.44,s.z+z*s.d*(shape==='ellipse'?.28:.38)],[Math.min(.07,s.w*.12),h*.88,Math.min(.07,s.d*.12)],color,i+':'+x+':'+z))))}</>:o.category==='Rug'?shape==='ellipse'?cylinder('rug',[0,h/2,0],[w,h,d]):tableSections(w,d,shape).map((s,i)=>block([s.x,h/2,s.z],[s.w,h,s.d],color,'rug'+i)):o.category==='Lamp'?<>{cylinder('base',[0,h*.025,0],[w*.75,h*.05,d*.75])}{cylinder('stem',[0,h*.4,0],[w*.1,h*.75,d*.1])}{cylinder('shade',[0,h*.86,0],[w,h*.28,d],.32,.5,'#f0e6cf')}</>:block([0,h/2,0],[w,h,d])}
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
