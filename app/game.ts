export type Outcome='W'|'D'|'L'
export type Player={id:string,name:string,face:number,score:number,key?:string,form:Outcome[]}
export const initial={players:['Mum','Dad','Sophie','Jack','Grandma','Max'].map((name,i):Player=>({name,id:String(i),face:i,score:0,form:[]})),round:1,mode:0,open:false,winner:'',epoch:0,teams:[[],[]] as string[][],spin:0,pick:'',finale:false,cheers:[] as {id:string,face:number,name:string,icon:number,at:number}[],history:[] as {id:string,round:number,results:Record<string,Outcome>}[]}
export type PlayKind='buzz'|'text'|'choice'
export type Session={
 kind:PlayKind, question:string, options:string[], ids:string[], duration:number,
 ends:number, answers:Record<string,string>, submitted:string[], stopped?:boolean
}
export type Game=typeof initial & {names?:string[],session?:Session}
export function standings(g:Game){
 for(const p of g.players){
 p.form=g.history.map(m=>m.results[p.id]).filter(Boolean)
 p.score=p.form.reduce((s,r)=>s+(r==='W'?3:r==='D'?1:0),0)
 }
}
