const BASE="http://localhost:5000/api";
export async function api(path:string,init:RequestInit={}){const h=new Headers(init.headers);const t=localStorage.getItem("trajectory_token");if(!(init.body instanceof FormData))h.set("Content-Type","application/json");if(t)h.set("Authorization",`Bearer ${t}`);const r=await fetch(BASE+path,{...init,headers:h});const txt=await r.text();const data=txt?JSON.parse(txt):null;if(!r.ok)throw new Error(data?.message||"Request failed");return data;}
export function user(){const x=localStorage.getItem("trajectory_user");return x?JSON.parse(x):null}
export function logout(){localStorage.removeItem("trajectory_token");localStorage.removeItem("trajectory_user")}
