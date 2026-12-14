(() => {
'use strict'
const board=document.querySelector('#solver-grid'), status=document.querySelector('#solver-status'), count=document.querySelector('#solver-count'), string=document.querySelector('#solver-result-string')
if(!board)return
const digits='123456789',cells=[],given=Array(81).fill(false),{solve,nextStep}=ClassicEngine
const apply=document.querySelector('#solver-apply')
let pending
function cancelStep(){pending=null;apply.hidden=true;cells.forEach(x=>x.classList.remove('step-target'))}
for(let r=0;r<9;r++)for(let c=0;c<9;c++){
 const input=document.createElement('input');input.className='solver-cell';input.type='text';input.inputMode='numeric';input.autocomplete='off';input.maxLength=1;input.setAttribute('aria-label',`Row ${r+1}, column ${c+1}`);input.dataset.index=r*9+c
 input.addEventListener('input',()=>{cancelStep();input.value=[...input.value].filter(x=>digits.includes(x)).pop()||'';cells.forEach(x=>x.classList.remove('bad'));status.textContent='';if(given[+input.dataset.index])resetSolution();delete input.dataset.solved;input.classList.remove('solved','given');given[+input.dataset.index]=false})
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
 pending=nextStep(input)
 if(!pending)return update('No naked or hidden single is available. Try another technique or use Solve puzzle.')
 pending.before=input.join('');apply.hidden=false;cells[pending.i].classList.add('step-target');update(pending.text,'success')
}
apply.onclick=()=>{
 if(!pending||pending.before!==values().join('')){cancelStep();return update('The grid changed. Request a new step.')}
 const {i,value}=pending;cells[i].value=String(value);cancelStep()
 update(values().includes(0)?`Placed ${value}. Select Explain next move to continue.`:'Puzzle complete. Every row, column and box is valid.','success')
}
function update(message,kind=''){status.textContent=message;status.className='solver-message '+kind}
function hideAnswer(){
  cancelStep()
  cells.forEach(x=>{if(x.dataset.solved){x.value='';delete x.dataset.solved}x.classList.remove('solved','bad')})
}
function resetSolution(){
  hideAnswer();given.fill(false);cells.forEach(x=>x.classList.remove('given'));string.textContent='';count.textContent=''
}
document.querySelector('#solver-clear').onclick=()=>{resetSolution();cells.forEach((x,i)=>{x.value='';x.classList.remove('bad','solved');x.removeAttribute('data-solved');given[i]=false});update('Enter the starting clues, then select Solve.');count.textContent='';string.textContent='';cells[0].focus()}
document.querySelector('#solver-demo').onclick=()=>{resetSolution();const example='530070000600195000098000060800060003400803001700020006060000280000419005000080079';cells.forEach((x,i)=>{x.value=example[i]==='0'?'':example[i];x.classList.remove('bad');given[i]=!!x.value});update('Example loaded. Choose Solve to find its solution.');count.textContent='';string.textContent=''}
document.querySelector('#solver-form').onsubmit=e=>{e.preventDefault();resetSolution();const input=values();input.forEach((v,i)=>{if(v)given[i]=true});const result=solve(input)
 if(result.conflict){cells[result.conflict[0]].classList.add('bad');cells[result.conflict[1]].classList.add('bad');update('These clues repeat a digit in the same row, column or 3×3 box. Please correct the highlighted cells.','error');count.textContent='';return}
 if(result.limited){update('This puzzle needs more clues than the solver can check in one step. Add some of the original clues and try again.','error');count.textContent='';return}
 if(!result.solutions){update('No solution fits these starting clues. Check the entered digits.','error');count.textContent='';return}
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
update('Enter the starting clues, then select Solve.')
})()
