const ink='#172341'
export function Face({n}:{n:number}){
 const tile=n-48000
 if(tile>=13&&tile<=15)return <svg className="face portrait" aria-hidden="true" viewBox="0 0 320 320" overflow="hidden">
 <image href="https://merry-games-club-84.sticksimsai.chatgpt.site/league-faces-14-16.webp" x={-320*(tile-13)} width="960" height="320"/>
 </svg>
 if(tile===12)return <svg className="face portrait" aria-hidden="true" viewBox="0 0 160 160">
 <image href="https://merry-games-club-84.sticksimsai.chatgpt.site/league-face-12.webp" width="160" height="160"/>
 </svg>
 if(tile>=0&&tile<12){
 const x=(tile%4)*160,y=Math.floor(tile/4)*160
 return <svg className="face portrait" aria-hidden="true" viewBox="0 0 160 160">
 <image href="https://merry-games-club-84.sticksimsai.chatgpt.site/league-faces.webp?v=3" x={-x} y={-y} width="640" height="480"/>
 </svg>
 }
 const i=n%8,skin=['#ffc391','#e89862','#f8b37c','#975030','#ffd5af','#ffbc86','#bd6b44'][(i+Math.floor(n/8))%7],hair=['#884026','#512822','#f99d23','#35212a','#e1e6f3','#b54722','#34283b','#563122'][(i+Math.floor(n/56))%8],hat=['#fa4350','#18baa2','#aa79ff','#ffb927','#ec628c'][Math.floor(n/3)%5]
 const specs=i===1||i===4||n%11===10
 return <svg className="face" viewBox="0 0 84 84" stroke="#2d2031" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
 <g fill={hair}>{[0,2,6].includes(i)&&<path d="M8 60Q7 12 41 12T77 59Q85 76 59 73H24Q-1 74 8 60Z"/>}{i===4&&<circle cx="42" cy="15" r="13"/>}
 <path d="M11 44C-2 1 81-6 73 46Z"/></g>
 <path fill={skin} d="M14 45C3 38 3 59 16 58C19 83 65 83 68 58C81 58 81 38 70 45L68 32Q43 9 16 32Z"/>
 <g fill={hair}>{i===3||i===7?Array.from({length:6},(_,j)=><circle key={j} cx={14+11*j} cy={29-13*Math.sin(j*.63)} r="10"/>):i===5?<path d="M11 43Q4 23 20 15L16 7L34 11L45 4L49 10Q76 7 72 43L58 27L54 35L37 26L26 32L27 25Z"/>:<path d="M12 45C-1 4 45 3 53 13Q77 13 72 45Q60 39 54 23Q42 35 22 33L21 39Z"/>}
 {i===1&&<path d="M15 56Q22 64 29 61Q42 55 55 61Q63 64 69 56Q65 78 42 78Q19 78 15 56Z"/>}</g>
 <g fill="#fe796b" stroke="none" opacity=".72"><ellipse cx="23" cy="56" rx="6" ry="3"/><ellipse cx="61" cy="56" rx="6" ry="3"/></g>
 <g className="eyes" fill={ink} stroke="none"><ellipse cx="30" cy="48" rx="3.3" ry="4.6"/><ellipse cx="54" cy="48" rx="3.3" ry="4.6"/></g>
 {specs&&<g fill="none"><circle cx="29" cy="48" r="10"/><circle cx="55" cy="48" r="10"/><path d="M39 48q3-4 6 0"/></g>}
 {i%2?<path d="M36 62q6 6 12 0" stroke={i===1?'white':undefined} fill="none"/>:<path d="M35 59h14q-7 15-14 0Z" fill="#eb4b60" strokeWidth="2.5"/>}
 {(i===0||i===6)&&<><path fill={hat} d="M11 29Q22-11 55 7Q67 10 76 29L60 23L64 31Z"/><rect x="10" y="24" width="59" height="12" rx="6" fill="white"/><circle cx="75" cy="28" r="7" fill="white"/></>}
 {i===2&&<><path fill={hat} d="M14 30Q17 6 42 7Q67 6 70 30Z"/><circle cx="42" cy="8" r="7" fill="white"/><rect x="11" y="24" width="62" height="12" rx="5" fill={hat}/></>}
 </svg>
}
export function Snow(){return <svg className="snow" viewBox="0 0 380 220" fill="white">
 {Array.from({length:43},(_,i)=><circle key={i} cx={(i*107)%378} cy={12+i*i%149} r={i%3+1}/>)}
 <path d="M0 91Q60 85 186 152Q300 83 380 103V220H0" fill="#c3e6ff"/>
 {[[21,157,1.1],[70,163,.69],[104,152,.43],[345,159,1.3],[300,162,.74],[270,149,.4]].map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+s+')'} stroke={ink} strokeWidth="3" strokeLinejoin="round"><path fill="#148c80" d="M-5 0v-14h-33l21-30h-12l19-25h-10L0-105l21 36H11l18 25H17l21 30H5V0Z"/><path d="M-21-68L0-109L21-68L9-72L3-66L-8-73Z M-29-44L-17-61L-6-55L7-62L17-59L29-44L14-47L5-41L-9-48Z"/></g>)}
 <path d="M0 147Q76 130 184 168Q310 127 380 152V220H0" stroke={ink} strokeWidth="3"/>
 <ellipse cx="187" cy="197" rx="89" ry="10" fill="#b6ddff"/>
 <g stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
 <path d="M151 153l-59-39m12 8-2-19m4 21-21 2M224 152l51-54m-13 14 19-3m-17 1-1-17" strokeWidth="6"/>
 <path d="M131 168a59 56 0 1 1 118 0C249 209 131 209 131 168Z"/>
 <circle cx="190" cy="88" r="49"/>
 <path fill="#fa414e" d="M146 112q45 24 87 1q15 7 5 20l-20 7 12 37-21 5-10-40q-78-1-53-30Z"/>
 <path stroke="#ffca54" strokeWidth="8" d="M160 123l-3 10m28-5-2 10m44-17 2 11m-20 22 10-3"/>
 <g transform="rotate(-12 184 63)"><path fill="#ff4052" d="M142 62Q145 15 188 15T249 51L218 41L227 63Z"/><rect fill="white" x="137" y="49" width="95" height="19" rx="9"/><circle cx="248" cy="51" r="13"/></g>
 <path d="M177 105q13 14 26 0" fill="none"/>
 <path d="M185 91l23 5-23 4Z" fill="#ff9833" strokeWidth="3"/>
 </g><g fill={ink}><ellipse cx="171" cy="86" rx="4" ry="6"/><ellipse cx="207" cy="86" rx="4" ry="6"/><circle cx="186" cy="156" r="5"/><circle cx="186" cy="176" r="5"/></g>
 <g fill="#ff9b9d"><ellipse cx="161" cy="98" rx="9" ry="5"/><ellipse cx="217" cy="98" rx="9" ry="5"/></g>
 </svg>}
