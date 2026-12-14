(() => {
'use strict'
const root=document.querySelector('#killer-calc')
if(!root)return
const get=id=>root.querySelector('#'+id)
const size=get('cage-size'),target=get('cage-target'),exclude=get('cage-exclude'),list=get('cage-combos'),status=get('cage-status')
// Each mask represents one unordered subset of the digits 1–9.
const sets=Array.from({length:511},(_,mask)=>[1,2,3,4,5,6,7,8,9].filter(d=>(mask+1)&(1<<(d-1))))
const sum=a=>a.reduce((x,y)=>x+y,0)
function draw(){
  const total=Number(target.value),n=Number(size.value)
  list.replaceChildren()
  if(!Number.isInteger(total)||total<1||total>45){status.textContent='Enter a whole number from 1 to 45.';return}
  if(/[^1-9 ,]/.test(exclude.value)){status.textContent='Only digits 1–9, spaces and commas can be used for exclusions.';return}
  const found=sets.filter(a=>a.length===n&&sum(a)===total&&!a.some(d=>exclude.value.includes(d))).sort((a,b)=>a.join('').localeCompare(b.join('')))
  status.textContent=`${n} ${n===1?'cell':'cells'} · total ${total}${exclude.value?' · excluding '+exclude.value:''} · `+(found.length?`${found.length} combination${found.length===1?'':'s'}`:'No combination fits.')
  for(const nums of found){const item=document.createElement('li');item.textContent=nums.join(' + ')+' = '+total;list.append(item)}
}
get('cage-example').onclick=()=>{size.value='3';target.value='15';exclude.value='';draw()}
get('cage-clear').onclick=()=>{exclude.value='';draw()}
get('cage-form').onsubmit=e=>{e.preventDefault();draw()}
size.onchange=target.oninput=exclude.oninput=draw
get('print-combos').onclick=()=>window.print()
draw()
})()
