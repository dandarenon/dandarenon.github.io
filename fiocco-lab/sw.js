const scope=self.registration.scope,root='https://bau-test.85-121-124-14.sslip.io/'
const revision='f344771ba340099645392267e8f215ec74cf504a26e38ef5fbe304643edd3ce0',name='bau-shell-bau-test-'+revision
async function update(){
 const r=await fetch(root,{cache:'no-store',credentials:'omit',redirect:'error'})
 const bytes=await r.arrayBuffer()
 const hash=await crypto.subtle.digest('SHA-256',bytes)
 if(!r.ok||Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')!==revision)throw Error('Versione incompleta')
 await (await caches.open(name)).put(scope,new Response(bytes,{headers:{'Content-Type':'text/html;charset=utf-8'}}))
 await self.skipWaiting()
}
self.oninstall=e=>e.waitUntil(update())
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onmessage=e=>{if(e.data==='version')e.ports[0]?.postMessage(revision.slice(0,12))}
self.onfetch=e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(scope))return
 const path=req.url.slice(scope.length).split('?')[0]
 if(path==='_pass/')return e.respondWith(new Response('<title>Fiocco</title>',{headers:{'Content-Type':'text/html'}}))
 if(req.mode==='navigate')e.respondWith(caches.match(scope,{cacheName:name}).then(r=>r||fetch(req)))
 else if(['180.png','192.png','512.png','app.webmanifest'].includes(path))e.respondWith(caches.match(req).then(r=>r||(path.endsWith('.png')?fetch(root+path,{mode:'no-cors',credentials:'omit'}):fetch(req))))
}
