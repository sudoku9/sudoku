// Regenerated cache key tracks the public HTML and assets.
const version = '99sudoku-88a42fd57a9a'
const core = ['/', '/assets/site.css', '/assets/site.js', '/statistics/', '/assets/statistics.js', '/assets/statistics.css', '/assets/results.js', '/assets/lessons.js', '/assets/lessons.css', '/assets/arrow.js', '/assets/logic-bank.js', '/assets/classic-bank.js', '/assets/classic-engine.js', '/assets/puzzle.js', '/assets/solver.js', '/assets/printable.js', '/assets/killer-engine.js', '/assets/killer.js', '/assets/killer-utils.js', '/assets/checker.js', '/assets/sumoku.js', '/assets/tools.css', '/manifest.json', '/favicon.svg']
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache = await caches.open(version)
  await cache.addAll(core.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event => event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('99sudoku-') && key!==version)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch', event => {
  const req=event.request, url=new URL(req.url)
  if(req.method!=='GET'||url.origin!==self.location.origin)return
  if(url.search&&!(core.includes(url.pathname)&&/^\?v=[0-9a-f]{12}$/.test(url.search)))return
  const page=req.mode==='navigate'&&/^\/(?:[a-z-]+\/){0,2}$/.test(url.pathname)
  if(!page&&!core.includes(url.pathname))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(req)
      if(response.ok&&!response.redirected)await cache.put(req,response.clone()).catch(()=>{})
      return response
    }catch(error){
      const saved=await cache.match(req)||await cache.match(url.pathname)
      if(saved)return saved
      throw error
    }
  })())
})
