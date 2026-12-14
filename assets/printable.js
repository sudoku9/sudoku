(() => {
'use strict'
const get=id=>document.getElementById(id), select=get('print-level'), pages=get('answer-page'), toggle=get('print-toggle')
function show(open){
 pages.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'Hide answers':'Show answers'
}
function render(){
 const option=select.selectedOptions[0], count=Number(option.dataset.clues)
 const code=crypto.getRandomValues(new Uint32Array(1))[0].toString(36).toUpperCase().padStart(6,'0')
 show(false)
 for(const id of ['printable-boards','answer-boards'])get(id).replaceChildren()
 for(let n=1;n<=3;n++){
  const game=ClassicEngine.rated(count,`${code}-${select.value}-${n}`)
  for(const answer of [false,true]){
   const card=document.createElement('section');card.className='print-card'
   const h=document.createElement('h2');h.textContent=`${option.textContent} · ${answer?'Answer':'Puzzle'} ${n}`
   const meta=document.createElement('p');meta.textContent=`${code} · ${count} clues · ${ClassicEngine.techniques[game.rating.rank]}`
   const board=document.createElement('div');board.className='paper-grid'
   for(const digit of answer?game.solution:game.puzzle){const cell=document.createElement('span');cell.textContent=digit||'';board.append(cell)}
   card.append(h,meta,board);get(answer?'answer-boards':'printable-boards').append(card)
  }
 }
}
select.onchange=render;get('print-new').onclick=render;toggle.onclick=()=>show(pages.hidden)
function print(include){
 document.body.classList.toggle('include-key',include)
 try{window.print()}finally{document.body.classList.remove('include-key')}
}
get('print-button').onclick=()=>print(false);get('print-both').onclick=()=>print(true)
render()
})()
