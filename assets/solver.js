(() => {
'use strict'
const board=document.querySelector('#solver-grid'), status=document.querySelector('#solver-status'), count=document.querySelector('#solver-count'), string=document.querySelector('#solver-result-string')
if(!board)return
const digits='123456789',cells=[],given=Array(81).fill(false),{solve,nextStep}=ClassicEngine
const apply=document.querySelector('#solver-apply')
const removed=new Uint16Array(81),logic=document.querySelector('#solver-logic'),{list,options,pos,techniques,rate,applyStep}=ClassicEngine
const exampleSelect=document.querySelector('#solver-example')
const notes=document.createElement('div');notes.className='logic-notes';notes.setAttribute('aria-hidden','true')
let pending
function cancelStep(){pending=null;apply.hidden=true;notes.remove();cells.forEach(x=>x.classList.remove('step-target','step-pattern','step-cut'))}
function clearLogic(){cancelStep();removed.fill(0);logic.textContent=''}
function showRating(a,check){
 if(check.solutions!==1||check.limited||!a.includes(0))return
 const r=rate(a)
 logic.textContent=r.complete?`Logic rating ${r.rank+1}/6 · ${techniques[r.rank]} · ${r.counts.reduce((a,b)=>a+b,0)} steps`:'The six techniques cover part of this puzzle. No full rating available.'
}
function showNotes(a,cuts=[]){
 const masks=options(a,removed)
 notes.innerHTML=masks.map((mask,i)=>{
  const drop=cuts.find(c=>c.i===i)?.mask||0
  return '<span>'+ (mask?[...digits].map((d,k)=>`<b class="${drop&(1<<k)?'drop':''}">${mask&(1<<k)?d:''}</b>`).join(''):'')+'</span>'
 }).join('');board.append(notes)
}
for(let r=0;r<9;r++)for(let c=0;c<9;c++){
 const input=document.createElement('input');input.className='solver-cell';input.type='text';input.inputMode='numeric';input.autocomplete='off';input.maxLength=1;input.setAttribute('aria-label',`Row ${r+1}, column ${c+1}`);input.dataset.index=r*9+c
 input.addEventListener('input',()=>{
  const i=+input.dataset.index
  clearLogic();update('')
  input.value=[...input.value].filter(x=>digits.includes(x)).pop()||''
  delete input.dataset.solved;input.classList.remove('solved')
  if(given[i])resetSolution()
  else hideAnswer()
 })
 input.addEventListener('keydown',e=>{const jump={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9};if(e.key in jump){e.preventDefault();const i=+input.dataset.index+jump[e.key];if(i>=0&&i<81)cells[i].focus()}})
 cells.push(input);board.append(input)
}
const values=()=>cells.map(input=>+input.value||0)
function valid(values){
 for(let i=0;i<81;i++){const x=values[i];if(!x)continue;const r=i/9|0,c=i%9,br=r/3|0,bc=c/3|0
  for(let j=i+1;j<81;j++)if(values[j]===x){const rr=j/9|0,cc=j%9;if(rr===r||cc===c||(rr/3|0)===br&&(cc/3|0)===bc)return [i,j]}
 }
 return null
}
document.querySelector('#solver-step').onclick=()=>{
 resetSolution()
 const input=values(),check=solve(input)
 if(check.conflict){check.conflict.forEach(i=>cells[i].classList.add('bad'));return update('Correct the repeated digits before requesting a step.','error')}
 if(check.limited)return update('Search limit reached. Check for missing clues.','error')
 if(!check.solutions)return update('No solution fits the current entries. Check your digits.','error')
 if(!input.includes(0))return update('The completed grid is valid.','success')
 if(!logic.textContent)showRating(input,check)
 pending=nextStep(input,removed)
 if(!pending)return update(check.solutions>1?'Multiple solutions fit. Add more clues to find a forced move.':'No further move found with these six techniques. Try Solve puzzle.')
 pending.before=input.join('');apply.hidden=false
 if(pending.cuts){
  for(const i of pending.pattern)cells[i].classList.add('step-pattern')
  for(const {i} of pending.cuts)cells[i].classList.add('step-cut')
 }else cells[pending.i].classList.add('step-target')
 showNotes(input,pending.cuts)
 update(pending.text,'success')
}
apply.onclick=()=>{
 const a=values()
 if(!pending||pending.before!==a.join('')){clearLogic();return update('The grid changed. Request a new step.')}
 const step=pending
 applyStep(a,removed,step);cancelStep()
 if(step.cuts){
  const total=step.cuts.reduce((sum,c)=>sum+list(c.mask).length,0)
  showNotes(a)
  return update(`Removed ${total} candidate${total===1?'':'s'}. Select Explain next move to continue.`,'success')
 }
 cells[step.i].value=String(step.value)
 update(a.includes(0)?`Placed ${step.value} at ${pos(step.i)}. Select Explain next move to continue.`:'Puzzle complete. Every row, column and box is valid.','success')
}
function update(message,kind=''){status.textContent=message;status.className='solver-message '+kind}
function hideAnswer(){
  cancelStep()
  cells.forEach(x=>{if(x.dataset.solved){x.value='';delete x.dataset.solved}x.classList.remove('solved','bad')})
}
function resetSolution(){
  hideAnswer();given.fill(false);cells.forEach(x=>x.classList.remove('given'));string.textContent='';count.textContent=''
}
document.querySelector('#solver-clear').onclick=()=>{
 clearLogic();resetSolution();cells.forEach(x=>{x.value=''})
 update('Enter the starting clues, then select Solve puzzle.');cells[0].focus()
}
function loadExample(){
 const rank=+exampleSelect.value
 const example=rank===0?'530070000600195000098000060800060003400803001700020006060000280000419005000080079':
  rank===1?'071406009000000000000019000704300100350190004190705002000004871000650003013000020':LogicBank.examples[rank]
 clearLogic();resetSolution()
 cells.forEach((x,i)=>{x.value=example[i]==='0'?'':example[i]})
 update(`${techniques[rank]} example loaded. Select Explain next move to see the reasoning.`)
}
document.querySelector('#solver-demo').onclick=loadExample
document.querySelector('#solver-form').onsubmit=e=>{e.preventDefault();clearLogic();resetSolution();const input=values();input.forEach((v,i)=>{if(v)given[i]=true});const result=solve(input)
 if(result.conflict){cells[result.conflict[0]].classList.add('bad');cells[result.conflict[1]].classList.add('bad');update('These clues repeat a digit in the same row, column or 3×3 box. Please correct the highlighted cells.','error');count.textContent='';return}
 if(result.limited){update('This puzzle needs more clues than the solver can check in one step. Add some of the original clues and try again.','error');count.textContent='';return}
 if(!result.solutions){update('No solution fits these starting clues. Check the entered digits.','error');count.textContent='';return}
 showRating(input,result)
 count.textContent=result.solutions===1?'Unique solution':'Multiple solutions'
 update(result.solutions===1?'Solved: this puzzle has one solution.':'Found more than one solution. Showing the first; some clues are missing.','success')
 string.textContent=result.answer.join('')
 cells.forEach((x,i)=>{if(!input[i]){x.value=result.answer[i];x.dataset.solved=result.answer[i];x.classList.add('solved')}})
 given.forEach((value,i)=>{if(value)cells[i].classList.add('given')})
}
document.querySelector('#solver-hide').onclick=()=>{if(!string.textContent)return update('Solve a puzzle first.');hideAnswer();update('Solution hidden. Enter the clues and solve again when needed.')}
document.querySelector('#solver-result').onclick=()=>{
 cancelStep()
 const text=string.textContent
 if(!text){update('Solve the puzzle first. Hide the solution to check your own entries.','error');return}
 const raw=values(),solution=[...text].map(Number)
 const conflict=valid(raw)
 if(conflict){cells[conflict[0]].classList.add('bad');cells[conflict[1]].classList.add('bad');update('These entries conflict in the same row, column or box.','error');return}
 const wrong=raw.map((value,i)=>!given[i]&&!cells[i].dataset.solved&&value&&value!==solution[i]?i:-1).filter(i=>i>=0)
 if(wrong.length&&count.textContent==='Multiple solutions'){const check=solve(raw);update(check.limited?'Search limit reached.':check.solutions?'These entries fit an alternative solution.':'No solution fits these entries.',check.solutions?'success':'error');return}
 if(wrong.length){wrong.forEach(i=>cells[i].classList.add('bad'));update(`Found ${wrong.length} incorrect ${wrong.length===1?'entry':'entries'} against this solution.`,'error')}
 else update('All entered digits match this solution.','success')
}
const requested=new URLSearchParams(location.search).get('example')
const index=techniques.findIndex(name=>name.toLowerCase().replaceAll(' ','-')===requested)
if(index>=0){exampleSelect.value=String(index);loadExample();document.querySelector('#solver-step').click()}
else update('Enter the starting clues, then select Solve puzzle.')
})()
