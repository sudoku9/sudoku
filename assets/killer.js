(() => {
'use strict'
const host=document.querySelector('#killer-app')
if(!host)return
const {levels,generate,allows,step,where}=KillerEngine
const get=name=>host.querySelector('#killer-'+name)
const title=s=>s[0].toUpperCase()+s.slice(1)
const digits=[1,2,3,4,5,6,7,8,9]
host.innerHTML=`<div class="killer-top"><p id="killer-day" class="killer-date"></p><button id="killer-explain">Explain next move</button></div>
<div id="killer-lesson" class="killer-lesson" hidden><strong id="killer-rule"></strong><button id="killer-apply">Apply step</button><p id="killer-reason" aria-live="polite"></p></div>
<div class="killer-record"><strong id="killer-streak"></strong><span id="killer-best"></span><span id="killer-save"></span></div>
<div class="killer-stats"><span>Time <strong id="killer-time">00:00</strong></span><span>Errors <strong id="killer-mistakes">0</strong></span><span id="killer-cages"></span><span id="killer-filled"></span></div>
<div id="killer-grid" class="killer-grid" role="group" aria-label="Killer Sudoku 9 by 9"></div>
<div class="killer-pad">${digits.map(n=>`<button data-digit="${n}" aria-label="Enter ${n}">${n}</button>`).join('')}</div>
<div class="killer-actions"><button data-digit="0" aria-label="Erase selected cell">Erase</button><button id="killer-hint">Hint</button><label>Difficulty <select id="killer-level">${Object.keys(levels).map(key=>`<option value="${key}">${title(key)}</option>`).join('')}</select></label><button id="killer-practice">New practice</button><button id="killer-resume" hidden>Resume practice</button><button id="killer-new">Today’s challenge</button><button id="killer-print">Print</button></div>
<p id="killer-status" role="status"></p>
<dialog id="killer-result"><h2></h2><p id="killer-result-message"></p><button id="killer-play-again">Play another puzzle</button><a class="results-link" href="/statistics/">View statistics</a></dialog>`
const prefix='99sudoku.killer.v2.'
const today=()=>Math.floor(Date.now()/86400000)
let available=true
function read(key){
 let raw
 try{raw=localStorage.getItem(prefix+key)}catch{available=false;return null}
 try{return JSON.parse(raw)}catch{return null}
}
function store(key,value){
 try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{available=false}
 if(!available){get('save').textContent='Saving unavailable';get('save').dataset.failed=''}
}
const last=read('active'),requested=new URLSearchParams(location.search).get('difficulty')
const specified=Object.hasOwn(levels,requested)
const defaultLevel=specified?requested:Object.hasOwn(levels,last?.level)?last.level:'easy'
let level,mode,day,seed,puzzle,board,mistakes,elapsed,runningSince=null,selected=-1,won=false,lesson=null
const key=()=>`${mode}.${level}`
const integer=n=>Number.isSafeInteger(n)&&n>=0
function record(){
 const s=read('streak')
 return integer(s?.last)&&integer(s.count)&&integer(s.best)?s:{last:-1,count:0,best:0}
}
function showStreak(s=record()){
 const count=s.last>=today()-1?s.count:0
 get('streak').textContent=`Streak · ${count} ${count===1?'day':'days'}${s.last===today()?' · Today complete':''}`
 get('best').textContent=`Best · ${s.best}`
}
function credit(){
 const s=record()
 if(mode==='daily'&&day===today()&&s.last<day){
  s.count=s.last===day-1?s.count+1:1;s.last=day;s.best=Math.max(s.count,s.best)
  store('streak',s)
 }
 showStreak(s)
}
function duration(){return elapsed+(runningSince===null?0:Math.max(0,Date.now()-runningSince))}
function pause(){elapsed=duration();runningSince=null}
function resume(){if(!document.hidden&&!won&&runningSince===null)runningSince=Date.now()}
function paintTime(){
 const t=Math.floor(duration()/1000)
 get('time').textContent=[Math.floor(t/60),t%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function save(){
 if(mode==='daily'&&day!==today())return
 const prev=read(key())
 if(prev?.seed===seed&&prev.done&&!won)return
 store(key(),{seed,day,board,mistakes,elapsed:duration(),done:won})
 if(available)get('save').textContent='Saved on this device'
}
function flash(text,error=false){get('status').textContent=text;get('status').classList.toggle('error',error)}
function validSave(data){
 return data?.seed===seed&&integer(data.elapsed)&&integer(data.mistakes)&&Array.isArray(data.board)&&data.board.length===81&&data.board.every((n,i)=>n===puzzle.solution[i]||(!puzzle.initial[i]&&n===0))
}
function openGame(difficulty,type='daily',fresh=false){
 if(puzzle){pause();save()}
 level=difficulty;mode=type;day=today()
 const saved=read(key()),daily=mode==='daily'
 if(daily)seed=day*31+Object.keys(levels).indexOf(level)*7919+99
 else seed=!fresh&&integer(saved?.seed)?saved.seed:Math.floor(Math.random()*4294967296)
 puzzle=generate(level,seed)
 const restored=!fresh&&validSave(saved)
 board=restored?saved.board:puzzle.initial.slice();mistakes=restored?saved.mistakes:0;elapsed=restored?saved.elapsed:0
 selected=-1;won=!board.includes(0);lesson=null;get('lesson').hidden=true
 get('level').value=level
 get('day').textContent=daily?new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date())+' · Daily UTC':title(level)+' · Practice'
 get('resume').hidden=!daily||!integer(read('practice.'+level)?.seed)
 if(get('result').open)get('result').close()
 store('active',{level,mode});save();showStreak();resume();paintTime();render()
 flash(won?'Puzzle complete. Try another level or start a practice game.':restored?'Progress restored. Pick a cell to continue.':'Each dashed cage must add up to its target without repeating digits.')
}
function render(){
 const {initial,byCell,cages}=puzzle
 get('grid').replaceChildren(...board.map((n,i)=>{
  const el=document.createElement('button'),r=Math.floor(i/9),c=i%9,own=byCell[i]
  el.className='killer-cell '+(initial[i]?'given':'entry')
  if(i===selected)el.classList.add('selected')
  if(Math.floor(selected/9)===r)el.classList.add('row-peer')
  if(selected%9===c)el.classList.add('column-peer')
  if(own.cells.includes(selected))el.classList.add('same-cage')
  if(r===2||r===5)el.classList.add('box-bottom')
  if(c===2||c===5)el.classList.add('box-right')
  const adjacent=[i-9,c===8?-1:i+1,i+9,c===0?-1:i-1]
  el.style.setProperty('--edges',adjacent.map(j=>own.cells.includes(j)?'0px':'1px').join(' '))
  el.dataset.group=own.cells[0];el.dataset.total=own.target
  if(i===own.cells[0])el.dataset.cage=own.target
  el.setAttribute('aria-label',`Row ${r+1}, column ${c+1}, ${n||'empty'}, cage total ${own.target}${initial[i]?', fixed':''}`)
  el.textContent=n||'';el.onclick=()=>select(i);return el
 }))
 get('mistakes').textContent=mistakes;get('filled').textContent=`${board.filter(Boolean).length} / 81`
 const remaining=cages.filter(c=>c.cells.some(i=>!board[i])).length
 get('cages').textContent=remaining?`${remaining} cages to finish`:'All cages correct'
 get('hint').disabled=get('explain').disabled=won
 host.querySelectorAll('[data-digit]').forEach(el=>el.disabled=won)
}
function hideLesson(){lesson=null;get('lesson').hidden=true}
function select(i){
 selected=i;hideLesson();render();get('grid').children[i].focus({preventScroll:true})
 const cage=puzzle.byCell[i]
 flash(`${puzzle.initial[i]?'Fixed clue. ':''}Cage total ${cage.target} · ${cage.cells.length} ${cage.cells.length===1?'cell':'cells'} · current sum ${cage.cells.reduce((s,j)=>s+board[j],0)}`)
}
function enter(n,message){
 if(won)return
 const i=selected
 if(i<0||puzzle.initial[i])return flash('Choose an empty or editable cell first.')
 if(n&&n!==puzzle.solution[i]){
  mistakes++;get('mistakes').textContent=mistakes;save()
  return flash(allows(puzzle,board,i,n)?'This digit leaves no solution. Try Explain next move.':'Check for a repeated digit or an impossible cage total.',true)
 }
 board[i]=n;hideLesson();won=!board.includes(0)
 if(won){pause();paintTime();credit()}
 save();render();get('grid').children[i].focus({preventScroll:true});flash(message||(n?'Digit entered.':'Cell cleared.'))
 if(won){
  if(!window.SudokuResults?.finish({game:'killer',mode,level,seed,day,elapsed,mistakes}))get('save').textContent='Saving unavailable'
  get('result').querySelector('h2').textContent=mode==='daily'?'Daily challenge complete':'Practice complete'
  const expired=mode==='daily'&&day!==today()
  get('result-message').textContent=`${title(level)} · ${get('time').textContent} · ${mistakes} errors. `+(expired?'This puzzle is from an earlier UTC day.':get('streak').textContent)
  get('result').showModal()
 }
}
get('explain').onclick=()=>{
 if(won)return
 lesson=step(puzzle,board)
 if(!lesson)return flash('No forced move available.')
 selected=lesson.i;render();get('rule').textContent=`${lesson.rule} · ${where(selected)} = ${lesson.n}`
 get('lesson').hidden=false;get('reason').textContent=lesson.why
 flash('Enter the digit yourself or choose Apply step.')
}
get('apply').onclick=()=>{if(lesson)enter(lesson.n,'Step applied. Choose Explain next move to continue.')}
get('hint').onclick=()=>{
 if(won)return
 if(selected<0||board[selected])selected=board.indexOf(0)
 enter(puzzle.solution[selected],`Revealed ${where(selected)} from the unique solution.`)
}
get('level').onchange=e=>openGame(e.target.value,mode)
get('new').onclick=()=>openGame(level)
get('resume').onclick=()=>openGame(level,'practice')
get('practice').onclick=()=>{
 const previous=read('practice.'+level)
 if(Array.isArray(previous?.board)&&previous.board.filter(Boolean).length>levels[level]&&!previous.done&&!window.confirm('Replace your unfinished practice puzzle at this level?'))return
 openGame(level,'practice',true)
}
get('play-again').onclick=()=>{get('result').close();get('practice').click()}
get('print').onclick=()=>window.print()
host.querySelectorAll('[data-digit]').forEach(b=>b.onclick=()=>enter(Number(b.dataset.digit)))
host.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.closest('select,dialog'))return
 const delta={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}[e.key]
 if(delta){e.preventDefault();const next=selected+delta;if(selected<0)select(0);else if(next>=0&&next<81&&(Math.abs(delta)===9||Math.floor(next/9)===Math.floor(selected/9)))select(next)}
 else if(/^[1-9]$/.test(e.key))enter(Number(e.key))
 else if(['Backspace','Delete'].includes(e.key)){e.preventDefault();enter(0)}
})
function checkDate(){
 if(day===today())return
 showStreak()
 if(mode==='daily'){
  get('day').textContent='Previous UTC day · Unranked'
  get('save').textContent='Open today’s challenge for a new puzzle'
 }else day=today()
}
window.addEventListener('pagehide',()=>{pause();save()})
window.addEventListener('pageshow',()=>{checkDate();resume()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}else{checkDate();resume()}})
openGame(defaultLevel,!specified&&last?.mode==='practice'?'practice':'daily')
setInterval(()=>{paintTime();checkDate()},1000)
})()
