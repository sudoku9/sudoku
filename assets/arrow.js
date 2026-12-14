(() => {
'use strict'
const ids=Array.from({length:81},(_,i)=>i), row=i=>Math.floor(i/9),col=i=>i%9
const adjacent=ids.map(i=>ids.filter(j=>Math.abs(row(i)-row(j))+Math.abs(col(i)-col(j))===1))
const counts={41:36,31:32,26:29,24:26,23:24,22:22}
function traces(solution,shuffle){
 const paths=[]
 function walk(path,remaining){
  if(!remaining){if(path.length>=3)paths.push(path);return}
  if(path.length===4)return
  for(const j of adjacent[path.at(-1)])if(!path.includes(j)&&solution[j]<=remaining)walk(path.concat(j),remaining-solution[j])
 }
 for(const i of ids)walk([i],solution[i])
 const used=new Set(),arrows=[]
 for(const path of shuffle(paths)){
  if(path.some(i=>used.has(i)))continue
  arrows.push(path);path.forEach(i=>used.add(i));if(arrows.length===5)break
 }
 return arrows
}
// Exact bounds for one missing shaft digit. Wider bounds with several blanks
// leave every legal assignment in the search, including repeated non-peer digits.
function masks(arrows){
 const lookup=[]
 for(const path of arrows)for(const i of path)lookup[i]=path
 return (a,i)=>{
  const p=lookup[i];if(!p)return 511
  let sum=0,blank=0
  for(let k=1;k<p.length;k++)if(p[k]!==i){if(a[p[k]])sum+=a[p[k]];else blank++}
  let lo,hi
  if(i===p[0]){lo=sum+blank;hi=sum+9*blank}
  else if(!a[p[0]]){lo=1;hi=9-sum-blank}
  else {lo=a[p[0]]-sum-9*blank;hi=a[p[0]]-sum-blank}
  lo=Math.max(1,lo);hi=Math.min(9,hi)
  return hi<lo?0:(1<<hi)-(1<<(lo-1))
 }
}
function attempt(target,seed){
 const {solution}=ClassicEngine.generate(81,seed),shuffle=ClassicEngine.randomize('paths-'+seed)
 const arrows=traces(solution,shuffle);if(arrows.length<5)return null
 const allowed=masks(arrows),digits=shuffle([1,2,3,4,5,6,7,8,9])
 // Omit two full digit classes. Swapping them proves that the arrows are essential.
 const puzzle=solution.map(n=>digits.slice(0,2).includes(n)?0:n)
 for(const path of arrows)if(path.every(i=>puzzle[i]))puzzle[shuffle(path)[0]]=0
 const unique=()=>{const r=ClassicEngine.solve(puzzle,2500,allowed);return !r.limited&&r.solutions===1}
 if(!unique())return null
 let remaining=puzzle.filter(Boolean).length
 for(const i of shuffle(ids))if(puzzle[i]){
  puzzle[i]=0
  if(!unique())puzzle[i]=solution[i]
  else if(--remaining===target)return {solution,puzzle,arrows}
 }
 return null
}
function generate(count,seed){
 const target=counts[count]
 for(let i=0;i<6;i++){
  const game=attempt(target,`arrow-${seed}-${i}`)
  if(game)return game
 }
 // Prevalidated fallback, with seeded symmetry to preserve sums and adjacency.
 const base=attempt(target,'arrow-backup-0'),shuffle=ClassicEngine.randomize(seed)
 if(!base)throw Error('Missing verified fallback')
 const flip=()=>shuffle([true,false])[0],h=flip(),v=flip(),swap=flip()
 const move=i=>{const r=v?8-row(i):row(i),c=h?8-col(i):col(i);return swap?9*c+r:9*r+c}
 const transform=a=>{const out=[];a.forEach((n,i)=>out[move(i)]=n);return out}
 return {solution:transform(base.solution),puzzle:transform(base.puzzle),arrows:base.arrows.map(p=>p.map(move))}
}
const coord=i=>`R${row(i)+1}C${col(i)+1}`
function draw(board,arrows){
 const point=i=>[col(i)*100+50,row(i)*100+50]
 const lines=arrows.map(p=>{
  const [start,next]=p.map(point),end=point(p.at(-1)),prev=point(p.at(-2))
  const from=start.map((x,j)=>x+(next[j]-x)*.415),to=end.map((x,j)=>x+(x-prev[j])*.32)
  const dx=(end[0]-prev[0])/100,dy=(end[1]-prev[1])/100
  return `<g><circle cx="${start[0]}" cy="${start[1]}" r="41"/><polyline points="${[from,...p.slice(1).map(point),to].join(' ')}"/><path d="M${to[0]-18*dx+15*dy} ${to[1]-18*dy-15*dx} L${to.join(' ')} l${-18*dx-15*dy} ${-18*dy+15*dx}"/></g>`
 }).join('')
 board.querySelector('svg')?.remove()
 board.insertAdjacentHTML('beforeend',`<svg class="arrow-lines" viewBox="0 0 900 900" aria-hidden="true">${lines}</svg>`)
 const cells=board.querySelectorAll('.cell')
 for(const cell of cells)delete cell.dataset.arrow
 for(const p of arrows)for(const i of p)cells[i].dataset.arrow=`Circle ${coord(p[0])} equals ${p.slice(1).map(coord).join(' plus ')}`
}
function feedback(board,arrows,a,selected){
 let text='Circle = sum of the digits along its arrow.'
 const lines=board.querySelectorAll('.arrow-lines g')
 arrows.forEach((p,k)=>{
  const active=p.includes(selected),shaft=p.slice(1),sum=shaft.reduce((s,i)=>s+a[i],0),empty=shaft.filter(i=>!a[i]).length
  const bad=sum+empty>(a[p[0]]||9)||(!empty&&a[p[0]]&&sum!==a[p[0]])
  lines[k].classList.toggle('active',active);lines[k].classList.toggle('invalid',Boolean(bad))
  if(active)text=`${coord(p[0])} · ${a[p[0]]||'?'} = ${shaft.map(i=>a[i]||'?').join(' + ')}${bad?' · Check sum':''}`
 })
 document.getElementById('arrow-readout').textContent=text
}
globalThis.ArrowEngine={generate,draw,feedback,attempt}
})()
