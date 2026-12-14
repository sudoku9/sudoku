(() => {
  const menus = [...document.querySelectorAll('.menu')]
  const close = except => menus.forEach(item => { if(item!==except) item.open=false })
  document.addEventListener('click',event=>close(event.target.closest('.menu')))
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      menus.find(m=>m.open)?.querySelector('summary').focus()
      close()
      document.body.classList.remove('focus-mode')
    }
  })
  const colors=document.querySelectorAll('[data-color]')
  colors.forEach(button=>button.onclick=()=>{
    document.documentElement.style.setProperty('--accent',button.dataset.color)
    colors.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    close()
  })
  document.querySelector('#print-chart')?.addEventListener('click',()=>window.print())
  const expand=document.querySelector('#expand')
  if(expand)expand.onclick=async()=>{
    if(document.fullscreenElement){await document.exitFullscreen();return}
    if(!document.body.classList.contains('focus-mode')&&document.documentElement.requestFullscreen){
      try{await document.documentElement.requestFullscreen();return}catch{}
    }
    document.body.classList.toggle('focus-mode')
  }
  const copy=document.querySelector('#copy')
  if(copy){
    const label=copy.textContent
    copy.onclick=async()=>{
      const url=document.querySelector('[rel=canonical]').href
      try{await navigator.clipboard.writeText(url);copy.textContent=copy.dataset.copied;setTimeout(()=>copy.textContent=label,1800)}
      catch{window.prompt(label,url)}
    }
  }
  if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(console.warn))
})()
