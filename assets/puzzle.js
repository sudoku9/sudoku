(() => {
'use strict'
const translations={"en":{"title":"99 Sudoku","subtitle":"Free Online Sudoku Games","newGame":"New Game","difficulty":"Difficulty","easy":"Easy","medium":"Medium","hard":"Hard","expert":"Expert","master":"Master","extreme":"Extreme","time":"Time","mistakes":"Mistakes","hint":"Hint","undo":"Undo","erase":"Erase","notes":"Notes","fullscreen":"Fullscreen","share":"Share","language":"Language","congratulations":"Congratulations!","completionMessage":"You successfully completed this sudoku puzzle!","playAgain":"Play Again","copyLink":"Copy Link"},"zh":{"title":"99数独","subtitle":"免费在线数独游戏","newGame":"新游戏","difficulty":"难度","easy":"简单","medium":"中等","hard":"困难","expert":"专家","master":"大师","extreme":"极限","time":"时间","mistakes":"错误","hint":"提示","undo":"撤销","erase":"擦除","notes":"笔记","fullscreen":"全屏","share":"分享","language":"语言","congratulations":"恭喜完成！","completionMessage":"你成功完成了这个数独谜题！","playAgain":"再来一局","copyLink":"复制链接"},"de":{"title":"99 Sudoku","subtitle":"Kostenlose Online-Sudoku-Spiele","newGame":"Neues Spiel","difficulty":"Schwierigkeit","easy":"Einfach","medium":"Mittel","hard":"Schwer","expert":"Experte","master":"Meister","extreme":"Extrem","time":"Zeit","mistakes":"Fehler","hint":"Hinweis","undo":"Rückgängig","erase":"Löschen","notes":"Notizen","fullscreen":"Vollbild","share":"Teilen","language":"Sprache","congratulations":"Herzlichen Glückwunsch!","completionMessage":"Sie haben dieses Sudoku-Rätsel erfolgreich gelöst!","playAgain":"Nochmal spielen","copyLink":"Link kopieren"},"it":{"title":"99 Sudoku","subtitle":"Giochi Sudoku Online Gratuiti","newGame":"Nuovo Gioco","difficulty":"Difficoltà","easy":"Facile","medium":"Medio","hard":"Difficile","expert":"Esperto","master":"Maestro","extreme":"Estremo","time":"Tempo","mistakes":"Errori","hint":"Suggerimento","undo":"Annulla","erase":"Cancella","notes":"Note","fullscreen":"Schermo Intero","share":"Condividi","language":"Lingua","congratulations":"Congratulazioni!","completionMessage":"Hai completato con successo questo puzzle sudoku!","playAgain":"Gioca Ancora","copyLink":"Copia Link"},"fr":{"title":"99 Sudoku","subtitle":"Jeux de Sudoku en Ligne Gratuits","newGame":"Nouveau Jeu","difficulty":"Difficulté","easy":"Facile","medium":"Moyen","hard":"Difficile","expert":"Expert","master":"Maître","extreme":"Extrême","time":"Temps","mistakes":"Erreurs","hint":"Indice","undo":"Annuler","erase":"Effacer","notes":"Notes","fullscreen":"Plein Écran","share":"Partager","language":"Langue","congratulations":"Félicitations !","completionMessage":"Vous avez réussi à compléter ce puzzle sudoku !","playAgain":"Rejouer","copyLink":"Copier le Lien"},"tr":{"title":"99 Sudoku","subtitle":"Ücretsiz Online Sudoku Oyunları","newGame":"Yeni Oyun","difficulty":"Zorluk","easy":"Kolay","medium":"Orta","hard":"Zor","expert":"Uzman","master":"Usta","extreme":"Aşırı","time":"Zaman","mistakes":"Hatalar","hint":"İpucu","undo":"Geri Al","erase":"Sil","notes":"Notlar","fullscreen":"Tam Ekran","share":"Paylaş","language":"Dil","congratulations":"Tebrikler!","completionMessage":"Bu sudoku bulmacasını başarıyla tamamladınız!","playAgain":"Tekrar Oyna","copyLink":"Bağlantıyı Kopyala"},"ko":{"title":"99 스도쿠","subtitle":"무료 온라인 스도쿠 게임","newGame":"새 게임","difficulty":"난이도","easy":"쉬움","medium":"보통","hard":"어려움","expert":"전문가","master":"마스터","extreme":"극한","time":"시간","mistakes":"실수","hint":"힌트","undo":"되돌리기","erase":"지우기","notes":"메모","fullscreen":"전체화면","share":"공유","language":"언어","congratulations":"축하합니다!","completionMessage":"이 스도쿠 퍼즐을 성공적으로 완성했습니다!","playAgain":"다시 플레이","copyLink":"링크 복사"}}
const clues={"easy":41,"medium":31,"hard":26,"expert":24,"master":23,"extreme":22}
// Classic play uses a common seed and storage namespace across language pages.
const root = document.getElementById('root')
const lang = document.documentElement.lang
const t = translations[lang]
const [daily,practice,streak,best,saved,offline,replace,done]=({
 en:['Daily','Practice','Streak','Best','Saved on this device','Saving unavailable','Replace the unfinished practice game at this level?','Completed'],
 zh:['每日挑战','练习','连续天数','最高纪录','已保存在本机','无法保存','替换该难度未完成的练习？','已完成'],
 de:['Täglich','Üben','Serie','Rekord','Lokal gespeichert','Speichern nicht möglich','Offenes Übungsspiel ersetzen?','Geschafft'],
 it:['Giornaliero','Pratica','Serie','Record','Salvato sul dispositivo','Salvataggio non disponibile','Sostituire la partita di pratica in corso?','Completato'],
 fr:['Défi du jour','Exercice','Série','Record','Enregistré ici','Sauvegarde indisponible','Remplacer la partie en cours pour ce niveau ?','Terminé'],
 tr:['Günlük','Alıştırma','Seri','Rekor','Cihaza kaydedildi','Kayıt kullanılamıyor','Bu seviyedeki alıştırma değiştirilsin mi?','Tamamlandı'],
 ko:['오늘의 도전','연습','연속 일수','최고 기록','이 기기에 저장됨','저장할 수 없음','이 난이도의 연습 게임을 교체할까요?','완료']
})[lang]
const icons = {
  undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12',
  erase:'m4 16 10-12a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L12 21H8l-4-4Zm5-6 7 7M10 21h12',
  notes:'m4 15 12-12 5 5L9 20l-6 1 1-6ZM13 6l5 5M4 15l5 5',
  hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4',
  newGame:'M5 5v6h6M5 11a8 8 0 1 1 2 7',time:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4v6l3 2',
  mistakes:'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18ZM9 9l6 6m0-6-6 6'
}
const symbol = key=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true"><path d="${icons[key]}"></path></svg>`
const digits=Array.from({length:9},(_,i)=>i+1)
const button = key=>`<button class="${key}" title="${t[key]}">${symbol(key)}${t[key]}</button>`
root.innerHTML=`<div class="status">
  <select aria-label="${t.difficulty}">${Object.keys(clues).map(key=>`<option value="${key}">${t[key]}</option>`).join('')}</select>
  <div class="stat">${symbol('mistakes')}<span>${t.mistakes}</span><strong id="mistakes"></strong></div>
  <div class="stat">${symbol('time')}<span>${t.time}</span><strong id="time"></strong></div></div>
  <div class="board" role="group" aria-label="Sudoku 9×9">${'<button class="cell" tabindex="-1"></button>'.repeat(81)}</div>
  <div class="side"><div class="classic-modes"><button data-mode="daily">${daily}</button><button data-mode="practice">${practice}</button></div>
  <div class="classic-info"><span id="classic-date"></span><span id="classic-record"></span><span id="classic-save"></span><span id="logic-rating"></span></div><div class="progress"><span>Sudoku 9×9</span><output id="filled"></output><progress max="81"></progress></div>
  ${root.dataset.route==='arrow'?'<output id="arrow-readout" aria-live="polite"></output>':''}<div class="pad">${digits.map(n=>`<button data-number="${n}">${n}</button>`).join('')}</div>
  <div class="tools">${['undo','erase','notes','hint'].map(button).join('')}</div>${button('newGame')}</div>
  <dialog aria-labelledby="won"><h2 id="won">${t.congratulations}</h2><p></p><button class="newGame">${t.playAgain}</button><a class="results-link" href="/statistics/" lang="en">View statistics</a></dialog>`
const get=selector=>root.querySelector(selector)
const cells=[...root.querySelectorAll('.cell')]
const difficulty=get('select')
const result=get('dialog')
difficulty.value=root.dataset.difficulty
let initial, solution, values, notes, history, selected, notesMode, mistakes, finished, start, conflicts
const row=i=>Math.floor(i/9)
const col=i=>i%9
const box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3)
const isArrow=root.dataset.route==='arrow',engine=isArrow?ArrowEngine:ClassicEngine
let arrows
const prefix=isArrow?'99arrow.v1.':'99classic.v1.',memory=new Map(),day=()=>Math.floor(Date.now()/86400000)
let level,mode,date,seed,elapsed,logic,canSave=true
const logicNames={en:ClassicEngine.techniques,zh:['唯一候选数','隐性唯一候选数','显性数对','区块排除法','隐性数对','X 翼法'],de:['Einzelkandidat','Versteckter Einzelkandidat','Offenes Paar','Zeigendes Paar','Verstecktes Paar','X-Wing'],fr:['Candidat unique','Unique caché','Paire nue','Paire pointante','Paire cachée','X-Wing'],it:['Singolo nudo','Singolo nascosto','Coppia nuda','Coppia puntata','Coppia nascosta','X-Wing'],tr:['Tek aday','Gizli tek','Açık çift','İşaretleyen çift','Gizli çift','X-Wing'],ko:['유일 후보','숨은 싱글','드러난 쌍','포인팅 페어','숨은 쌍','X-Wing']}
function read(key){
  if(!canSave)return memory.get(key)
  try{return JSON.parse(localStorage.getItem(prefix+key))}catch{return memory.get(key)}
}
function write(key,value){
  memory.set(key,JSON.parse(JSON.stringify(value)))
  if(canSave)try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{canSave=false}
}
function record(win=false){
  const now=day(),stats=read('record')||{}
  let run=Number.isSafeInteger(stats.run)&&[now,now-1].includes(stats.last)?stats.run:0
  if(win&&mode==='daily'&&date===now&&stats.last!==now){
    stats.run=++run;stats.last=now;stats.best=Math.max(run,Number(stats.best)||0);write('record',stats)
  }
  get('#classic-record').textContent=`${streak} ${run} · ${best} ${Number(stats.best)||0}`
  get('#classic-date').textContent=[mode==='daily'?new Date(date*86400000).toISOString().slice(0,10)+' UTC':'',finished?done:''].filter(Boolean).join(' · ')
}
function tick(){
  const now=Date.now()
  if(start!==null)elapsed+=Math.max(0,now-start)
  start=finished||document.hidden?null:now
  const s=Math.floor(elapsed/1000)
  get('#time').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function save(){
  tick()
  write(mode+'.'+level,{seed,logic,elapsed,mistakes,values,notes,notesMode,selected,history:history.slice(-100)})
  get('#classic-save').textContent=canSave?saved:offline
}
const number=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max
function load(nextLevel,nextMode,fresh=false){
  if(level)save()
  level=nextLevel;mode=nextMode;date=day();difficulty.value=level
  let data=fresh?null:read(mode+'.'+level)
  seed=mode==='daily'?`daily-${date}-${level}`:typeof data?.seed==='string'?data.seed:`practice-${level}-${Date.now()}-${Math.random()}`
  logic=!isArrow&&(data?.seed!==seed||data.logic===true)
  const game=logic?engine.rated(clues[level],seed):engine.generate(clues[level],seed)
  if(!isArrow){
    const rating=game.rating||engine.rate(game.puzzle)
    get('#logic-rating').textContent=rating.complete?`${rating.rank+1}/6 · ${logicNames[lang][rating.rank]}`:'— / 6'
  }
  if(isArrow){arrows=game.arrows;engine.draw(get('.board'),arrows)}
  initial=game.puzzle;solution=game.solution
  const valid=(a,max)=>Array.isArray(a)&&a.length===81&&a.every(n=>number(n,max))
  if(data?.seed!==seed||!valid(data.values,9)||!valid(data.notes,1022)||initial.some((n,i)=>n&&data.values[i]!==n))data=null
  values=data?.values||initial.slice();notes=data?.notes||Array(81).fill(0)
  selected=number(data?.selected,80)?data.selected:-1;conflicts=[]
  history=Array.isArray(data?.history)?data.history.filter(m=>m&&number(m.i,80)&&!initial[m.i]&&number(m.value,9)&&number(m.note,1022)):[]
  mistakes=number(data?.mistakes,1e9)?data.mistakes:0;notesMode=data?.notesMode===true
  finished=values.every((n,i)=>n===solution[i]);elapsed=number(data?.elapsed,1e12)?data.elapsed:0;start=null
  if(result.open)result.close()
  root.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)))
  get('.side .newGame').hidden=mode==='daily'
  write('last',{level,mode});record();save();renderBoard()
}
function newGame(){
  if(mode==='practice'&&!finished&&(values.some((v,i)=>v!==initial[i])||notes.some(Boolean))&&!confirm(replace))return
  load(level,'practice',mode==='practice'||!read('practice.'+level)||practiceComplete())
}
function practiceComplete(){
  const p=read('practice.'+level)
  if(!p||typeof p.seed!=='string'||!Array.isArray(p.values)||p.values.length!==81||!p.values.every(Boolean))return false
  const answer=(!isArrow&&p.logic===true?engine.rated:engine.generate)(clues[level],p.seed).solution
  return answer.every((v,i)=>p.values[i]===v)
}
function rollover(){
  if(day()===date)return false
  if(mode==='daily'){load(level,mode);return true}
  date=day();record();return false
}
function renderBoard(){
  if(isArrow)engine.feedback(get('.board'),arrows,values,selected)
  const focus=selected<0?initial.indexOf(0):selected
  cells.forEach((cell,i)=>{
    const current=selected===i
    const peer=selected>=0&&(row(selected)===row(i)||col(selected)===col(i)||box(selected)===box(i))
    const same=values[i]&&values[selected]===values[i]
    const wrong=!finished&&values[i]&&values[i]!==solution[i]
    const flags=['cell',initial[i]?'given':'entry',peer&&'peer',same&&'same',current&&'selected',wrong&&'wrong',conflicts.includes(i)&&'conflict']
    cell.className=flags.filter(Boolean).join(' ')
    cell.tabIndex=i===focus?0:-1
    cell.setAttribute('aria-pressed',String(current))
    cell.setAttribute('aria-invalid',String(Boolean(wrong)))
    const marks=digits.filter(n=>notes[i]&(1<<n))
    const content=values[i]|| (marks.length?t.notes+' '+marks.join(', '):'–')
    cell.setAttribute('aria-label',`R${row(i)+1} C${col(i)+1}, ${content}`+(cell.dataset.arrow?', '+cell.dataset.arrow:''))
    if(!values[i]&&marks.length)cell.innerHTML=`<span class="marks">${digits.map(n=>`<span>${marks.includes(n)?n:''}</span>`).join('')}</span>`
    else cell.textContent=values[i]||''
  })
  const filled=values.filter(Boolean).length
  get('#filled').textContent=filled+' / 81'
  get('progress').value=filled
  get('#mistakes').textContent=mistakes
  get('.notes').setAttribute('aria-pressed',String(notesMode))
  get('.undo').disabled=!history.length||finished
  get('.erase').disabled=!values[selected]&&!notes[selected]||!!initial[selected]
  root.querySelectorAll('[data-number]').forEach(b=>b.classList.toggle('match',Number(b.dataset.number)===values[selected]))
}
function selectCell(i){ selected=i; renderBoard(); cells[i].focus({preventScroll:true}) }
function change(i,n,isHint=false){
  if(rollover()||i<0||initial[i]||finished)return
  const pencil=notesMode&&!isHint&&n!==0
  if(pencil&&values[i] || !n&&!values[i]&&!notes[i])return
  history.push({i,value:values[i],note:notes[i]})
  conflicts=[]
  if(pencil) notes[i]^=1<<n
  else {
    values[i]=values[i]===n?0:n; notes[i]=0
    if(values[i]&&values[i]!==solution[i]){
      mistakes++
      conflicts=values.flatMap((v,j)=>j!==i&&v===n&&(row(j)===row(i)||col(j)===col(i)||box(j)===box(i))?[j]:[])
    }
    finished=values.every((v,j)=>v===solution[j])
  }
  if(history.length>100)history.shift()
  if(finished)record(true)
  renderBoard();save()
  if(finished){
    if(!window.SudokuResults?.finish({game:isArrow?'arrow':'classic',mode,level,seed,day:date,elapsed,mistakes}))get('#classic-save').textContent=offline
    result.querySelector('p').textContent=t[level]+' · '+get('#time').textContent+(mode==='daily'?' · '+get('#classic-record').textContent:'')
    result.querySelector('button').textContent=mode==='daily'?practice:t.playAgain
    result.showModal()
  }
}
cells.forEach((cell,i)=>cell.onclick=()=>selectCell(i))
root.querySelectorAll('[data-number]').forEach(b=>b.onclick=()=>change(selected,Number(b.dataset.number)))
root.querySelectorAll('.newGame').forEach(b=>b.onclick=newGame)
root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(mode!==b.dataset.mode)load(level,b.dataset.mode)})
get('.notes').onclick=()=>{if(!finished){notesMode=!notesMode;renderBoard();save()}}
get('.erase').onclick=()=>change(selected,0)
get('.undo').onclick=()=>{
  const prev=history.pop(); if(!prev)return
  values[prev.i]=prev.value; notes[prev.i]=prev.note; conflicts=[]; selectCell(prev.i);save()
}
get('.hint').onclick=()=>{
  if(finished||rollover())return
  const blanks=values.flatMap((v,i)=>v?[]:[i])
  selected=blanks.length?blanks[Math.floor(Math.random()*blanks.length)]:values.findIndex((v,i)=>v!==solution[i])
  change(selected,solution[selected],true)
}
difficulty.onchange=()=>{
  if(root.dataset.route==='level') location.assign(`/sudoku/${difficulty.value}/`)
  else load(difficulty.value,mode)
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||finished||e.target.closest('header,select,dialog,summary'))return
  const directions={ArrowUp:-9,ArrowDown:9,ArrowLeft:-1,ArrowRight:1}
  if(e.key in directions && e.target.matches('.cell')){
    e.preventDefault();const index=cells.indexOf(e.target), next=index+directions[e.key]
    if(next>=0&&next<81&&(row(index)===row(next)||col(index)===col(next)))selectCell(next)
  }else if(e.key==='Escape'){ selected=-1; renderBoard() }
  else if(/^[1-9]$/.test(e.key)) change(selected,Number(e.key))
  else if(['Delete','Backspace'].includes(e.key)){e.preventDefault();change(selected,0)}
})
const last=read('last')
load(root.dataset.route==='level'||!Object.hasOwn(clues,last?.level)?root.dataset.difficulty:last.level,root.dataset.route==='daily'||last?.mode==='daily'||(isArrow&&!last)?'daily':'practice')
document.addEventListener('visibilitychange',()=>{if(!rollover())save()})
window.addEventListener('pagehide',()=>{save();start=null})
window.addEventListener('pageshow',()=>{if(!rollover())tick()})
setInterval(()=>{if(!document.hidden&&!rollover()&&!finished)tick()},1000)

})()
