(() => {
'use strict'
const prefix='99sudoku.win.v1.', dayMs=86400000
const streakKeys={classic:'99classic.v1.record',killer:'99sudoku.killer.v2.streak',arrow:'99arrow.v1.record'}
const levels=['easy','medium','hard','expert','master','extreme']
const integer=n=>Number.isSafeInteger(n)&&n>=0
function parse(raw){try{return JSON.parse(raw)}catch{return null}}
function valid(row){
 return row && Object.hasOwn(streakKeys,row.game) && levels.includes(row.level) && ['practice','daily'].includes(row.mode) && integer(row.elapsed) && row.elapsed<=1e12 && integer(row.mistakes) && integer(row.at) && row.at<=8640000000000000
}
// One key per puzzle prevents unrelated tabs from rewriting a shared history list.
function finish({game,mode,level,seed,day,elapsed,mistakes}){
 const row={game,mode,level,elapsed,mistakes,at:Date.now()}
 if(!valid(row))return false
 if(mode==='daily'&&day!==Math.floor(row.at/dayMs))return true
 const id=mode==='daily'?day:seed
 const key=prefix+[game,mode,level,id].join('.')
 try{
  if(!valid(parse(localStorage.getItem(key))))localStorage.setItem(key,JSON.stringify(row))
  return true
 }catch{return false}
}
function snapshot(){
 const rows=[],streaks={},today=Math.floor(Date.now()/dayMs)
 let available=true
 try{
  const store=window.localStorage
  for(let i=0;i<store.length;i++){
   const key=store.key(i)
   if(!key?.startsWith(prefix))continue
   const row=parse(store.getItem(key))
   if(valid(row))rows.push({...row,day:Math.floor(row.at/dayMs)})
  }
  for(const [game,key] of Object.entries(streakKeys)){
   const s=parse(store.getItem(key)),run=s?.run??s?.count
   const current=integer(run)&&[today,today-1].includes(s?.last)?run:0
   streaks[game]={current,best:integer(s?.best)?s.best:0,done:s?.last===today}
  }
 }catch{available=false}
 return {rows:rows.sort((a,b)=>b.at-a.at),streaks,available,today}
}
window.SudokuResults={finish,snapshot,levels,dayMs,watch:key=>!key||key.startsWith(prefix)||Object.values(streakKeys).includes(key)}
})()
