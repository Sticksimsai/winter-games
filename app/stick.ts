// One owner per stick. A new press can always recover a dropped touch-end.
export function bindStick(node:HTMLElement,change:(x:number,y:number,urgent:boolean)=>void){
 const knob=node.querySelector('i')!
 let owner:number|null=null
 let rect=node.getBoundingClientRect()
 function reset(){
 if(owner===null)return
 owner=null
 knob.style.transform='none'
 change(0,0,true)
 }
 function update(e:PointerEvent,first=false){
 if(e.pointerId!==owner)return
 if(!first&&e.pointerType==='mouse'&&!e.buttons){reset();return}
 const dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2
 const len=Math.hypot(dx,dy),scale=Math.max(1,len,rect.width*.285)
 const x=len<rect.width*.025?0:dx/scale,y=len<rect.width*.025?0:dy/scale
 knob.style.transform='translate3d('+x*66+'%,'+y*66+'%,0)'
 change(x,y,first||(!x&&!y))
 }
 function press(e:PointerEvent){
 if(e.pointerType==='mouse'&&e.button!==0)return
 e.preventDefault()
 rect=node.getBoundingClientRect()
 owner=e.pointerId
 // Safari can reject capture during gestures. Window listeners still track the drag.
 try{node.setPointerCapture(owner)}catch{}
 update(e,true)
 }
 function drag(e:PointerEvent){update(e)}
 function end(e:PointerEvent){if(e.pointerId===owner)reset()}
 function hidden(){if(document.hidden)reset()}
 node.addEventListener('pointerdown',press)
 node.addEventListener('lostpointercapture',end)
 window.addEventListener('pointermove',drag,true)
 window.addEventListener('pointerup',end,true)
 window.addEventListener('pointercancel',end,true)
 window.addEventListener('pagehide',reset)
 window.addEventListener('blur',reset)
 window.addEventListener('orientationchange',reset)
 document.addEventListener('visibilitychange',hidden)
 return ()=>{
 reset()
 node.removeEventListener('pointerdown',press)
 node.removeEventListener('lostpointercapture',end)
 window.removeEventListener('pointermove',drag,true)
 window.removeEventListener('pointerup',end,true)
 window.removeEventListener('pointercancel',end,true)
 window.removeEventListener('pagehide',reset)
 window.removeEventListener('blur',reset)
 window.removeEventListener('orientationchange',reset)
 document.removeEventListener('visibilitychange',hidden)
 }
}
