(() => {
'use strict'
const host=document.querySelector('#sumoku-app')
if(!host)return
const get=id=>host.querySelector('#sumoku-'+id)
const palette=['coral','blue','gold','mint','lavender'],letters=['C','B','G','M','L']
const indices=Array.from({length:25},(_,i)=>i),five=[0,1,2,3,4]
const lines=[...five.map(r=>five.map(c=>5*r+c)),...five.map(c=>five.map(r=>5*r+c))]
let board,answer,editable,selected,locked,score=0
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
host.innerHTML=`<div class="sumoku-stats"><strong id="sumoku-progress"></strong><span>Solved <b id="sumoku-score">0</b></span></div>
<div id="sumoku-grid" class="sumoku-grid" role="group" aria-label="5 by 5 puzzle"></div>
<div class="sumoku-controls"><label>Number<select id="sumoku-number">${Array.from({length:9},(_,i)=>`<option>${i+1}</option>`).join('')}</select></label>
<label>Colour<select id="sumoku-colour">${palette.map((x,i)=>`<option value="${x}">${letters[i]} · ${x}</option>`).join('')}</select></label>
<button id="sumoku-apply" class="tool-primary">Update tile</button><button id="sumoku-hint">Hint</button><button id="sumoku-new">New puzzle</button></div>
<p id="sumoku-message" role="status"></p><ul id="sumoku-lines" class="sumoku-lines"></ul>`
function create(){
  // One digit from each residue class mod 5. Independent Latin squares pair every colour with every digit.
  const digits=shuffle([5,...[1,2,3,4].map(n=>Math.random()<.5?n:n+5)])
  const colours=shuffle(palette),rows=shuffle(five),cols=shuffle(five)
  answer=rows.flatMap(r=>cols.map(c=>({n:digits[(r+c)%5],colour:colours[(r+2*c)%5]})))
  board=answer.slice();editable=shuffle(indices).slice(0,7);locked=false
  for(const i of editable){
    const {n,colour}=answer[i]
    board[i]={n:1+(n+Math.floor(Math.random()*8))%9,colour:shuffle(palette.filter(x=>x!==colour))[0]}
  }
  selected=Math.min(...editable)
  render('Choose an outlined tile. Each line needs five different numbers, five colours and a sum divisible by 5.')
}
function line(ids){
  const ns=ids.map(i=>board[i].n),total=ns.reduce((a,b)=>a+b,0)
  const problems=[]
  if(new Set(ns).size!==5)problems.push('number repeats')
  if(new Set(ids.map(i=>board[i].colour)).size!==5)problems.push('colour repeats')
  if(total%5)problems.push('check sum')
  return {total,problems}
}
function select(i){
  selected=i;get('number').value=String(board[i].n);get('colour').value=board[i].colour
  Array.from(get('grid').children).forEach((el,j)=>{el.classList.toggle('selected',i===j);el.setAttribute('aria-pressed',String(i===j))})
}
function render(message){
  const results=lines.map(line),progress=results.filter(x=>!x.problems.length).length
  if(progress===10&&!locked){locked=true;score++;message='Puzzle solved! All ten lines are correct.'}
  get('score').textContent=score;get('progress').textContent=`${progress} / 10 lines correct`
  get('message').textContent=message
  for(const key of ['apply','hint','number','colour'])get(key).disabled=locked
  get('grid').replaceChildren(...board.map(({n,colour},i)=>{
    const el=document.createElement('button'),fixed=!editable.includes(i)
    el.className=`sumoku-cell colour-${colour} ${fixed?'given':'editable'}`
    el.textContent=n;el.dataset.letter=letters[palette.indexOf(colour)]
    el.setAttribute('aria-label',`Row ${1+Math.floor(i/5)}, column ${1+i%5}, ${n}, ${colour}, ${fixed?'fixed':'editable'}`)
    el.disabled=locked||fixed;el.onclick=()=>select(i);return el
  }))
  select(selected)
  get('lines').replaceChildren(...results.map(({total,problems},i)=>{
    const li=document.createElement('li');li.textContent=`${i<5?'Row':'Column'} ${1+i%5} · ${total} · ${problems.join(', ')||'valid'}`
    if(!problems.length)li.className='line-ok';return li
  }))
}
get('apply').onclick=()=>{if(locked)return;board[selected]={n:+get('number').value,colour:get('colour').value};render('Tile updated. Check the row and column totals below.')}
get('hint').onclick=()=>{
  if(locked)return
  const differs=i=>answer[i].n!==board[i].n||answer[i].colour!==board[i].colour
  const i=differs(selected)?selected:editable.find(differs)
  if(i===undefined)return
  board[i]=answer[i];selected=i;render(`Hint filled row ${1+Math.floor(i/5)}, column ${1+i%5} from one solution.`)
}
get('new').onclick=create
create()
})()
