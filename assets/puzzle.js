(() => {
'use strict'
const nc=(u,c,o,r)=>{for(let p=0;p<9;p++)if(u[c][p]===r)return!1;for(let p=0;p<9;p++)if(u[p][o]===r)return!1;const h=c-c%3,m=o-o%3;for(let p=0;p<3;p++)for(let S=0;S<3;S++)if(u[p+h][S+m]===r)return!1;return!0},Dv=()=>{const u=Array(9).fill().map(()=>Array(9).fill(0));for(let c=0;c<9;c+=3)jv(u,c,c);return Ih(u),u},jv=(u,c,o)=>{let r=[1,2,3,4,5,6,7,8,9];Mv(r);let h=0;for(let m=0;m<3;m++)for(let p=0;p<3;p++)u[c+m][o+p]=r[h++]},Mv=u=>{for(let c=u.length-1;c>0;c--){const o=Math.floor(Math.random()*(c+1));[u[c],u[o]]=[u[o],u[c]]}},Ih=u=>{let c=0,o=0,r=!1;for(let h=0;h<9;h++){for(let m=0;m<9;m++)if(u[h][m]===0){c=h,o=m,r=!0;break}if(r)break}if(!r)return!0;for(let h=1;h<=9;h++)if(nc(u,c,o,h)){if(u[c][o]=h,Ih(u))return!0;u[c][o]=0}return!1},wv=(u="easy")=>{const c=Dv(),o=c.map(S=>[...S]),h={easy:40,medium:50,hard:55,expert:60,master:65,extreme:70}[u]||40;let m=0;const p=h*2;for(;m<h&&m<p;){const S=Math.floor(Math.random()*9),y=Math.floor(Math.random()*9);o[S][y]!==0&&(o[S][y]=0,m++)}return{puzzle:o,solution:c}},zh=u=>{for(let c=0;c<9;c++)for(let o=0;o<9;o++)if(u[c][o]===0||!nc(u.map((r,h)=>r.map((m,p)=>h===c&&p===o?0:m)),c,o,u[c][o]))return!1;return!0},Cv=(u,c)=>{const o=[];for(let h=0;h<9;h++)for(let m=0;m<9;m++)u[h][m]===0&&o.push({row:h,col:m});if(o.length===0)return null;const r=o[Math.floor(Math.random()*o.length)];return{row:r.row,col:r.col,value:c[r.row][r.col]}},Nv=(u,c,o,r)=>{const h=[];for(let S=0;S<9;S++)S!==o&&u[c][S]===r&&h.push({row:c,col:S});for(let S=0;S<9;S++)S!==c&&u[S][o]===r&&h.push({row:S,col:o});const m=c-c%3,p=o-o%3;for(let S=0;S<3;S++)for(let y=0;y<3;y++){const g=S+m,T=y+p;(g!==c||T!==o)&&u[g][T]===r&&h.push({row:g,col:T})}return h};
const generate=wv, isComplete=zh, pickHint=Cv, findConflicts=Nv
const translations={"en":{"title":"99 Sudoku","subtitle":"Free Online Sudoku Games","newGame":"New Game","difficulty":"Difficulty","easy":"Easy","medium":"Medium","hard":"Hard","expert":"Expert","master":"Master","extreme":"Extreme","time":"Time","mistakes":"Mistakes","hint":"Hint","undo":"Undo","erase":"Erase","notes":"Notes","fullscreen":"Fullscreen","share":"Share","language":"Language","congratulations":"Congratulations!","completionMessage":"You successfully completed this sudoku puzzle!","playAgain":"Play Again","copyLink":"Copy Link"},"zh":{"title":"99数独","subtitle":"免费在线数独游戏","newGame":"新游戏","difficulty":"难度","easy":"简单","medium":"中等","hard":"困难","expert":"专家","master":"大师","extreme":"极限","time":"时间","mistakes":"错误","hint":"提示","undo":"撤销","erase":"擦除","notes":"笔记","fullscreen":"全屏","share":"分享","language":"语言","congratulations":"恭喜完成！","completionMessage":"你成功完成了这个数独谜题！","playAgain":"再来一局","copyLink":"复制链接"},"de":{"title":"99 Sudoku","subtitle":"Kostenlose Online-Sudoku-Spiele","newGame":"Neues Spiel","difficulty":"Schwierigkeit","easy":"Einfach","medium":"Mittel","hard":"Schwer","expert":"Experte","master":"Meister","extreme":"Extrem","time":"Zeit","mistakes":"Fehler","hint":"Hinweis","undo":"Rückgängig","erase":"Löschen","notes":"Notizen","fullscreen":"Vollbild","share":"Teilen","language":"Sprache","congratulations":"Herzlichen Glückwunsch!","completionMessage":"Sie haben dieses Sudoku-Rätsel erfolgreich gelöst!","playAgain":"Nochmal spielen","copyLink":"Link kopieren"},"it":{"title":"99 Sudoku","subtitle":"Giochi Sudoku Online Gratuiti","newGame":"Nuovo Gioco","difficulty":"Difficoltà","easy":"Facile","medium":"Medio","hard":"Difficile","expert":"Esperto","master":"Maestro","extreme":"Estremo","time":"Tempo","mistakes":"Errori","hint":"Suggerimento","undo":"Annulla","erase":"Cancella","notes":"Note","fullscreen":"Schermo Intero","share":"Condividi","language":"Lingua","congratulations":"Congratulazioni!","completionMessage":"Hai completato con successo questo puzzle sudoku!","playAgain":"Gioca Ancora","copyLink":"Copia Link"},"fr":{"title":"99 Sudoku","subtitle":"Jeux de Sudoku en Ligne Gratuits","newGame":"Nouveau Jeu","difficulty":"Difficulté","easy":"Facile","medium":"Moyen","hard":"Difficile","expert":"Expert","master":"Maître","extreme":"Extrême","time":"Temps","mistakes":"Erreurs","hint":"Indice","undo":"Annuler","erase":"Effacer","notes":"Notes","fullscreen":"Plein Écran","share":"Partager","language":"Langue","congratulations":"Félicitations !","completionMessage":"Vous avez réussi à compléter ce puzzle sudoku !","playAgain":"Rejouer","copyLink":"Copier le Lien"},"tr":{"title":"99 Sudoku","subtitle":"Ücretsiz Online Sudoku Oyunları","newGame":"Yeni Oyun","difficulty":"Zorluk","easy":"Kolay","medium":"Orta","hard":"Zor","expert":"Uzman","master":"Usta","extreme":"Aşırı","time":"Zaman","mistakes":"Hatalar","hint":"İpucu","undo":"Geri Al","erase":"Sil","notes":"Notlar","fullscreen":"Tam Ekran","share":"Paylaş","language":"Dil","congratulations":"Tebrikler!","completionMessage":"Bu sudoku bulmacasını başarıyla tamamladınız!","playAgain":"Tekrar Oyna","copyLink":"Bağlantıyı Kopyala"},"ko":{"title":"99 스도쿠","subtitle":"무료 온라인 스도쿠 게임","newGame":"새 게임","difficulty":"난이도","easy":"쉬움","medium":"보통","hard":"어려움","expert":"전문가","master":"마스터","extreme":"극한","time":"시간","mistakes":"실수","hint":"힌트","undo":"되돌리기","erase":"지우기","notes":"메모","fullscreen":"전체화면","share":"공유","language":"언어","congratulations":"축하합니다!","completionMessage":"이 스도쿠 퍼즐을 성공적으로 완성했습니다!","playAgain":"다시 플레이","copyLink":"링크 복사"}}
const clues={"easy":41,"medium":31,"hard":26,"expert":21,"master":16,"extreme":11}
// The build wraps this file with the original generator, validator, hint selector and translations.
const root = document.getElementById('root')
const lang = document.documentElement.lang
const t = translations[lang]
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
  <div class="side"><div class="progress"><span>Sudoku 9×9</span><output id="filled"></output><progress max="81"></progress></div>
  <div class="pad">${digits.map(n=>`<button data-number="${n}">${n}</button>`).join('')}</div>
  <div class="tools">${['undo','erase','notes','hint'].map(button).join('')}</div>${button('newGame')}</div>
  <dialog aria-labelledby="won"><h2 id="won">${t.congratulations}</h2><p></p><button class="newGame">${t.playAgain}</button></dialog>`
const get=selector=>root.querySelector(selector)
const cells=[...root.querySelectorAll('.cell')]
const difficulty=get('select')
const result=get('dialog')
difficulty.value=root.dataset.difficulty
let initial, solution, values, notes, history, selected, notesMode, mistakes, finished, start, conflicts
const row=i=>Math.floor(i/9)
const col=i=>i%9
const box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3)
const matrix=()=>digits.map((_,r)=>values.slice(9*r,9*r+9))
function timer(){
  const s=Math.floor((Date.now()-start)/1000)
  get('#time').textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function newGame(){
  const game=generate(difficulty.value)
  initial=game.puzzle.flat(); solution=game.solution.flat(); values=initial.slice()
  history=[]; notes=Array(81).fill(0); selected=-1; conflicts=[]
  mistakes=0; finished=false; notesMode=false; start=Date.now()
  if(result.open) result.close()
  timer(); renderBoard()
}
function renderBoard(){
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
    cell.setAttribute('aria-label',`R${row(i)+1} C${col(i)+1}, ${content}`)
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
  if(i<0||initial[i]||finished)return
  const pencil=notesMode&&!isHint&&n!==0
  if(pencil&&values[i] || !n&&!values[i]&&!notes[i])return
  history.push({i,value:values[i],note:notes[i]})
  conflicts=[]
  if(pencil) notes[i]^=1<<n
  else {
    values[i]=values[i]===n?0:n; notes[i]=0
    if(values[i]&&values[i]!==solution[i]){
      mistakes++
      conflicts=findConflicts(matrix(),row(i),col(i),n).map(pos=>pos.row*9+pos.col)
    }
    finished=values.every(Boolean)&&isComplete(matrix())
  }
  renderBoard()
  if(finished){
    timer(); result.querySelector('p').textContent=t[difficulty.value]+' · '+get('#time').textContent
    result.showModal()
  }
}
cells.forEach((cell,i)=>cell.onclick=()=>selectCell(i))
root.querySelectorAll('[data-number]').forEach(b=>b.onclick=()=>change(selected,Number(b.dataset.number)))
root.querySelectorAll('.newGame').forEach(b=>b.onclick=newGame)
get('.notes').onclick=()=>{notesMode=!notesMode;renderBoard()}
get('.erase').onclick=()=>change(selected,0)
get('.undo').onclick=()=>{
  const prev=history.pop(); if(!prev)return
  values[prev.i]=prev.value; notes[prev.i]=prev.note; conflicts=[]; selectCell(prev.i)
}
get('.hint').onclick=()=>{
  const target=pickHint(matrix(),digits.map((_,r)=>solution.slice(9*r,9*r+9)))
  if(target){ selected=target.row*9+target.col; change(selected,target.value,true) }
  else if(!finished){selected=values.findIndex((v,i)=>v!==solution[i]);renderBoard()}
}
difficulty.onchange=()=>{
  if(root.dataset.route==='level') location.assign(`/sudoku/${difficulty.value}/`)
  else newGame()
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
newGame()
setInterval(()=>{if(!finished)timer()},1000)

})()
