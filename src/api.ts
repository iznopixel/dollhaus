import type {Project,Scene,SceneDocument,User} from './types';
const auth=import.meta.env.VITE_XANO_AUTH_URL?.replace(/\/$/,'');
const api=import.meta.env.VITE_XANO_API_URL?.replace(/\/$/,'');
export const configured=Boolean(auth&&api);
let token:string|null=null;
export function setToken(value:string|null){token=value}
export class ApiError extends Error{constructor(public status:number,message:string){super(message)}}
async function request<T>(base:string|undefined,path:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<T>{
 if(!base)throw new Error('Xano is not configured');
 const res=await fetch(base+path,{method,signal,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 const data=await res.json().catch(()=>null);
 if(!res.ok)throw new ApiError(res.status,data?.error?.message||data?.message||'Request failed');
 return data as T;
}
export interface ProductDraft {name:string;dimensions:[number,number,number]|null;category?:string;color?:string;source_url:string;warnings?:string[]}
export const backend={
 inspectProduct:(url:string)=>request<ProductDraft>(api,'/catalog/inspect-url','POST',{url}),
 login:(email:string,password:string)=>request<{authToken:string;user?:User}>(auth,'/auth/login','POST',{email,password}),
 signup:(email:string,password:string,display_name:string)=>request<{authToken:string;user?:User}>(auth,'/auth/signup','POST',{email,password,display_name}),
 me:()=>request<User>(auth,'/auth/me'),
 projects:()=>request<{items:Project[]}>(api,'/projects?per_page=100'),
 createProject:(name:string)=>request<Project>(api,'/projects','POST',{name,description:'',display_units:'imperial'}),
 scenes:(id:string)=>request<{items:Scene[]}>(api,'/projects/'+id+'/scenes'),
 scene:(id:string)=>request<Scene>(api,'/scenes/'+id),
 save:(id:string,revision:number,document:SceneDocument,signal?:AbortSignal)=>request<{revision:number}>(api,'/scenes/'+id+'/document','PUT',{expected_revision:revision,document},signal),
};
