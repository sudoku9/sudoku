// Regenerated cache key tracks the public HTML and assets.
const version = '99sudoku-2c842a7ee739'
const core = ['/', '/assets/site.css', '/assets/site.js', '/assets/puzzle.js', '/manifest.json', '/favicon.svg']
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
  if(req.method!=='GET'||url.origin!==self.location.origin||url.search)return
  const page=req.mode==='navigate'&&/^\/(?:[a-z-]+\/|sudoku\/[a-z]+\/)?$/.test(url.pathname)
  if(!page&&!core.includes(url.pathname))return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    try{
      const response=await fetch(req)
      if(response.ok&&!response.redirected)await cache.put(req,response.clone()).catch(()=>{})
      return response
    }catch(error){
      const saved=await cache.match(req)
      if(saved)return saved
      throw error
    }
  })())
})
