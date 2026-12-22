import type {SceneDocument,Material,SceneObject,Vec2,Vec3} from './types';
export const uid=()=>crypto.randomUUID();
export const material=(name:string,base_color:string):Material=>({name,category:'finish',base_color,roughness:.8,metalness:0,opacity:1,texture_asset_id:null,normal_asset_id:null,texture_repeat:[1,1],texture_rotation:0});
export function empty():SceneDocument{return {schema_version:1,units:'meters',levels:[],rooms:[],walls:[],openings:[],stairs:[],objects:[],materials:{},environment:{ambient_intensity:.7,sunlight_intensity:1.2,sunlight_direction:[5,8,3],background_color:'#f2eee7',environment_asset_id:null},editor:{grid_size:.3048,snap_enabled:true,snap_increment:.0254}}}
export const sizes:Record<string,Vec3>={Sofa:[2.2,.85,.9],Chair:[.7,.85,.75],Bed:[1.524,.65,2.032],Table:[1.4,.75,.8],Rug:[2,.015,2.7],Cabinet:[1,.9,.55],Lamp:[.4,1.5,.4]};
export function object(category:string,level_id:string,material_id:string):SceneObject{return {id:uid(),level_id,room_id:null,catalog_item_id:null,name:category,category,position:[0,0,0],rotation:[0,0,0],dimensions:[...(sizes[category]||[1,1,1])] as Vec3,model_asset_id:null,geometry:{},material_slots:{main:material_id},visible:true,locked:false,metadata:{}}}
export function addRoom(d:SceneDocument,level_id:string,width=5,depth=4,x=0,z=0){
 const paint=uid(),floor=uid(); d.materials[paint]=material('Warm white','#e9dfcf');d.materials[floor]=material('Oak','#bc956e');
 const boundary:Vec2[]=[[x-width/2,z-depth/2],[x+width/2,z-depth/2],[x+width/2,z+depth/2],[x-width/2,z+depth/2]];
 d.rooms.push({id:uid(),level_id,name:'Room '+(d.rooms.length+1),boundary,floor_material_id:floor,ceiling_material_id:null,ceiling_height:null});
 boundary.forEach((start,i)=>d.walls.push({id:uid(),level_id,start,end:boundary[(i+1)%4],height:d.levels.find(l=>l.id===level_id)?.default_wall_height||2.5,thickness:.12,left_material_id:paint,right_material_id:paint,treatments:[]}));
}
export function demo(){const d=empty(),id=uid();d.levels.push({id,name:'Ground floor',elevation:0,default_wall_height:2.5,slab_thickness:.2,footprint:[]});addRoom(d,id,6,4.8);const m=uid();d.materials[m]=material('Olive linen','#777e63');const sofa=object('Sofa',id,m);sofa.position=[0,0,-1.6];d.objects.push(sofa);const rug=uid();d.materials[rug]=material('Ochre','#c5a05b');d.objects.push(object('Rug',id,rug));return d}
