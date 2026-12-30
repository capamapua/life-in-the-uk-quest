/* Offline copy of the game. Change V every time any file changes, or phones keep the old version. */
const V='uk-quest-2';
const FILES=['./','style.css','map.js','data1.js','data2.js','data3.js','en.js','es.js','opts1.js','opts2.js','opts3.js','extra.js','i18n.js','sprites.js','game.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const FONTS='https://fonts.googleapis.com/css2?family=Jersey+15&family=Press+Start+2P&family=VT323&display=swap';
const fonts=async c=>{const r=await fetch(FONTS);if(!r.ok)return;const css=await r.clone().text();await c.put(FONTS,r);await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m=>m[1]))};
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(V);await c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));await fonts(c).catch(()=>{});await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('uk-quest-')&&k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith((async()=>{const c=await caches.open(V);
  const hit=await c.match(e.request,{ignoreVary:true})||(e.request.mode==='navigate'&&await c.match('./'));if(hit)return hit;
  const r=await fetch(e.request);if(r.ok&&/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(e.request.url))c.put(e.request,r.clone());return r})())});
