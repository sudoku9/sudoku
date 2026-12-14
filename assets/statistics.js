(() => {
'use strict'
const {snapshot,dayMs,watch}=window.SudokuResults
const root=document.querySelector('#stats'),get=id=>root.querySelector('#'+id)
const games={classic:'Classic',killer:'Killer',arrow:'Arrow'}
const title=s=>s[0].toUpperCase()+s.slice(1)
const iso=day=>new Date(day*dayMs).toISOString().slice(0,10)
const monthOf=day=>{const d=new Date(day*dayMs);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),1)}
const formatMonth=new Intl.DateTimeFormat('en',{month:'long',year:'numeric',timeZone:'UTC'})
function time(ms){
 const n=Math.floor(ms/1000)
 return [Math.floor(n/60),n%60].map(v=>String(v).padStart(2,'0')).join(':')
}
let data=snapshot(),month=monthOf(data.today),selected=null,page=0
const perPage=10
function render(){
 const {rows,streaks,today,available}=data
 get('storage-warning').hidden=available
 const matches=rows.filter(r=>['game','level','mode'].every(key=>!get(key).value||get(key).value===r[key]))
 const n=matches.length, total=matches.reduce((s,r)=>s+r.elapsed,0)
 get('wins').textContent=n
 get('fastest').textContent=n?time(matches.reduce((m,r)=>Math.min(m,r.elapsed),Infinity)):'—'
 get('average').textContent=n?time(total/n):'—'
 get('perfect').textContent=matches.filter(r=>!r.mistakes).length
 get('streaks').innerHTML=Object.entries(games).map(([key,name])=>{
  const s=streaks[key]||{current:0,best:0}
  return `<div><strong>${name}</strong><span>${s.current}</span><span>${s.best}</span><span class="${s.done?'complete':''}">${s.done?'Done':'—'}</span></div>`
 }).join('')
 calendar(rows.filter(r=>r.mode==='daily'&&(!get('game').value||get('game').value===r.game)&&(!get('level').value||get('level').value===r.level)),today)
 history(matches)
}
function calendar(daily,today){
 const start=new Date(month),first=month/dayMs
 const days=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate()
 const byDay=new Map()
 for(const row of daily){
  if(row.day<first||row.day>=first+days)continue
  if(!byDay.has(row.day))byDay.set(row.day,[])
  byDay.get(row.day).push(row)
 }
 get('month').textContent=formatMonth.format(start)
 get('forward').disabled=month>=monthOf(today)
 get('back').disabled=month<=0
 get('month-total').textContent=`${byDay.size} ${byDay.size===1?'day':'days'} completed`
 const nodes=Array.from({length:(start.getUTCDay()+6)%7},()=>document.createElement('span'))
 for(let i=0;i<days;i++){
  const day=first+i, count=byDay.get(day)?.length||0,el=document.createElement(count?'button':'span')
  el.textContent=i+1
  if(day===today)el.setAttribute('aria-current','date')
  if(count){
   el.dataset.day=day
   el.setAttribute('aria-label',`${iso(day)}, ${count} completed`)
   el.setAttribute('aria-pressed',String(day===selected))
  }else if(day>today)el.className='future'
  nodes.push(el)
 }
 get('days').replaceChildren(...nodes)
 const detail=get('daily-detail'),items=byDay.get(selected)||[]
 detail.hidden=!items.length
 detail.innerHTML=items.length?`<strong>${iso(selected)} UTC</strong>`+items.map(r=>`<div>${games[r.game]} · ${title(r.level)} · ${time(r.elapsed)} · ${r.mistakes} ${r.mistakes===1?'error':'errors'}</div>`).join(''):''
}
function history(rows){
 const pages=Math.ceil(rows.length/perPage)
 page=Math.max(0,Math.min(page,pages-1))
 get('history').hidden=!rows.length
 get('empty').hidden=!!rows.length
 get('pager').hidden=pages<2
 get('page').textContent=`${page+1} / ${pages}`
 get('older').disabled=page+1>=pages
 get('newer').disabled=!page
 get('records').innerHTML=rows.slice(page*perPage,(page+1)*perPage).map(r=>`<tr><td>${iso(r.day)}<small>${new Date(r.at).toISOString().slice(11,16)}</small></td><td>${games[r.game]}<small>${title(r.mode)}</small></td><td>${title(r.level)}</td><td>${time(r.elapsed)}</td><td>${r.mistakes}</td></tr>`).join('')
 get('empty-message').textContent=data.rows.length?'No finishes match these filters.':'Finish a puzzle to see your first result.'
}
function shift(delta){
 const d=new Date(month)
 month=Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+delta,1)
 selected=null;render()
}
get('back').onclick=()=>shift(-1)
get('forward').onclick=()=>shift(1)
get('today').onclick=()=>{month=monthOf(data.today);selected=data.today;render()}
get('days').onclick=e=>{
 const key=e.target.dataset.day
 if(!key)return
 selected=selected===+key?null:+key;render()
 get('days').querySelector(`[data-day="${key}"]`)?.focus({preventScroll:true})
}
get('older').onclick=()=>{page++;render()}
get('newer').onclick=()=>{page--;render()}
get('filters').onchange=()=>{selected=null;page=0;render()}
get('reset').onclick=()=>{get('filters').reset();page=0;selected=null;render()}
function refresh(){
 const previous=monthOf(data.today)
 data=snapshot()
 if(month===previous)month=monthOf(data.today)
 render()
}
window.addEventListener('storage',e=>{if(watch(e.key))refresh()})
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
setInterval(()=>{if(Math.floor(Date.now()/dayMs)!==data.today)refresh()},1000)
render()
})()
