// The large Commons thumbnail may not exist for a smaller original.
// Remember a successful fallback through briefing, gameplay and magnification.
const alternatives=new Map<string,string>()
export function photoURL(url:string){return alternatives.get(url)||url}
export function retryPhoto(img:HTMLImageElement,url:string){
 if(!url?.startsWith('https://upload.wikimedia.org/')||!url.includes('960px-')||img.src.includes('/500px-'))return false
 const medium=url.replace('/960px-','/500px-')
 img.addEventListener('load',()=>alternatives.set(url,medium),{once:true})
 img.src=medium
 return true
}
