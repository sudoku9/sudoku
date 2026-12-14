(() => {
'use strict'
const range=n=>Array.from({length:n},(_,i)=>i), indices=range(81), digits=range(9)
const units=[...digits.map(r=>digits.map(c=>9*r+c)),...digits.map(c=>digits.map(r=>9*r+c)),...digits.map(b=>digits.map(k=>27*Math.floor(b/3)+3*(b%3)+9*Math.floor(k/3)+k%3))]
const groups=indices.map(i=>[Math.floor(i/9),9+i%9,18+3*Math.floor(i/27)+Math.floor(i%9/3)])
const bits=range(512).map(n=>n.toString(2).replace(/0/g,'').length)
// Enumerate up to two completions. A capped search never certifies uniqueness.
function solve(input,limit=300000,allowed=null){
 const a=input.slice(), used=new Uint16Array(27), seen=new Int16Array(243).fill(-1)
 let solutions=0,answer=null,nodes=0,limited=false
 for(const i of indices)if(a[i]){
  const d=a[i]-1
  for(const u of groups[i]){
   if(seen[9*u+d]>=0)return {conflict:[seen[9*u+d],i],solutions:0}
   seen[9*u+d]=i;used[u]|=1<<d
  }
 }
 function visit(){
  if(++nodes>limit){limited=true;return}
  let best=-1,mask=0,total=10
  for(let i=0;i<81;i++)if(!a[i]){
   const g=groups[i],m=511&~(used[g[0]]|used[g[1]]|used[g[2]])&(allowed?allowed(a,i):511)
   if(!m)return
   if(bits[m]<total){best=i;mask=m;total=bits[m];if(total===1)break}
  }
  if(best<0){if(!solutions++)answer=a.slice();return}
  const [r,c,b]=groups[best]
  while(mask&&solutions<2&&!limited){
   const bit=mask&-mask;mask^=bit;a[best]=32-Math.clz32(bit)
   used[r]|=bit;used[c]|=bit;used[b]|=bit;visit()
   used[r]^=bit;used[c]^=bit;used[b]^=bit;a[best]=0
  }
 }
 visit();return {solutions,answer,limited}
}
const techniques=['Naked single','Hidden single','Naked pair','Pointing pair','Hidden pair','X-Wing']
const pos=i=>`R${1+Math.floor(i/9)}C${1+i%9}`
const groupName=u=>['row','column','box'][Math.floor(u/9)]+' '+(u%9+1)
const list=mask=>digits.filter(d=>mask&(1<<d)).map(d=>d+1)
const masks=digits.map(d=>1<<d)
function options(a,removed=[]){
 const used=new Uint16Array(27)
 for(const i of indices)if(a[i])for(const u of groups[i])used[u]|=1<<(a[i]-1)
 return a.map((v,i)=>v?0:511&~(used[groups[i][0]]|used[groups[i][1]]|used[groups[i][2]]|removed[i]))
}
// Placements and eliminations are separate actions. Only applied cuts persist.
function nextStep(a,removed=[]){
 const m=options(a,removed),single=m.findIndex(x=>bits[x]===1)
 if(single>=0){
  const value=list(m[single])[0]
  return {rank:0,i:single,value,text:`Naked single at ${pos(single)}. After exclusions only ${value} remains.`}
 }
 const places=units.map(unit=>masks.map(bit=>unit.filter(i=>m[i]&bit)))
 for(const u of units.keys())for(const d of digits){
  const p=places[u][d]
  if(p.length===1)return {rank:1,i:p[0],value:d+1,text:`Hidden single in ${groupName(u)}. Only ${pos(p[0])} can take ${d+1}. Its candidates are ${list(m[p[0]]).join(', ')}.`}
 }
 function cut(rank,pattern,targets,mask,reason){
  const cuts=targets.filter(i=>m[i]&mask).map(i=>({i,mask:m[i]&mask}))
  if(!cuts.length)return null
  const changes=cuts.map(c=>`${list(c.mask).join('/')} from ${pos(c.i)}`)
  return {rank,pattern,cuts,text:`${techniques[rank]}. ${reason} Remove ${changes.join(', ')}.`}
 }
 for(const [u,unit] of units.entries())for(const i of unit)if(bits[m[i]]===2){
  const j=unit.find(k=>k>i&&m[k]===m[i]);if(j===undefined)continue
  const step=cut(2,[i,j],unit.filter(k=>k!==i&&k!==j),m[i],`${pos(i)} and ${pos(j)} can only hold ${list(m[i]).join(' and ')}, reserving both digits in ${groupName(u)}.`)
  if(step)return step
 }
 for(let u=18;u<27;u++)for(const d of digits){
  const p=places[u][d];if(p.length!==2)continue
  for(const line of groups[p[0]].slice(0,2))if(groups[p[1]].includes(line)){
   const step=cut(3,p,units[line].filter(i=>groups[i][2]!==u),1<<d,`In ${groupName(u)}, ${d+1} fits only ${p.map(pos).join(' and ')}. Both lie in ${groupName(line)}.`)
   if(step)return step
  }
 }
 for(const u of units.keys())for(const d of digits){
  const p=places[u][d];if(p.length!==2)continue
  for(let e=d+1;e<9;e++){
   const q=places[u][e];if(q.length!==2||p[0]!==q[0]||p[1]!==q[1])continue
   const step=cut(4,p,p,511^((1<<d)|(1<<e)),`In ${groupName(u)}, ${d+1} and ${e+1} fit only ${p.map(pos).join(' and ')}. Keep just those two candidates there.`)
   if(step)return step
  }
 }
 for(const axis of [0,1])for(const d of digits)for(let u=9*axis;u<9*axis+8;u++){
  const p=places[u][d];if(p.length!==2)continue
  const cross=p.map(i=>groups[i][1-axis])
  for(let v=u+1;v<9*axis+9;v++){
   const q=places[v][d];if(q.length!==2||q.some((i,k)=>groups[i][1-axis]!==cross[k]))continue
   const corners=p.concat(q),targets=cross.flatMap(w=>places[w][d]).filter(i=>!corners.includes(i))
   const step=cut(5,corners,targets,1<<d,`In ${groupName(u)} and ${groupName(v)}, ${d+1} fits only at ${corners.map(pos).join(', ')}. Opposite corners must take ${d+1}, covering ${cross.map(groupName).join(' and ')}.`)
   if(step)return step
  }
 }
 return null
}
function applyStep(a,removed,step){
 if(step.cuts)for(const {i,mask} of step.cuts)removed[i]|=mask
 else a[step.i]=step.value
}
// Measure the hardest deduction on this deterministic path, without backtracking.
function rate(input){
 const a=input.slice(),removed=new Uint16Array(81),counts=techniques.map(()=>0)
 let rank=-1
 while(a.includes(0)){
  const step=nextStep(a,removed)
  if(!step)return {rank,counts,complete:false}
  counts[step.rank]++;rank=Math.max(rank,step.rank);applyStep(a,removed,step)
 }
 return {rank,counts,complete:true}
}
function randomize(seed){
 let state=2166136261
 for(const ch of String(seed))state=Math.imul(state^ch.charCodeAt(0),16777619)
 const next=()=>{let t=state=(state+0x6d2b79f5)|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296}
 return arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
}
function generate(count,seed){
 const shuffle=randomize(seed), axis=()=>shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(v=>3*g+v))
 const rows=axis(),cols=axis(),map=[0,...shuffle(digits.map(n=>n+1))],transpose=shuffle([false,true])[0]
 const base=Array.from(shuffle(globalThis.ClassicBank)[0],Number), result=solve(base)
 if(result.solutions!==1||result.limited)throw Error('Unverified Sudoku seed')
 const transform=a=>rows.flatMap(r=>cols.map(c=>map[a[transpose?9*c+r:9*r+c]]))
 const puzzle=transform(base),solution=transform(result.answer)
 // Restoring any subset of digits from the only solution preserves uniqueness.
 const blanks=shuffle(indices.filter(i=>!puzzle[i]))
 if(count<81-blanks.length||count>81)throw Error('Unsupported clue count')
 for(const i of blanks.slice(0,count+blanks.length-81))puzzle[i]=solution[i]
 return {puzzle,solution}
}
function rated(count,seed){
 const rank=[41,31,26,24,23,22].indexOf(count)
 const shuffle=randomize('logic-v1:'+seed),bank=shuffle(globalThis.LogicBank.bank[rank])
 const axis=()=>shuffle([0,1,2]).flatMap(g=>shuffle([0,1,2]).map(v=>3*g+v))
 // Reordering equivalent cells can change which elimination is found first.
 for(let k=0;k<=8;k++){
  const base=bank[k%bank.length],rows=axis(),cols=axis(),map=[0,...shuffle(digits.map(n=>n+1))],transpose=shuffle([false,true])[0]
  const puzzle=k===8?Array.from(base,Number):rows.flatMap(r=>cols.map(c=>map[base[transpose?9*c+r:9*r+c]]))
  const rating=rate(puzzle)
  if(!rating.complete||rating.rank!==rank)continue
  const check=solve(puzzle)
  if(check.solutions===1&&!check.limited)return {puzzle,solution:check.answer,rating}
 }
 throw Error('Unverified logic bank')
}
globalThis.ClassicEngine={solve,nextStep,generate,rated,randomize,techniques,options,applyStep,rate,list,pos}
})()
