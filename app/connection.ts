// Some QR readers deny storage or only allow access for the life of the tab.
// Keep one identity for the room, HTTP controls and WebSocket packets.
let current=''
export function playerKey(){
 if(current)return current
 for(const name of ['localStorage','sessionStorage'] as const){
 try{
 const stored=window[name].getItem('aminPlayer')
 if(stored&&/^[-a-f0-9]{36}$/.test(stored))return current=stored
 }catch{}
 }
 const bytes=window.crypto.getRandomValues(new Uint8Array(16))
 bytes[6]=(bytes[6]&15)|64
 bytes[8]=(bytes[8]&63)|128
 current=Array.from(bytes,(n,i)=>([4,6,8,10].includes(i)?'-':'')+n.toString(16).padStart(2,'0')).join('')
 for(const name of ['localStorage','sessionStorage'] as const){
 try{window[name].setItem('aminPlayer',current);break}catch{}
 }
 return current
}

// Bound the body read as well as the connection, including on older Safari.
export async function timedRequest<T>(url:string,options:RequestInit,ms:number,read:(r:Response)=>Promise<T>){
 const controller=typeof AbortController==='function'?new AbortController():undefined
 let timer:number|undefined
 try{
 const timeout=new Promise<never>((_,reject)=>{
 timer=window.setTimeout(()=>{controller?.abort();reject(Error('Request timed out'))},ms)
 })
 return await Promise.race([fetch(url,{...options,signal:controller?.signal}).then(read),timeout])
 }finally{window.clearTimeout(timer)}
}
