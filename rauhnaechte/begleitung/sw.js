/* Damit die Rauhnächte auch ohne Netz aufgehen. Seite und Texte zuerst frisch aus dem Netz, Bilder und Töne sofort aus dem Speicher und im Hintergrund erneuert. Adressen mit Schlüssel werden nie gespeichert. */
var LAGER="rauhnaechte-6",KERN=["./","app.js","karten.js","fuerdich.js","rauch.js","app.webmanifest","icons/icon-192.png","fonts/CormorantGaramond-400-normal-latin.woff2","fonts/CormorantGaramond-400-italic-latin.woff2","fonts/Jost-400-normal-latin.woff2","fonts/ReenieBeanie.ttf","papier/zettel-a.webp","papier/zettel-b.webp","papier/zettel-c.webp","papier/papier.webp","papier/holz.webp","papier/schale.webp","papier/schachtel.webp","papier/boden.webp","papier/schoss.webp","papier/karte-mischen.mp3","papier/karte-faecher.mp3","papier/karte-ziehen.mp3","papier/karte-landet.mp3","papier/feuer-streichholz.mp3","papier/feuer-knistern.mp3"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(LAGER).then(function(c){return c.addAll(KERN)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("rauhnaechte-")===0&&n!==LAGER}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
  var q=e.request,u=new URL(q.url);if(q.method!=="GET"||u.origin!==location.origin||u.pathname.indexOf("/musik/")>-1)return;   // Musik streamt direkt, sonst stockt sie auf dem iPhone
  var ziel=q.mode==="navigate"?"./":q;
  function netz(){return fetch(q).then(function(a){if(a.status===200){var d=a.clone();e.waitUntil(caches.open(LAGER).then(function(c){return c.put(ziel,d)}))}return a})}
  if(q.mode==="navigate"||/\.(js|webmanifest)$/.test(u.pathname))e.respondWith(netz().catch(function(){return caches.match(ziel)}));
  else e.respondWith(caches.match(q).then(function(d){var n=netz();if(d){e.waitUntil(n.catch(function(){}));return d}return n}));
});
