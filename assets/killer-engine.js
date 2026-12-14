const KillerEngine=(()=>{
'use strict'
const levels={easy:41,medium:31,hard:26,expert:21,master:16,extreme:11}
const ids=Array.from({length:81},(_,i)=>i),digits=[1,2,3,4,5,6,7,8,9]
const row=i=>Math.floor(i/9),col=i=>i%9,box=i=>Math.floor(i/27)*3+Math.floor(col(i)/3)
const units=[row,col,box].flatMap((fn,k)=>digits.map(n=>({name:['row','column','box'][k]+' '+n,cells:ids.filter(i=>fn(i)===n-1)})))
const peers=ids.map(i=>ids.filter(j=>i!==j&&(row(i)===row(j)||col(i)===col(j)||box(i)===box(j))))
const neighbours=ids.map(i=>ids.filter(j=>Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1))
const maskOf=values=>values.reduce((m,d)=>d?m|(1<<d):m,0)
const sum=values=>values.reduce((a,b)=>a+b,0)
const sets=new Map()
for(let m=2;m<1024;m+=2){
 const a=digits.filter(d=>m&(1<<d)),key=64*a.length+sum(a)
 if(!sets.has(key))sets.set(key,[])
 sets.get(key).push(m)
}
function options(cage,board,omit=-1){
 const used=cage.cells.map(i=>i===omit?0:board[i]).filter(Boolean)
 const left=cage.cells.length-used.length,total=cage.target-sum(used),taken=maskOf(used)
 const combos=(sets.get(64*left+total)||[]).filter(m=>!(m&taken))
 return {used,left,total,mask:combos.reduce((a,b)=>a|b,0)}
}
function allows(puzzle,board,i,n){
 return !peers[i].some(j=>board[j]===n)&&!!(options(puzzle.byCell[i],board,i).mask&(1<<n))
}
const where=i=>`R${row(i)+1}C${col(i)+1}`
const list=mask=>digits.filter(d=>mask&(1<<d)).join(', ')
// Only forced placements. This function deliberately has no access to the answer grid.
function step({cages},board){
 const masks=Array(81).fill(0)
 for(const cage of cages){
  const {used,left,total,mask}=options(cage,board)
  if(!left)continue
  for(const i of cage.cells){
   if(board[i])continue
   const blocked=maskOf(peers[i].map(j=>board[j])),legal=mask&~blocked
   masks[i]=legal
   if(!legal)return null
   if((legal&(legal-1))===0){
    const n=Math.log2(legal)
    if(left===1)return {i,n,rule:'Last cell in a cage',why:used.length?`The cage total is ${cage.target}. Subtract the filled digits: ${cage.target} − ${used.join(' − ')} = ${n}.`:`The cage contains just one cell. Its target is ${n}.`}
    if(((1022&~blocked)&((1022&~blocked)-1))===0)return {i,n,rule:'Only candidate',why:`The row, column and box already contain ${list(blocked)}. Only ${n} remains.`}
    return {i,n,rule:'Cage combinations',why:`The ${left} open cells must total ${total} without repeats. Their possible digits are ${list(mask)}. The row, column or box rules exclude ${list(mask&blocked)}, leaving ${n}.`}
   }
  }
 }
 for(const unit of units)for(const n of digits){
  const places=unit.cells.filter(i=>masks[i]&(1<<n))
  if(places.length===1){const i=places[0];return {i,n,rule:'Hidden single',why:`${unit.name} needs a ${n}. After checking each empty cell against its cage, row, column and box, only ${where(i)} can hold ${n}.`}}
 }
 return null
}
function generate(level,seed){
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const axis=()=>shuffle([0,1,2]).flatMap(b=>shuffle([0,1,2]).map(n=>3*b+n))
 const rows=axis(),cols=axis(),numbers=shuffle([...digits])
 const solution=rows.flatMap(r=>cols.map(c=>numbers[(3*r+Math.floor(r/3)+c)%9]))
 const cageOf=cells=>({cells:cells.sort((a,b)=>a-b),target:sum(cells.map(i=>solution[i]))})
 const remaining=new Set(ids),cages=[]
 while(remaining.size){
  const cells=[shuffle([...remaining])[0]];remaining.delete(cells[0])
  const desired=2+Math.floor(rand()*({easy:2,medium:2,hard:3,expert:3,master:4,extreme:4})[level])
  while(cells.length<desired){
   const adjacent=[...new Set(cells.flatMap(i=>neighbours[i]))].filter(i=>remaining.has(i)&&!cells.some(j=>solution[j]===solution[i]))
   if(!adjacent.length)break
   const next=shuffle(adjacent)[0];remaining.delete(next);cells.push(next)
  }
  cages.push(cageOf(cells))
 }
 const initial=Array(81).fill(0)
 for(const i of shuffle([...ids]).slice(0,levels[level]))initial[i]=solution[i]
 // If deduction stalls, split an unresolved cage at an empty cell. Preserve all connected components.
 // Every split increases the number of cages. Singletons always force their value.
 for(;;){
  const work=initial.slice()
  while(work.includes(0)){
   const move=step({cages},work)
   if(!move)break
   if(move.n!==solution[move.i])throw Error('Invalid deduction')
   work[move.i]=move.n
  }
  if(!work.includes(0))break
  const i=work.indexOf(0),idx=cages.findIndex(c=>c.cells.includes(i))
  const rest=new Set(cages[idx].cells);rest.delete(i)
  if(!rest.size)throw Error('Unresolved singleton')
  const parts=[cageOf([i])]
  while(rest.size){
   const component=[rest.values().next().value];rest.delete(component[0])
   for(const j of component)for(const k of neighbours[j])if(rest.delete(k))component.push(k)
   parts.push(cageOf(component))
  }
  cages.splice(idx,1,...parts)
 }
 const byCell=[];for(const c of cages)for(const i of c.cells)byCell[i]=c
 return {initial,solution,cages,byCell}
}
return {levels,generate,step,allows,where}
})()
if(typeof module!=='undefined')module.exports=KillerEngine
