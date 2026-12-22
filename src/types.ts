export type Vec2=[number,number]; export type Vec3=[number,number,number];
export type WallTexture='smooth'|'mop_head'|'orange_peel'|'knockdown';
export interface WallTreatment {id:string;type:'baseboard'|'crown_molding'|'wainscoting'|'board_and_batten'|'chair_rail';height:number;depth:number;material_id:string;properties:{side?:'left'|'right';spacing?:number;[key:string]:unknown}}
export interface Material {texture?:WallTexture;name:string;category:string;base_color:string;roughness:number;metalness:number;opacity:number;texture_asset_id:string|null;normal_asset_id:string|null;texture_repeat:Vec2;texture_rotation:number}
export interface Level {id:string;name:string;elevation:number;default_wall_height:number;slab_thickness:number;footprint:Vec2[]}
export interface Room {id:string;level_id:string;name:string;boundary:Vec2[];floor_material_id:string;ceiling_material_id:string|null;ceiling_height:number|null}
export interface Wall {id:string;level_id:string;start:Vec2;end:Vec2;height:number;thickness:number;left_material_id:string;right_material_id:string;treatments:WallTreatment[]}
export interface Opening {id:string;wall_id:string;type:'door'|'window'|'archway';offset:number;width:number;height:number;sill_height:number;material_id:string|null;properties:Record<string,unknown>}
export interface Stair {id:string;from_level_id:string;to_level_id:string;position:Vec3;rotation:number;width:number;run:number;step_count:number;material_id:string|null}
export interface SceneObject {id:string;level_id:string;room_id:string|null;catalog_item_id:string|null;name:string;category:string;position:Vec3;rotation:Vec3;dimensions:Vec3;model_asset_id:string|null;geometry:Record<string,unknown>;material_slots:Record<string,string>;visible:boolean;locked:boolean;metadata:Record<string,unknown>}
export interface SceneDocument {schema_version:1;units:'meters';levels:Level[];rooms:Room[];walls:Wall[];openings:Opening[];stairs:Stair[];objects:SceneObject[];materials:Record<string,Material>;environment:{ambient_intensity:number;sunlight_intensity:number;sunlight_direction:Vec3;background_color:string;environment_asset_id:string|null};editor:{grid_size:number;snap_enabled:boolean;snap_increment:number}}
export interface Project {id:string;name:string;description:string;active_scene_id:string|null;scene_count:number}
export interface Scene {id:string;project_id:string;name:string;revision:number;document:SceneDocument}
export interface User {id:number;email:string;display_name?:string}
