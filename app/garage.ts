import {positions,corners} from './garage-mesh.js'
import texture from './garage-atlas.js'
import previews from './garage-cards.js'

export const kartNames=['Copper Comet','Solar Flash','Lime Bolt','Pink Prism','Viper','Midnight Star']
export const kartColors=['#ff863b','#ffdb32','#a0ff22','#ff78ca','#42cc80','#648aff']
export const kartCards=previews
export function paintSlot(index:number){return index%kartNames.length}

// One shared car and seated driver. Paint.x below zero encodes a texture
// coordinate, so the circuit and vehicle can share a WebGL program.
export function garageModel(indexed=false){
 const bytes=(value:string)=>Uint8Array.from(atob(value),c=>c.charCodeAt(0))
 const table=new DataView(bytes(positions).buffer)
 const indices=new DataView(bytes(corners).buffer)
 const solids=[[0,0,0],[0,0,0],[.87,.91,1],[.06,.67,1],[.105,.12,.19]]
 const data:number[]=[]
 const order=new Uint16Array(indices.byteLength/2)
 for(let i=0;i<order.length;i++)order[i]=indices.getUint16(i*2,true)
 for(let i=0;i<(indexed?table.byteLength/12:order.length);i++){
 const p=(indexed?i:order[i])*12
 const m=table.getUint8(p+11),light=table.getUint8(p+10)/160
 data.push(table.getInt16(p,true)/5000,table.getInt16(p+2,true)/5000,table.getInt16(p+4,true)/5000)
 if(m<=1)data.push(-1-2*m-table.getUint16(p+6,true)/65535,table.getUint16(p+8,true)/65535,light)
 else for(const c of solids[m])data.push(c*light)
 }
 return {data,indices:indexed?order:undefined}
}

export function loadPaint(gl:WebGLRenderingContext){
 const atlas=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,atlas)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([135,146,185,255]))
 const image=new Image()
 image.onload=()=>{
 gl.bindTexture(gl.TEXTURE_2D,atlas)
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
 gl.generateMipmap(gl.TEXTURE_2D)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }
 image.src=texture
 return ()=>{image.onload=null;gl.deleteTexture(atlas)}
}
