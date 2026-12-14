(() => {
'use strict'
const host=document.getElementById('lesson')
if(!host)return
const exercises=JSON.parse(document.getElementById('exercises').textContent),digits=[1,2,3,4,5,6,7,8,9]
const pos=i=>`R${Math.floor(i/9)+1}C${i%9+1}`
host.innerHTML=`<div class="study-grid" role="group" aria-label="Sudoku practice board"></div><div class="study-panel"><div class="study-header"><b id="study-index"></b><button id="reset-step">Reset</button></div><h2 id="question"></h2><div id="choices"></div><div class="study-help"><button id="study-hint">Hint</button><button id="reveal">Explain answer</button></div><output id="feedback" aria-live="polite"></output><button id="another"></button></div>`
const get=id=>host.querySelector('#'+id),grid=host.querySelector('.study-grid'),buttons=get('choices'),status=get('feedback')
let index=0,current,showHint,finished,placement
function paint(){
 const {board,notes,area,pattern,target,focus,answer}=current
 grid.innerHTML=Array.from(board,(v,i)=>{
  const goal=target===i,highlight=showHint&&pattern.includes(i),value=finished&&placement&&goal?answer:+v
  const cls=['study-cell',area.includes(i)&&'area',highlight&&'pattern',goal&&'goal',goal&&finished&&'complete'].filter(Boolean).join(' ')
  const content=value||(goal&&!finished&&current.type==='naked-single'?'?':`<span class="pencil">${digits.map(n=>`<span class="${finished&&goal&&n===answer?'removed':showHint&&highlight&&focus.includes(n)?'focus':''}">${notes[i].includes(n)?n:''}</span>`).join('')}</span>`)
  const label=value||(goal&&!finished&&current.type==='naked-single'?'unknown':'candidates '+Array.from(notes[i],d=>finished&&goal&&+d===answer?d+' removed':d).join(', '))
  return `<span role="img" class="${cls}" aria-label="${pos(i)}${goal?' target':''}, ${label}">${content}</span>`
 }).join('')
}
function finish(correct){
 if(finished)return
 finished=showHint=true;paint()
 for(const b of buttons.children){b.disabled=true;if(+b.textContent===current.answer)b.classList.add('correct')}
 get('study-hint').disabled=get('reveal').disabled=true
 status.textContent=(correct?'Correct. ':'')+current.proof
}
function choose(n){
 if(finished)return
 if(n===current.answer)return finish(true)
 status.textContent=placement?`${n} cannot be placed here. Try again or use Hint.`:current.notes[current.target].includes(String(n))?`Check which note this pattern rules out. Try Hint.`:`${n} is already absent. Choose a small digit in the gold square.`
}
function start(){
 current=exercises[index];finished=showHint=false;placement=current.type.endsWith('single')
 get('study-index').textContent=`Exercise ${index+1} of ${exercises.length}`
 get('question').textContent=placement?`Which digit goes in ${pos(current.target)}?`:`Which note can you remove from ${pos(current.target)}?`
 buttons.replaceChildren()
 for(const n of digits){const b=document.createElement('button');b.textContent=n;b.onclick=()=>choose(n);buttons.append(b)}
 get('study-hint').disabled=get('reveal').disabled=false
 status.textContent='Find the gold square. The shaded cells show where to look.'
 get('another').textContent=index===exercises.length-1?'Back to exercise 1':'Next exercise →';paint()
}
get('study-hint').onclick=()=>{showHint=true;paint();status.textContent=current.hint}
get('reveal').onclick=()=>finish(false)
get('another').onclick=()=>{index=(index+1)%exercises.length;start()}
get('reset-step').onclick=start
window.addEventListener('keydown',e=>{if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.repeat&&/^[1-9]$/.test(e.key))choose(Number(e.key))})
start()
})()
