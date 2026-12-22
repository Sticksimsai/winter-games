// Sheet coordinates in source pixels. Rows vary slightly in height.
const rows:Record<string,number[]>={
 a:[0,214,429,644,866,1046,1254],
 b:[0,209,419,632,843,1030,1254],
 c:[0,226,448,657,866,1075,1254],
 d:[0,209,423,644,836,1046,1254],
 e:[0,226,438,657,854,1053,1254]
}
export function Clue({src}:{src:string}){
 const [sheet,n]=src.split('#')
 if(!n)return <img src={src} alt=""/>
 const edges=rows[sheet.charAt(6)],i=Number(n),r=Math.floor(i/6)
 return <svg aria-hidden="true" overflow="hidden" width="100%" height="100%" preserveAspectRatio="none" viewBox={[209*(i%6)+2,edges[r]+2,205,edges[r+1]-edges[r]-4].join(' ')}>
 <image href={sheet} width="1254" height="1254"/></svg>
}
