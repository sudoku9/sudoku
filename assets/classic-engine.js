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
function nextStep(a){
 const options=a.map((v,i)=>v?[]:digits.map(d=>d+1).filter(d=>groups[i].every(u=>units[u].every(j=>a[j]!==d))))
 const pos=i=>`R${1+Math.floor(i/9)}C${1+i%9}`
 const single=options.findIndex(o=>o.length===1)
 if(single>=0){
  const value=options[single][0], excluded=digits.map(n=>n+1).filter(d=>d!==value)
  return {i:single,value,text:`Naked single at ${pos(single)}. The row, column and box rule out ${excluded.join(', ')}. Only ${value} remains.`}
 }
 for(const [u,unit] of units.entries())for(let value=1;value<=9;value++){
  const places=unit.filter(i=>options[i].includes(value))
  if(places.length===1){
   const i=places[0],name=['row','column','box'][Math.floor(u/9)]
   return {i,value,text:`Hidden single in ${name} ${1+u%9}. Of the empty cells, only ${pos(i)} can take ${value}. Its candidates are ${options[i].join(', ')}, but ${value} has no other place in this ${name}.`}
  }
 }
 return null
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
globalThis.ClassicEngine={solve,nextStep,generate,randomize}
})()
