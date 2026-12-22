import type {Vec3} from './types';
export const bedSizes={'Twin':[38,75],'Twin XL':[38,80],'Full':[54,75],'Queen':[60,80],'King':[76,80],'California King':[72,84]} as const;
export type BedSize=keyof typeof bedSizes;
export function inchesToMeters(n:number){return n*.0254}
export function bedDimensions(size:BedSize,height=.65):Vec3{const [w,d]=bedSizes[size];return [inchesToMeters(w),height,inchesToMeters(d)]}
export type TableShape='rect'|'ellipse'|'l_shape';
export function tableSections(w:number,d:number,shape:TableShape){return shape==='l_shape'?[{x:0,z:-d*.275,w,d:d*.45},{x:-w*.275,z:d*.225,w:w*.45,d:d*.55}]:[{x:0,z:0,w,d}]}
export function validDimensions(v:unknown):v is Vec3{return Array.isArray(v)&&v.length===3&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>0&&n<=100)}
export function productUrl(value:string){const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)throw Error('Use a public HTTPS product URL');u.hash='';return u.href}
