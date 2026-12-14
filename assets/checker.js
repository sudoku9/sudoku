(() => {
'use strict'
const grid=document.querySelector('#checker-grid')
if(!grid)return
const cells=[]
for(let r=0;r<9;r++)for(let c=0;c<9;c++){const x=document.createElement('input');x.type='text';x.inputMode='numeric';x.maxLength=1;x.className='solver-cell';x.setAttribute('aria-label',`Row ${r+1}, column ${c+1}`);x.oninput=()=>{x.value=[...x.value].filter(n=>/[1-9]/.test(n)).pop()||'';cells.forEach(cell=>cell.classList.remove('bad'));document.querySelector('#checker-status').textContent=''};cells.push(x);grid.append(x)}
function check(){cells.forEach(x=>x.classList.remove('bad'));const vals=cells.map(x=>Number(x.value)||0),conflicts=new Set();for(let i=0;i<81;i++)if(vals[i])for(let j=i+1;j<81;j++)if(vals[i]===vals[j]){const r=i/9|0,c=i%9,rr=j/9|0,cc=j%9;if(r===rr||c===cc||(r/3|0)===(rr/3|0)&&(c/3|0)===(cc/3|0)){conflicts.add(i);conflicts.add(j)}}conflicts.forEach(i=>cells[i].classList.add('bad'));const text=document.querySelector('#checker-status');text.textContent=conflicts.size?`${conflicts.size} cells conflict with another digit.`:vals.every(Boolean)?'No duplicate digits; the grid is filled.':vals.some(Boolean)?'No duplicates so far. Solvability has not been checked.':'Enter at least one digit to check the grid.';text.className=conflicts.size?'solver-message error':'solver-message success'}
document.querySelector('#checker-form').onsubmit=e=>{e.preventDefault();check()}
document.querySelector('#checker-clear').onclick=()=>{cells.forEach(x=>{x.value='';x.classList.remove('bad')});document.querySelector('#checker-status').textContent='Enter a grid and select Check my grid.'}
document.querySelector('#checker-example').onclick=()=>{const example='530070000600195000098000060800060003400803001700020006060000280000419005000080079';cells.forEach((x,i)=>x.value=example[i]==='0'?'':example[i]);check()}
})()
