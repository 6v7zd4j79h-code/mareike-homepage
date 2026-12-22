(function(){
"use strict";
var RECHNER=/^(localhost|127\.0\.0\.1)$/.test(location.hostname), ECHT=RECHNER&&location.port==="8790";   // 8790: Test mit nachgestelltem Dienst (outputs/rauhnaechte/probe/dienst.mjs)
var DIENST=ECHT?"/rauhnacht":"https://rooted-tarot.rooted-tarot.workers.dev/rauhnacht";
var LOKAL=RECHNER&&!ECHT;
var MONATE=["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"];
var ZAHL=["Erste","Zweite","Dritte","Vierte","Fünfte","Sechste","Siebte","Achte","Neunte","Zehnte","Elfte","Zwölfte"];
var $=function(i){return document.getElementById(i)}, ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches;
var frage=new URLSearchParams(location.search), PROBE=LOKAL&&frage.has("probe"), FALLEN=LOKAL&&frage.has("fallen"), KEY=PROBE?"rauhnaechte-probe"+(/^(2|kauf)$/.test(frage.get("probe"))?"-"+frage.get("probe"):""):"rauhnaechte-2026";
var S, offen=0, nacht=0, tagNr=0, FREI=false;   // tagNr: der wievielte Tag seit Heiligabend, läuft nach dem 6. Januar weiter. FREI: Mareikes Vorschau ohne Tagesgrenze
   // offen: 0 = noch nicht, 1..12 = Nächte, 13 = 6. Januar

function zufall(n){var a=new Uint32Array(1),g=Math.floor(4294967296/n)*n;do{crypto.getRandomValues(a)}while(a[0]>=g);return a[0]%n}
function mischen(a){for(var i=a.length-1;i>0;i--){var j=zufall(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function laden(){try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!S)S={wuensche:Array(13).fill(""),gefaltet:false,naechte:{}}}
function sichern(text){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){return false}vormerken(text);return true}

/* ---- Auf allen Geräten: verschlüsselt beim Dienst ablegen. SK ist der Schlüssel der Frau, V die letzte bekannte Fassung, OFFEN: hier liegt etwas, das noch nicht oben ist ---- */
var SK="", V=0, OFFEN=false, uhr=0, laeuft=false;
function merkeStand(){try{localStorage.setItem(KEY+"-v",JSON.stringify([V,OFFEN]))}catch(e){}}
function schloss(){return crypto.subtle.digest("SHA-256",new TextEncoder().encode("rauhnaechte|"+SK)).then(function(b){return crypto.subtle.importKey("raw",b,"AES-GCM",false,["encrypt","decrypt"])})}
async function zu(o){var iv=crypto.getRandomValues(new Uint8Array(12)),b=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},await schloss(),new TextEncoder().encode(JSON.stringify(o)))),s="";[iv,b].forEach(function(t){t.forEach(function(x){s+=String.fromCharCode(x)})});return btoa(s)}
async function auf(d){var b=Uint8Array.from(atob(d),function(c){return c.charCodeAt(0)});var o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},await schloss(),b.slice(12))));if(!o||!Array.isArray(o.wuensche)||!o.naechte)throw 0;return o}
function weit(s){var n=(s.gefaltet?100:0)+(s.letzter?1000:0);Object.keys(s.naechte).forEach(function(i){var a=s.naechte[i];n+=(a.verbrannt?1:0)+(a.karte?1:0)});return n}
/* Getipptes wartet, bis sie eine Weile nichts mehr schreibt. Feuer, Karte und Falten gehen gleich raus */
function vormerken(text){if(!SK)return;OFFEN=true;merkeStand();clearTimeout(uhr);uhr=setTimeout(hochladen,text?25000:1500)}
async function uebernehmen(j){var o=await auf(j.d);S=o;V=j.v;OFFEN=false;localStorage.setItem(KEY,JSON.stringify(S));merkeStand()}
async function hochladen(){
  clearTimeout(uhr);if(!SK||!OFFEN)return;if(laeuft){uhr=setTimeout(hochladen,1500);return}laeuft=true;
  try{OFFEN=false;var d=await zu(S),r=await fetch(DIENST+"/daten",{method:"POST",headers:{"Content-Type":"application/json"},keepalive:d.length<60000,body:JSON.stringify({k:SK,basis:V,d:d})}),j=await r.json();
    if(r.status===409&&j.d){var o=await auf(j.d);if(weit(o)>=weit(S)){await uebernehmen(j);location.reload();return}V=j.v;OFFEN=true;uhr=setTimeout(hochladen,1500)}
    else if(r.ok)V=j.v;else{OFFEN=true;uhr=setTimeout(hochladen,60000)}}
  catch(e){OFFEN=true;uhr=setTimeout(hochladen,60000)}
  laeuft=false;merkeStand()}
/* true, wenn von einem anderen Gerät etwas Neueres da war */
async function herunterladen(){
  var r=await fetch(DIENST+"/daten?k="+encodeURIComponent(SK),{cache:"no-store"});if(!r.ok)throw 0;var j=await r.json();
  if(j.d&&j.v>V){if(OFFEN&&weit(S)>weit(await auf(j.d))){V=j.v;hochladen();return false}await uebernehmen(j);return true}
  if(OFFEN||!j.d&&(S.gefaltet||S.wuensche.join("").trim())){OFFEN=true;hochladen()}return false}
function karte(id){return KARTEN.filter(function(k){return k.id===id})[0]}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function knopf(t,f,still){var b=el("button","knopf"+(still?" still":""),t);b.type="button";b.onclick=f;return b}
function warte(ms){return new Promise(function(r){setTimeout(r,ruhig?Math.min(ms,60):ms)})}
function hin(e){var b=e.getBoundingClientRect();window.licht&&licht(b.left+b.width/2,b.top+b.height/2)}
function datum(n){var d=new Date(2026,11,24+n);return d.getDate()+". "+MONATE[d.getMonth()]}

/* Welche Nacht ist dran, nach deutscher Uhrzeit */
function nachDatum(j,m,d){return Math.max(0,Math.round((Date.UTC(j,m-1,d)-Date.UTC(2026,11,24))/864e5))}
function stufe(n){return Math.max(0,Math.min(13,n))}
function heute(){var t={};new Intl.DateTimeFormat("de-DE",{timeZone:"Europe/Berlin",year:"numeric",month:"numeric",day:"numeric"}).formatToParts(new Date()).forEach(function(p){t[p.type]=+p.value});return nachDatum(t.year,t.month,t.day)}

var RUECK='<svg viewBox="0 0 200 324" width="100%" height="100%" aria-hidden="true"><rect width="200" height="324" fill="#0F262B"/><circle cx="100" cy="162" r="92" fill="url(#gl)" opacity=".75"/><g fill="none" stroke="#F0CB8C" stroke-width=".9" opacity=".8"><rect x="9" y="9" width="182" height="306" rx="8"/><circle cx="100" cy="162" r="70"/><circle cx="100" cy="162" r="54"/>'+Array.from({length:12},function(_,i){return '<g transform="rotate('+i*30+' 100 162)"><path d="M100 78v14"/><circle cx="100" cy="100" r="5"/><path d="M100 108q9 24 0 46q-9-22 0-46"/></g>'}).join("")+'</g><circle cx="100" cy="162" r="6" fill="#FFF0CF"/></svg>';
document.body.insertAdjacentHTML("beforeend",'<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="gl"><stop offset="0" stop-color="#F6D79C"/><stop offset=".25" stop-color="#D9A45C" stop-opacity=".55"/><stop offset="1" stop-color="#16343A" stop-opacity="0"/></radialGradient></defs></svg>');
function vorn(k){return (k.bild?'<img src="karten/'+k.id+'.jpg" alt="">':'<span class="ohne">'+RUECK+'</span>')+'<span class="name"><small>'+k.num+'</small>'+k.name+'</span>'}
function karteEl(k){var b=el("button","karte");b.type="button";b.setAttribute("aria-label","Verdeckte Karte");b.innerHTML='<span class="innen"><span class="seite">'+RUECK+'</span><span class="seite vorn">'+(k?vorn(k):"")+'</span></span>';return b}
function lage(b,x,y,w){b.style.setProperty("--x",x+"px");b.style.setProperty("--y",y+"px");b.style.setProperty("--w",w+"deg")}

/* ---- Papier: gerissene Kanten, gefaltete Zettel, Rascheln (nur nach einem Klick) ---- */
/* Eine Risskante: grobe Welle plus feine Fransen. Zwei Nachbarzettel teilen sich dieselbe Kante, wie aus einem Blatt gerissen. */
function kante(n,hub){var a=[0,1,2,3].map(function(){return Math.random()*6.28}),z=0,p=[];for(var i=0;i<=n;i++){var u=i/n;z=z*.55+(Math.random()-.5)*hub*.55;p.push(hub*(.5*Math.sin(u*5+a[0])+.32*Math.sin(u*13+a[1])+.2*Math.sin(u*31+a[2]))+z)}return p}
function riss(b,oben,unten,lage){
  var N=70,M=44,l=kante(M,4),r=kante(M,4),i;oben=oben||kante(N,6);unten=unten||kante(N,6);
  function form(o,s,u){                                       // o,s,u: wie weit die Papierhaut hinter der hellen Faserkante zurückliegt
    var X=function(i){var u=i/N;return "calc("+(u*100).toFixed(2)+"% + "+((1-u)*(5+l[0])-u*(5+r[0])).toFixed(1)+"px)"},p=[],q=function(m){return m?m*(.25+Math.random()):0};
    for(i=0;i<=N;i++)p.push(X(i)+" "+(9+oben[i]+q(o)).toFixed(1)+"px");
    for(i=1;i<M;i++)p.push("calc(100% - "+(5+r[i]+q(s)).toFixed(1)+"px) "+(i/M*100).toFixed(2)+"%");
    for(i=N;i>=0;i--)p.push(X(i)+" calc(100% - "+(9-unten[i]+q(u)).toFixed(1)+"px)");
    for(i=M-1;i>0;i--)p.push((5+l[i]+q(s)).toFixed(1)+"px "+(i/M*100).toFixed(2)+"%");
    return "polygon("+p.join(",")+")"}
  b.style.setProperty("--faser",form(0,0,0));b.style.setProperty("--riss",form(1.2,2.6,4.6));b.style.setProperty("--py",(lage==null?zufall(101):lage)+"%")}
function zettelBild(b){b.style.setProperty("--z","url(papier/zettel-"+"abc"[zufall(3)]+".webp)");b.style.setProperty("--r",(zufall(41)-20)+(zufall(2)?180:0)+"deg")}
var rc,proben=[];
function rascheln(laut,welche){
  if(!rc){try{rc=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    proben=[1,2,3].map(function(i){return fetch("papier/rascheln-"+i+".mp3").then(function(r){return r.arrayBuffer()}).then(function(a){return rc.decodeAudioData(a)})})}
  rc.resume();proben[welche==null?zufall(3):welche].then(function(b){var q=rc.createBufferSource(),g=rc.createGain();q.buffer=b;q.playbackRate.value=.85+Math.random()*.3;g.gain.value=laut;q.connect(g);g.connect(rc.destination);q.start()}).catch(function(){})}
function bewege(e,k,ms,kurve){return ruhig?Promise.resolve():e.animate(k,{duration:ms,easing:kurve||"cubic-bezier(.45,.05,.3,1)",fill:"forwards"}).finished}
function klapper(f,B,H){
  function pap(x,y,t){var p=el("div","pap",t);if(t&&t.length>60)p.classList.add("lang");p.style.cssText="width:"+B+"px;height:"+H+"px;left:"+x+"px;top:"+y+"px";return p}
  function klappe(x,y,b,h,um,ur,vorn,hinten){var k=el("div","klappe"),a=el("i"),c=el("i");k.style.cssText="left:"+x+"px;top:"+y+"px;width:"+b+"px;height:"+h+"px;transform-origin:"+ur+";--um:"+um;a.append(vorn);c.append(hinten);k.append(a,c);f.append(k);return k}
  return {pap:pap,klappe:klappe}}
/* Der dreizehnte Wunsch geht auf: dieselben Falze rückwärts, erst zur Seite, dann nach unten */
async function entfalten(z,text){
  var B=Math.min(330,z.clientWidth-24),H=150,f=el("div","falt"),K=klapper(f,B,H),kurz=text.length>150?text.slice(0,150).replace(/\s+\S*$/,"")+" …":text;
  f.style.cssText="top:5rem;margin-left:"+-B/2+"px;width:"+B+"px;height:"+H+"px";riss(f);
  K.klappe(0,0,B/2,H/2,"rotateY(180deg)","100% 50%",K.pap(0,0),K.pap(0,0));
  var r=K.klappe(B/2,0,B/2,H/2,"rotateY(180deg)","0 50%",K.pap(-B/2,0),K.pap(0,-H/2));r.style.transform="rotateY(-179.9deg)";
  z.append(f);await bewege(f,[{opacity:0,transform:"translate("+B/4+"px,"+H/4+"px) scale(.86) rotate(-5deg)"},{opacity:1,transform:"translate("+B/4+"px,"+H/4+"px) scale(1) rotate(0)"}],900,"ease-out");
  await warte(700);rascheln(.5,0);bewege(f,[{transform:"translate("+B/4+"px,"+H/4+"px)"},{transform:"translate(0,"+H/4+"px)"}],1500);
  await bewege(r,[{transform:"rotateY(-179.9deg)"},{transform:"rotateY(0)"}],1500);r.style.transform="none";await warte(500);
  f.textContent="";riss(f);K.klappe(0,0,B,H/2,"rotateX(180deg)","50% 100%",K.pap(0,0,kurz),K.pap(0,0));
  var u=K.klappe(0,H/2,B,H/2,"rotateX(180deg)","50% 0",K.pap(0,-H/2,kurz),K.pap(0,0));u.style.transform="rotateX(179.9deg)";
  rascheln(.6,1);bewege(f,[{transform:"translate(0,"+H/4+"px)"},{transform:"translate(0,0)"}],1900);z.classList.add("licht");
  await bewege(u,[{transform:"rotateX(179.9deg)"},{transform:"rotateX(0)"}],1900);u.style.transform="none";await warte(1100);
  await bewege(f,[{opacity:1,transform:"scale(1)"},{opacity:0,transform:"scale(1.12)"}],700,"ease-in")}
async function einenFalten(z,text,i,ms){
  var B=Math.min(330,z.clientWidth-24),H=132,f=el("div","falt");riss(f);text=text.length>150?text.slice(0,150).replace(/\s+\S*$/,"")+" …":text;f.style.marginLeft=-B/2+"px";f.style.width=B+"px";f.style.height=H+"px";z.append(f);
  var K=klapper(f,B,H),pap=K.pap,klappe=K.klappe;
  klappe(0,0,B,H/2,"rotateX(180deg)","50% 100%",pap(0,0,text),pap(0,0));
  var u=klappe(0,H/2,B,H/2,"rotateX(180deg)","50% 0",pap(0,-H/2,text),pap(0,0));
  await bewege(f,[{opacity:0,transform:"translateY(-46px) rotate(-2deg)"},{opacity:1,transform:"translateY(0) rotate(0)"}],ms*.5,"ease-out");await warte(i<2?750:140);
  rascheln(.5,i%2);
  await bewege(u,[{transform:"rotateX(0)"},{transform:"rotateX(179.9deg)"}],ms);
  f.textContent="";                                          // Rückseite oben, Schrift ist innen
  klappe(0,0,B/2,H/2,"rotateY(180deg)","100% 50%",pap(0,0),pap(0,0));
  var r=klappe(B/2,0,B/2,H/2,"rotateY(180deg)","0 50%",pap(-B/2,0),pap(0,-H/2));
  rascheln(.35,(i+1)%2);
  await bewege(r,[{transform:"rotateY(0)"},{transform:"rotateY(-179.9deg)"}],ms);
  var p=el("div","packen");zettelBild(p);z.append(p);
  var x=zufall(Math.max(80,Math.min(300,z.clientWidth-150)))-Math.min(150,(z.clientWidth-150)/2),y=300+zufall(70),w=p.style.getPropertyValue("--r");
  f.remove();setTimeout(function(){rascheln(.3,2)},ms*.75);
  var von={transform:"translate("+(-B/4)+"px,106px) rotate(0)"},nach={transform:"translate("+x+"px,"+y+"px) rotate("+w+")"};
  p.style.transform=nach.transform;bewege(p,[von,nach],ms*1.1,"cubic-bezier(.5,0,.7,1)");return p}
async function allesFalten(texte){
  var z=$("falz"),P=[];z.textContent="";$("anfang").hidden=true;$("falten-buehne").hidden=false;scrollTo(0,0);hin(z);
  for(var i=0;i<texte.length;i++)P.push(await einenFalten(z,texte[i],i,i<2?620:300));
  $("falttext").textContent="Jetzt werden sie gemischt.";await warte(500);
  for(var r=0;r<3;r++){rascheln(.5,r%2);P.forEach(function(p){var n="translate("+(zufall(240)-120)+"px,"+(290+zufall(90))+"px) rotate("+zufall(360)+"deg)";bewege(p,[{transform:getComputedStyle(p).transform},{transform:n}],520);p.style.zIndex=zufall(20)});await warte(560)}
  await warte(500);$("falten-buehne").hidden=true;z.textContent=""}

/* ---- Wünsche ---- */
function anfang(){
  $("anfang").hidden=false;var f=$("wuensche");f.textContent="";
  var K=S.wuensche.map(function(){return kante(70,7)});K.push(kante(70,7));
  S.wuensche.forEach(function(w,i){
    var z=el("div","wunsch blatt"),l=el("label",null,i+1),e=el("textarea");e.rows=1;e.id="w"+i;l.htmlFor=e.id;e.value=w;e.maxLength=20000;e.autocomplete="off";
    if(i===0)e.placeholder="Ich wünsche mir …";
    function hoch(){e.style.height="auto";e.style.height=e.scrollHeight+"px"}
    e.oninput=function(){S.wuensche[i]=e.value;hoch();sichern(true)};e.onfocus=function(){hin(e)};z.style.setProperty("--r",(zufall(11)-5)/10+"deg");z.style.left=zufall(13)-6+"px";riss(z,K[i],K[i+1],i/12*100);z.onpointerdown=function(){rascheln(.18,0)};
    z.append(l,e);f.append(z);hoch();document.fonts&&document.fonts.load("20px Hand").then(hoch)});
  f.onsubmit=function(e){e.preventDefault()};
  $("falten").onclick=async function(){
    var leer=S.wuensche.filter(function(w){return !w.trim()}).length;
    if(leer){$("fehlt").textContent=leer===1?"Ein Wunsch fehlt noch.":"Es fehlen noch "+leer+" Wünsche. Lass dir Zeit, was da steht, bleibt gespeichert.";return}
    var texte=S.wuensche.slice();S.wuensche=mischen(S.wuensche.map(function(w){return w.trim()}));S.gefaltet=true;
    if(!sichern()){S.gefaltet=false;$("fehlt").textContent="Dein Browser kann gerade nichts speichern, vielleicht bist du im privaten Modus. Öffne deinen Link bitte in einem normalen Fenster.";return}
    await allesFalten(texte);if(PROBE){S.tag=offen=Math.max(1,offen);S.nr=tagNr=Math.max(1,tagNr);sichern()}abend(naechste());appKnopf();scrollTo(0,0)}
}

/* ---- Der Lichtweg ---- */
function fertig(n){var a=S.naechte[n];return !!(a&&a.karte)}
/* Jeden Tag geht nur ein Wunsch ins Feuer (vt) und nur eine Karte kommt dazu (kt). Verpasstes holt sie an den Tagen danach nach */
function heuteSchon(was){if(FREI)return 0;for(var n=1;n<13;n++)if(S.naechte[n]&&S.naechte[n][was]===tagNr)return n;return 0}
function dran(n){var a=S.naechte[n]||{};return !a.verbrannt?!heuteSchon("vt"):!!a.karte||!heuteSchon("kt")}
function naechste(){for(var n=1;n<=Math.min(offen,12);n++)if(!fertig(n))return dran(n)?n:heuteSchon("kt")||n;return offen>=13?13:Math.min(offen,12)}
function alleFertig(){for(var n=1;n<13;n++)if(!fertig(n))return false;return true}
function pause(s,karteFehlt){
  var h=heuteSchon("kt");s.append(el("h2",null,"Für heute ist es genug"),el("p",null,karteFehlt?"Dein Wunsch ist auf dem Weg, und eine Karte hast du heute schon gezogen. Die Karte zu dieser Nacht wartet morgen auf dich.":"Jeden Tag geht nur ein Wunsch ins Feuer. Lass den von heute in Ruhe ziehen und komm morgen wieder."));
  if(h)s.append(knopf("Karte von heute lesen",function(){abend(h)},true))}
function weg(){
  var P=[];for(var i=0;i<13;i++)P.push([25+i*49,110+Math.sin(i*.95)*52]);
  var d="M"+P.map(function(p,i){if(!i)return p.join(" ");var q=P[i-1],m=(q[0]+p[0])/2;return "C"+m+" "+q[1]+" "+m+" "+p[1]+" "+p[0]+" "+p[1]}).join(" ");
  var h='<path d="'+d+'" fill="none" stroke="#5E8583" stroke-width="1.5" stroke-dasharray="2 7"/>';
  P.forEach(function(p,i){var n=i+1,auf=n<=offen,f=n===13?!!S.letzter:fertig(n),akt=n===nacht;
    h+='<g '+(auf?'role="button" tabindex="0" data-n="'+n+'" aria-label="'+(n===13?"6. Januar":ZAHL[i]+" Nacht, "+datum(n))+(f?", erledigt":"")+'"':'opacity=".45"')+'><circle cx="'+p[0]+'" cy="'+p[1]+'" r="22" fill="transparent"/>'+
    (f||akt?'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(akt?30:20)+'" fill="url(#gl)"/>':'')+
    '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(n===13?9:6)+'" fill="'+(f?"#F0CB8C":"#142C30")+'" stroke="#F0CB8C" stroke-width="'+(akt?2.5:1)+'"/><text x="'+p[0]+'" y="'+(p[1]+36)+'">'+(n===13?"6.1.":n<8?(24+n)+".":(n-7)+".")+'</text></g>'});
  $("weg").innerHTML=h;
  $("weg").querySelectorAll("[data-n]").forEach(function(g){g.onclick=function(){abend(+g.dataset.n)};g.onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();abend(+g.dataset.n)}}});
}

function kopf(t,g,u){var h=$("titel");h.textContent=t+" ";h.append(el("em",null,g));$("unter").textContent=u}
function abend(n){
  nacht=n;beiLegung=false;liedWechsel();$("abend").hidden=false;var s=$("schritt");s.textContent="";weg();jahr();
  if(!n){kopf("Deine Wünsche","sind gefaltet","Am 25. Dezember geht es los. Dann gibst du den ersten Wunsch ins Feuer und ziehst deine Karte für den Januar.");var zz=el("div","zettel");S.wuensche.forEach(function(){var i=el("i");zettelBild(i);zz.append(i)});s.append(zz);return}
  if(n===13)return schluss(s);
  var a=S.naechte[n]||{};
  kopf(ZAHL[n-1]+" Nacht,",MONATE[n-1],datum(n));
  if(!dran(n))pause(s,a.verbrannt);else if(!a.verbrannt)feuerSchritt(s,n);else if(!a.karte)kartenSchritt(s,n);else zeigen(s,n);
}

/* ---- Feuer ---- */
function feuerSchritt(s,n){
  s.append(el("h2",null,"Gib einen Wunsch ins Feuer"),el("p",null,"Nimm den Zettel, zu dem deine Hand will. Aufgemacht wird er nicht."));
  var z=el("div","zettel");
  S.wuensche.forEach(function(_,i){var b=el("button");b.type="button";b.setAttribute("aria-label","Gefalteter Zettel "+(i+1));zettelBild(b);
    b.onmouseenter=function(){hin(b)};
    b.onclick=async function(){
      if(z.dataset.zu||heuteSchon("vt"))return;z.dataset.zu=1;rascheln(.6,1);
      var bild=b.style.getPropertyValue("--z").replace(/^url\(|\)$/g,"");
      z.remove();s.textContent="";
      var h=el("h2",null,"Zünd ihn an"),p=el("p",null,"Nimm das Streichholz und zieh es zügig über die Reibfläche."),c=el("canvas"),kn=el("div");
      c.id="feuer";c.setAttribute("role","img");c.setAttribute("aria-label","Dein gefalteter Zettel und ein Streichholz");s.append(h,p,c,kn);hin(c);
      await brennen(c,bild,kn,p,function(){
        S.wuensche.splice(i,1);mischen(S.wuensche);S.naechte[n]={verbrannt:true,vt:tagNr};sichern();   // erst jetzt, und der Text ist damit wirklich weg
        h.textContent="Lass ihn gehen";p.textContent="";kn.textContent=""});
      p.textContent="Ein Wunsch ist auf dem Weg. Um den musst du dich nicht mehr kümmern.";kn.append(knopf("Weiter zu deiner Karte",function(){abend(n)}))};
    z.append(b)});
  s.append(z);
}
/* Erst liegt ein Streichholz da, sie zündet es an und führt die Flamme zum Zettel, dann brennt er von dieser Stelle aus. */
function brennen(c,bildUrl,kn,p0,entzuendet){return new Promise(function(fertig){
  var g=c.getContext("2d"),W=480,H=560,PA=document.createElement("canvas"),q0=PA.getContext("2d"),SL=new Image(),FA=1500,FD=850,fertigGemeldet=false,T=[],L=120,R=360,O=70,U=240,Z=new Image(),D=ruhig?900:10500,st=(R-L)/24;
  var hx=404,hy=330,zx=hx,zy=hy,an=0,halt=0,HO=new Image(),SC=new Image(),SX=70,SY=430,SB=300,SH=118,reib=0,zieht=null,schab=null,dreh=.42,kontakt=false,letzt=0,x0=240,t0=0,alt=performance.now(),ph=[],selbst=false;c.width=PA.width=960;c.height=PA.height=1120;g.scale(2,2);q0.scale(2,2);SL.src="papier/schale.webp";Z.src=bildUrl;HO.src="papier/holz.webp";SC.src="papier/schachtel.webp";for(var i=0;i<=24;i++)ph.push(Math.random()*6.28);
  function anreissen(){if(an)return;an=performance.now();try{streichholz();kprobe(rc,"knistern","feuer-")}catch(e){}if(navigator.vibrate)try{navigator.vibrate([18,30,60])}catch(e){}
    p0.textContent="Jetzt halt die Flamme unten an den Zettel. Danach fällt er in die Schale.";kn.textContent="";kn.append(knopf("An den Zettel halten",function(){selbst=true;zx=250;zy=U-4},true))}
  function ort(e){var b=c.getBoundingClientRect();return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
  function aufReibe(x,y){return x>SX+14&&x<SX+SB-14&&y>SY+6&&y<SY+SH-14}
  c.onpointerdown=function(e){if(t0||selbst)return;var o=ort(e);
    if(!an&&Math.hypot(o[0]-hx,o[1]-hy)>70&&!(o[0]>hx-110&&o[0]<hx+30&&o[1]>hy-20&&o[1]<hy+190))return;       // Kopf oder Holz greifen
    e.preventDefault();try{c.setPointerCapture(e.pointerId)}catch(x){}zieht={dx:hx-o[0],dy:hy-o[1],x:hx,y:hy,t:performance.now()};if(!an&&!schab)try{schab=schaben();kprobe(rc,"streichholz","feuer-");kprobe(rc,"knistern","feuer-")}catch(x){}};
  c.onpointermove=function(e){if(!zieht||t0||selbst)return;var o=ort(e),n=performance.now();zx=Math.max(an?112:84,Math.min(an?430:462,o[0]+zieht.dx));zy=Math.max(an?U-46:SY-190,Math.min(an?440:SY+SH-10,o[1]+zieht.dy));
    if(!an){var w=Math.hypot(zx-zieht.x,zy-zieht.y),v=w/Math.max(4,n-zieht.t),auf=aufReibe(zx,zy);                // Druck und Tempo zählen, nicht das Antippen
      if(auf&&w){reib=Math.max(0,reib-(n-letzt)*.04)+(v>.22?w:w*.12);letzt=n;if(schab)schab(Math.min(1,v/1.3));if(navigator.vibrate&&v>.3)try{navigator.vibrate(8)}catch(x){}
        for(var q=0;q<Math.min(5,v*3);q++)funke(zx,zy,(Math.random()-.5)*4-(zx-zieht.x)*.05,-Math.random()*2.6,.45+Math.random()*.3,1.8);
        kontakt=true;if(reib>85)anreissen()}else if(schab)schab(0);
      zieht.x=zx;zieht.y=zy;zieht.t=n}};
  c.onpointerup=c.onpointercancel=function(){if(!an&&zieht){if(schab)schab(0);if(kontakt)p0.textContent="Fast. Zieh noch mal, ein bisschen schneller und mit Schwung.";reib=0;kontakt=false;zx=404;zy=330}zieht=null};
  kn.append(knopf("Zünd es für mich an",function(){hx=zx=SX+SB-50;hy=zy=SY+40;anreissen();zy=SY-60},true));
  function funke(x,y,vx,vy,l,r){T.push([x,y,vx,vy,l,r])}
  /* Der brennende Zettel löst sich, taumelt in die Schale und verglüht dort. Liefert Mitte, Drehung, Größe */
  function lage(ms){var f=ruhig?1:Math.max(0,Math.min(1,(ms-FA)/FD)),e=f*f,n=Math.max(0,ms-FA-FD);
    return {x:240+Math.sin(f*3.14)*16,y:155+e*(214+Math.min(18,n/400))-(f<1?0:15*Math.exp(-n/150)*Math.abs(Math.sin(n/95))),r:Math.sin(f*2.6)*.35+f*.24+(f<1?0:.07*Math.exp(-n/260)*Math.sin(n/80)),s:1-.42*f,k:1-(f<1?.42*Math.pow(Math.sin(f*6.6),2):.12+.12*Math.exp(-n/120)),f:f,n:n}}
  function auf(x,y,m){var a=(x-240)*m.s,b=(y-155)*m.s*m.k,k=Math.cos(m.r),s=Math.sin(m.r);return [m.x+a*k-b*s,m.y+a*s+b*k]}
/* Flammen aus Rauschen, klein gerechnet und weich vergrößert. Dieselbe Rechnung wie auf der Verkaufsseite */
  var FL=document.createElement("canvas"),FB=64,FH=88,RN=[];FL.width=FB;FL.height=FH;var fc=FL.getContext("2d",{willReadFrequently:true}),fd=fc.createImageData(FB,FH);for(var i0=0;i0<4096;i0++)RN.push(Math.random());
  function rn(x,y){var a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);var A=(b&63)*64,B=(b+1&63)*64,c0=a&63,c1=a+1&63;return (RN[A+c0]*(1-u)+RN[A+c1]*u)*(1-v)+(RN[B+c0]*(1-u)+RN[B+c1]*u)*v}
  function flammeRechnen(t){var z=t/1000,D=fd.data,n=0;for(var j=0;j<FH;j++){var y=(1-j/FH)*1.25;for(var i=0;i<FB;i++,n+=4){var x=(i/FB-.5)*2.3,s=1-x*x*(1+1.6*y+Math.max(0,.2-y)*22),a=0;
      if(s>0){var w=rn(x*2.3+20,y*2.3-z*2.1+4000)*.62+rn(x*5+9,y*4.4-z*3.4+4000)*.36+rn(x*10+3,y*8-z*5+4000)*.17;a=Math.max(0,Math.min(1,s*1.2+w*1.5-1.25-y*1.15))*Math.min(1,y*9)}
      var h=Math.min(1,a*2.1),h2=Math.max(0,a*2-.75);D[n]=236+19*h;D[n+1]=74+118*h+50*Math.min(1,h2);D[n+2]=16+50*h+130*Math.min(1,h2);D[n+3]=255*Math.min(1,a*3.4)}}fc.putImageData(fd,0,0)}
  function flamme(x,y,b,h,al,rot){if(h<4)return;g.save();g.globalAlpha=Math.max(0,Math.min(1,al));g.translate(x,y);g.rotate(rot||0);g.drawImage(FL,-b/2,-h,b,h*1.02);g.restore()}
  /* Verkohlen Bildpunkt für Bildpunkt: jeder Punkt hat seine eigene Brennzeit, darum fransen Rand und Löcher fein aus */
  var PB=(R-L)*2,PH=(U-O)*2,NB=new Float32Array(PB*PH),NF=new Float32Array(PB*PH),NV=new Float32Array(PB*PH),NT=new Uint8Array(PB*PH),roh=null,bd=null,GX=new Float32Array(PB);
  (function(){for(var y=0,n=0;y<PH;y++)for(var x=0;x<PB;x++,n++){var a=rn(x*.011+3,y*.013+8),b=rn(x*.034+11,y*.036+2),c1=rn(x*.1+5,y*.1+19),d=rn(x*.31,y*.31+7),e=rn(x*.8+1,y*.8);
    NB[n]=(PH-y)/2+(a-.5)*44+(b-.5)*17+(c1-.5)*6+(d-.5)*2.4;NF[n]=.5*b+.28*c1+.14*d+.08*e;var v=Math.abs(rn(x*.045+31,y*.06+4)-.5)*2+Math.abs(c1-.5)*.5;NV[n]=Math.max(0,1-v*7);NT[n]=(a*3+b*2+c1)*97&255}})();
  var FT=new Float32Array(256);
  function verkohlen(t,front,kohle,rauf){
    if(!roh){q0.setTransform(1,0,0,1,0,0);q0.clearRect(0,0,960,1120);q0.drawImage(Z,L*2,O*2,PB,PH);roh=q0.getImageData(L*2,O*2,PB,PH).data;bd=q0.createImageData(PB,PH);q0.setTransform(2,0,0,2,0,0);for(var i=0;i<PB;i++)GX[i]=46*Math.exp(-Math.pow((L+i/2-x0)/62,2))}
    var D=bd.data,n=0,m=0;for(i=0;i<256;i++)FT[i]=.55+.45*Math.sin(i/256*12.57+t/170)*Math.sin(i/256*18.85-t/290);
    for(var y=0;y<PH;y++)for(var x=0;x<PB;x++,n++,m+=4){
      var al=roh[m+3];if(!al){D[m+3]=0;continue}
      var d=front-NB[n]+GX[x]*rauf,r0=roh[m],g0=roh[m+1],b0=roh[m+2];
      if(d>-50){var li=kohle*(.38+NF[n]*1.25)-d;if(li<=0){D[m+3]=0;continue}
        if(li<1)al*=li;
        var u=d<0?1+d/50:1;u=u*u*(1.6-.6*u);var hl=(r0+g0+b0)/600;                       // erst golden, dann braun, dann schwarz
        r0*=1-.62*u;g0*=1-.78*u;b0*=1-.88*u;
        if(d>-7){var s=Math.min(1,(d+7)/9);s=s*s*(3-2*s);var gr=(12+30*NF[n]*NF[n]+NV[n]*7)*(.7+.5*hl);r0+=(gr*1.08-r0)*s;g0+=(gr-g0)*s;b0+=(gr*.97-b0)*s;
          var f=FT[NT[n]],gl=0,h;if(d>-2.5&&d<4.5){h=1-Math.abs(d-1)/3.5;gl=h*h*(.35+.95*f)}
          if(li<5){h=1-li/5;gl=Math.max(gl,h*h*(.15+.75*f))}
          if(NV[n]>0&&d>2)gl=Math.max(gl,NV[n]*f*.62*Math.max(0,1-d/(kohle+8)));
          if(gl>.02){r0+=255*Math.min(1,gl*1.25);g0+=165*gl*gl*1.1+38*gl;b0+=95*gl*gl*gl+10*gl}}
      }
      D[m]=r0;D[m+1]=g0;D[m+2]=b0;D[m+3]=al}
    q0.setTransform(1,0,0,1,0,0);q0.clearRect(0,0,960,1120);q0.putImageData(bd,L*2,O*2);q0.setTransform(2,0,0,2,0,0)}
  /* Ascheflocken: dünn, unregelmäßig, mit weichem Rand */
  var FLO=[0,1,2,3,4,5].map(function(z){var c=document.createElement("canvas"),b,D,n=0;c.width=c.height=40;b=c.getContext("2d");D=b.createImageData(40,40);for(var y=0;y<40;y++)for(var x=0;x<40;x++,n+=4){
    var X=(x-19.5)/19,Y=(y-19.5)/19*(1.25+z*.12),w=Math.atan2(Y,X),d=Math.hypot(X,Y),ra=.42+.5*rn(Math.cos(w)*1.5+z*7+9,Math.sin(w)*1.5+z*3+9)+.2*(rn(x*.4+z*9,y*.4)-.5),a=Math.max(0,Math.min(1,(ra-d)*7)),h=rn(x*.2+z*5,y*.09+z)*58+(z%3)*20;
    D.data[n]=h+20;D.data[n+1]=h+17;D.data[n+2]=h+15;D.data[n+3]=a*235}b.putImageData(D,0,0);return c});
  /* Streichholzflamme: ein weicher Tropfen, unten bläulich, um den Kopf dunkel, oben golden auslaufend */
  var KF=document.createElement("canvas"),KW=56,KH=112,HK=document.createElement("canvas");KF.width=KW;KF.height=KH;var kc=KF.getContext("2d",{willReadFrequently:true}),kd=kc.createImageData(KW,KH);
  function kleineFlamme(t,neig){var D=kd.data,n=0,z=t/1000;for(var j=0;j<KH;j++){var y=1-(j+.5)/KH,hoch=.86+.09*rn(z*3.1,7)+.05*rn(z*9,3),v=y/hoch,mi=(rn(z*1.7+9,y*1.6-z*1.3+4000)-.5)*.62*y*y+(rn(z*5+2,y*4-z*4+4000)-.5)*.13*y+neig*y*y,br=v<1?.62*Math.pow(v+.015,.42)*Math.pow(1-v,.72)*(1+.1*(rn(4,y*5-z*4.5+4000)-.5)):0;
    for(var i=0;i<KW;i++,n+=4){var x=(i+.5)/KW*2-1,a=0;if(br>.004){var d=Math.abs(x-mi)/br;a=d<1?1-d:0}
      if(!a){D[n+3]=0;continue}
      var s=Math.min(1,a*2.3);s=s*s*(3-2*s);var kern=Math.min(1,a*1.75)*Math.min(1,v*3.6)*(1-Math.pow(v,3.2)),docht=Math.exp(-Math.pow((v-.1)/.1,2))*Math.min(1,a*1.9),blau=Math.max(0,1-v/.2);
      var w=Math.max(0,kern-.5)*1.3;
      D[n]=(255*(1-blau*.72)+90*blau*.2);D[n+1]=(118+110*kern+30*w)*(1-blau*.35);D[n+2]=(24+66*kern+165*w)*(1-blau)+215*blau;
      D[n+3]=255*s*(1-.62*docht)*(1-blau*.55)*(1-.5*Math.pow(v,4))}}kc.putImageData(kd,0,0)}
  var takt=0,asche=[],gelandet=false;
  (function bild(t){
    var dt=Math.min(50,t-alt);alt=t;var p=t0?Math.min(1,(t-t0)/D):0;g.clearRect(0,0,W,H);
    var M=t0?lage(t-t0):lage(0),drin=t0?Math.max(0,Math.min(1,(t-t0-FA-FD+120)/500)):0,feuer=drin*(p<.72?1:Math.max(0,1-(p-.72)/.28)),sicht=t0?Math.min(1,.5+(t-t0)/900):.5;
    if(SL.naturalWidth){g.globalAlpha=sicht;g.drawImage(SL,0,0,W,H);var pg=(.16+.08*Math.sin(t/420)+.05*Math.sin(t/130)+feuer*.4)*sicht,gb=g.createRadialGradient(240,398,6,240,376,120+feuer*70);
      gb.addColorStop(0,"rgba(255,160,64,"+pg+")");gb.addColorStop(1,"rgba(255,120,40,0)");g.globalAlpha=1;g.globalCompositeOperation="lighter";g.fillStyle=gb;g.fillRect(0,150,W,H-150);
      if(t0&&p<1&&takt++%2===0)flammeRechnen(t);if(feuer){var auflodern=1+.45*Math.exp(-M.n/520);flamme(240,414,230,(255+20*Math.sin(t/300))*feuer*auflodern,.8)}
      g.globalCompositeOperation="source-over"}
    hx+=(zx-hx)*Math.min(1,dt/(selbst?260:90));hy+=(zy-hy)*Math.min(1,dt/(selbst?260:90));
    var hell=t0?.5*(1-p)+.05:an?.2:0;if(hell){var mx=t0?M.x:hx,my=t0?M.y:hy-20,gl=g.createRadialGradient(mx,my,8,mx,my,t0?154:112);gl.addColorStop(0,"rgba(246,190,100,"+hell+")");gl.addColorStop(1,"rgba(246,190,100,0)");g.fillStyle=gl;g.fillRect(0,0,W,H)}
    var vor=t0?-64+262*Math.min(1,p*1.2):0,k=t0?U-vor:U+60,kohle=t0?(20+62*Math.min(1,p*2.2))*(1-Math.max(0,Math.min(1,(p-.74)/.24))):0;       // Brandfront wandert von unten nach oben
    if(!t0){q0.clearRect(0,0,W,H);if(Z.naturalWidth)q0.drawImage(Z,L,O,R-L,U-O);
      if(an){q0.globalCompositeOperation="source-atop";var w=q0.createRadialGradient(hx,hy-20,5,hx,hy-20,120);w.addColorStop(0,"rgba(255,190,90,.55)");w.addColorStop(1,"rgba(255,190,90,0)");q0.fillStyle=w;q0.fillRect(L,O,R-L,U-O);
        if(halt){w=q0.createRadialGradient(hx,U,2,hx,U,16+halt/18);w.addColorStop(0,"rgba(30,12,4,.95)");w.addColorStop(.5,"rgba(70,34,12,.55)");w.addColorStop(1,"rgba(110,60,20,0)");q0.fillStyle=w;q0.fillRect(L,O,R-L,U-O)}q0.globalCompositeOperation="source-over"}}
    else if(kohle>.5&&Z.naturalWidth){if(!roh||takt%2)verkohlen(t,vor,kohle,Math.min(1,p*7));
      for(var vs=0;vs<14;vs++){var vi=Math.random()*PB*PH|0,vd=vor-NB[vi]+GX[vi%PB]*Math.min(1,p*7),vl=kohle*(.38+NF[vi]*1.25);if(vd<vl-4||vd>vl+3)continue;
        var fo=auf(L+(vi%PB)/2,O+(vi/PB|0)/2,M),kl=Math.random();asche.push({x:fo[0],y:fo[1],vx:(Math.random()-.5)*.5,vy:M.f<1?.35:-.35-Math.random()*.9,r:kl<.72?.7+Math.random()*1.5:3+Math.random()*4.5,d:Math.random()*6,l:1,h:Math.random(),z:Math.random()*6|0})}}
    if(M.f>.2&&k>O-20){g.save();g.globalAlpha=.5*M.f*(1-p*.6);g.translate(M.x+3,407);g.scale(1,.14);var gs=g.createRadialGradient(0,0,10,0,0,(R-L)*M.s*.55);gs.addColorStop(0,"rgba(5,3,2,1)");gs.addColorStop(1,"rgba(5,3,2,0)");g.fillStyle=gs;g.fillRect(-150,-150,300,300);g.restore()}          // Schatten auf der Glut
    if(!t0||kohle>.5){g.save();g.translate(M.x,M.y);g.rotate(M.r);g.scale(M.s,M.s*M.k);if(!t0){g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=20;g.shadowOffsetX=6;g.shadowOffsetY=16;}
      if(!t0)g.drawImage(PA,-240,-155,W,H);else{var ys=O-20,yz=ys-155,sh=2,ku=Math.min(1,p*5);while(ys<U+20){var c1=Math.max(0,Math.min(1,(ys-k+46)/(46+kohle)))*ku,br=1-.3*c1*c1,ho=sh*(1-.62*c1);       // zur Glut hin rollt sich das Papier ein
        g.drawImage(PA,0,ys*2,960,sh*2,-240*br,yz,W*br,ho+.5);yz+=ho;ys+=sh}}g.restore()}
    if(t0&&M.f<1){g.globalCompositeOperation="lighter";var fp=auf(x0+(240-x0)*Math.min(1,p*5),Math.min(U,k)+12,M),fb=Math.min(1,(t-t0)/700);flamme(fp[0],fp[1],(90+140*fb)*M.s,(60+110*fb)*(1+.5*Math.sin(M.f*3.14)),.9,-.25*Math.sin(M.f*3.14));g.globalCompositeOperation="source-over"}
    if(M.f===1&&t0&&!gelandet){gelandet=true;if(!ruhig){for(i=0;i<34;i++)funke(200+Math.random()*80,398,(Math.random()-.5)*4.4,-1.5-Math.random()*4.5,1.3+Math.random()*.7,1.6+Math.random()*1.4);if(navigator.vibrate)try{navigator.vibrate([30,40,14])}catch(e){}try{kartenton("schoss")}catch(e){}}}
    if(feuer){flamme(204,415,-130,150*feuer,.8,-.05);flamme(282,415,120,128*feuer,.75,.05)}
    asche=asche.filter(function(f){return f.l>0});asche.forEach(function(f){f.vx+=(Math.random()-.5)*.08;f.x+=f.vx+Math.sin(t/400+f.d)*.3;f.y+=f.vy;f.d+=.03;f.l-=.009;g.save();g.globalAlpha=Math.min(.92,f.l*1.7);g.translate(f.x,f.y);
      if(f.r<2.3){g.fillStyle=f.l>.7&&f.h>.35?"rgba(255,142,56,.9)":f.h>.5?"#2B2725":"#6A635D";g.beginPath();g.arc(0,0,f.r*.55,0,7);g.fill()}
      else{g.rotate(f.d);g.scale(1,.35+.6*Math.abs(Math.sin(f.d*1.7)));var fz=f.r*(.6+.4*f.l);g.drawImage(FLO[f.z],-fz,-fz,fz*2,fz*2);if(f.l>.66&&f.h>.3){g.globalCompositeOperation="lighter";g.globalAlpha=(f.l-.66)*2.2;var fg=g.createRadialGradient(0,0,0,0,0,fz);fg.addColorStop(0,"rgba(255,124,44,.6)");fg.addColorStop(.45,"rgba(255,104,34,.32)");fg.addColorStop(1,"rgba(255,90,20,0)");g.fillStyle=fg;g.fillRect(-fz,-fz,fz*2,fz*2)}}
      g.restore()});
    if(M.f>.55&&SL.naturalWidth){g.save();g.beginPath();g.moveTo(108,400);for(var rx=108;rx<=372;rx+=6)g.lineTo(rx,400.5+17.5*Math.sqrt(Math.max(0,1-Math.pow((rx-240)/132.6,2))));g.bezierCurveTo(362,470,318,512,240,514);g.bezierCurveTo(162,512,118,470,108,400);g.closePath();g.clip();g.globalAlpha=1;g.drawImage(SL,0,0,W,H);g.restore()}       // vorderer Rand verdeckt, was in der Schale liegt
    if(t0&&p<1&&Math.random()<.5*(1-p*.6))funke(M.x+(Math.random()-.5)*(R-L-40)*M.s,M.f?M.y:Math.min(U,k),(Math.random()-.5)*1.6,-1.5-Math.random()*2,1.6,2);
    var weg=t0?Math.max(0,1-(t-t0)/900):1,sw=an?Math.max(0,1-(t-an-500)/900):1;          // Schachtel tritt zurück, sobald es brennt
    if(sw&&SC.naturalWidth){g.save();g.globalAlpha=sw;g.shadowColor="rgba(0,0,0,.6)";g.shadowBlur=22;g.shadowOffsetY=12;g.drawImage(SC,SX,SY,SB,SH);g.restore()}
    if(weg&&HO.naturalWidth){var nahS=!an&&hy>SY-30,tief=nahS?4:14,HL=196,HB=HL*HO.naturalWidth/HO.naturalHeight;dreh+=((an?.42:nahS?.62:.42)+(zx-hx)*.004-dreh)*.2;g.save();g.globalAlpha=weg;g.translate(hx,hy);g.rotate(dreh);
      g.shadowColor="rgba(0,0,0,.55)";g.shadowBlur=nahS?5:14;g.shadowOffsetX=tief*.5;g.shadowOffsetY=tief;var hw=HO.naturalWidth,hh=HO.naturalHeight,hb;if(HK.width!==hw){HK.width=hw;HK.height=hh}hb=HK.getContext("2d");hb.clearRect(0,0,hw,hh);hb.drawImage(HO,0,0);
      if(an){var ab=Math.min(1,(t-an)/9000),ks=Math.min(1,(t-an)/900),tief2=108+ab*190,vk=hb.createLinearGradient(0,0,0,tief2);hb.globalCompositeOperation="source-atop";vk.addColorStop(0,"rgba(16,11,10,"+.93*ks+")");vk.addColorStop(.62,"rgba(20,12,9,"+.93*ks+")");vk.addColorStop(.8,"rgba(58,30,14,"+.75*ks+")");vk.addColorStop(1,"rgba(120,72,30,0)");hb.fillStyle=vk;hb.fillRect(0,0,hw,tief2);
        for(i=0;i<9;i++){var gy=30+i*tief2*.07,gf=rn(i*3.3,t/240);hb.fillStyle="rgba(255,"+(90+60*gf|0)+",30,"+.5*gf*gf*ks+")";hb.beginPath();hb.ellipse(hw/2+Math.sin(i*2.4)*17,gy,7,1.6,Math.sin(i)*.7,0,7);hb.fill()}
        var ws=hb.createLinearGradient(0,60,0,420);ws.addColorStop(0,"rgba(255,170,70,"+.34*ks+")");ws.addColorStop(1,"rgba(255,170,70,0)");hb.fillStyle=ws;hb.fillRect(0,60,hw,360);hb.globalCompositeOperation="source-over"}
      g.drawImage(HK,-HB/2,-11,HB,HL);g.restore()}
    if(weg){      if(an){var q=Math.min(1,(t-an)/350);g.globalAlpha=weg;g.globalCompositeOperation="lighter";
        kleineFlamme(t,-(zx-hx)*.012);var auf1=1+.55*Math.exp(-(t-an)/260),fh=80*q*auf1,fw=74*q*(1+.35*Math.exp(-(t-an)/200)),hf=g.createRadialGradient(hx,hy-26,2,hx,hy-26,62);hf.addColorStop(0,"rgba(255,176,80,"+(.3+.05*Math.sin(t/110))*q+")");hf.addColorStop(1,"rgba(255,130,40,0)");g.fillStyle=hf;g.fillRect(hx-70,hy-96,140,140);
        g.globalCompositeOperation="source-over";g.drawImage(KF,hx-fw/2,hy+11-fh,fw,fh);g.globalCompositeOperation="lighter";g.globalAlpha=weg*.12;g.drawImage(KF,hx-fw/2,hy+11-fh,fw,fh);g.globalAlpha=weg;
        if(t-an<260)for(i=0;i<7;i++)funke(hx,hy,(Math.random()-.5)*7,-Math.random()*5.5,.7,2.5);g.globalCompositeOperation="source-over"}
      g.globalAlpha=1}
    if(an&&!t0){var nah=hx>L-4&&hx<R+4&&hy-30<U&&t-an>500;halt=nah?halt+dt:Math.max(0,halt-dt);if(halt>(ruhig?50:650)){t0=t;x0=Math.max(L+20,Math.min(R-20,hx));try{feuerton(D/1000)}catch(e){}entzuendet()}}
    g.globalCompositeOperation="lighter";
    T=T.filter(function(f){return f[4]>0});T.forEach(function(f){f[0]+=f[2]+Math.sin(t/300+f[1]/30)*.4;f[1]+=f[3];f[4]-=.024;var r=f[5]*Math.min(1,f[4]);if(r<=0)return;
      var v=g.createRadialGradient(f[0],f[1],0,f[0],f[1],r);v.addColorStop(0,"rgba(255,214,130,"+Math.min(.75,f[4]*.6)+")");v.addColorStop(.5,"rgba(236,130,50,"+Math.min(.4,f[4]*.32)+")");v.addColorStop(1,"rgba(180,50,20,0)");g.fillStyle=v;g.beginPath();g.arc(f[0],f[1],r,0,7);g.fill()});
    g.globalCompositeOperation="source-over";
    if(!c.isConnected)return;                                   // sie ist woanders hingegangen
    if(p>=1&&!fertigGemeldet){fertigGemeldet=true;fertig()}
    if(p>=1&&!ruhig&&Math.random()<.07)funke(200+Math.random()*80,396,(Math.random()-.5)*.6,-.8-Math.random(),1.9,2);        // Glut steigt noch nach
    if(!ruhig||p<1)requestAnimationFrame(bild);
  })(alt)})}

/* Anreißen, Aufflammen und Knistern, im Browser erzeugt */
function rauschen(c,s,braun){var n=c.sampleRate*s|0,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),z=0;for(var i=0;i<n;i++){var w=Math.random()*2-1;z=braun?z*.985+w*.06:w;d[i]=z}return b}
function geraeusch(c,ziel,puffer,t,dauer,art,f1,f2,q,huelle){var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=puffer;s.loop=true;f.type=art;f.Q.value=q;f.frequency.setValueAtTime(f1,t);f.frequency.exponentialRampToValueAtTime(f2,t+dauer);g.gain.setValueAtTime(0,t);huelle.forEach(function(h){g.gain.linearRampToValueAtTime(h[1],t+h[0])});s.connect(f);f.connect(g);g.connect(ziel);s.start(t,Math.random()*.5);s.stop(t+dauer+.05)}
function tonOrt(){if(!rc)rascheln(0);if(rc)rc.resume();return rc}
function schaben(){var c=tonOrt();if(!c)return null;var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),b=rauschen(c,1.5),d=b.getChannelData(0);
  for(var i=0,k=1;i<d.length;i++){if(Math.random()<.0025)k=.2+Math.random()*.8;d[i]*=k}                                // körnig, nicht glatt
  s.buffer=b;s.loop=true;f.type="bandpass";f.frequency.value=2200;f.Q.value=.55;g.gain.value=0;s.connect(f);f.connect(g);g.connect(c.destination);s.start();
  return function(v){g.gain.setTargetAtTime(v?.08+v*.4:0,c.currentTime,.01);f.frequency.setTargetAtTime(1700+v*2600,c.currentTime,.02);g.gain.setTargetAtTime(0,c.currentTime+.07,.03)}}
/* Echte Aufnahmen (Mixkit, Sound Effects Free License): Anreißen mit Aufflammen, danach Lagerfeuer */
function streichholz(){feuerklang("streichholz",.9,0)}
function feuerklang(n,laut,ab){var c=tonOrt(),da=performance.now();if(!c)return;
  kprobe(c,n,"feuer-").then(function(b){var sp=(performance.now()-da)/1000,q=c.createBufferSource(),g=c.createGain();if(sp>1.5)return;q.buffer=b;g.gain.value=laut;q.connect(g);g.connect(c.destination);q.start(c.currentTime+(ab||0))}).catch(function(){})}
function feuerton(s,c,ziel){c=c||tonOrt();if(!c)return;if(!ziel)feuerklang("knistern",.95,0);ziel=ziel||c.destination;var t=c.currentTime+.02,b=rauschen(c,3,true);
  geraeusch(c,ziel,b,t,1.7,"lowpass",240,1000,.5,[[.16,.7],[.5,.34],[1.7,0]]);                                            // das Papier fängt Feuer: tiefes Auflodern
  geraeusch(c,ziel,b,t,s,"lowpass",380,520,.4,[[.35,.4],[s*.55,.3],[s,0]])}

/* Karten: echte Aufnahmen, von Mareike ausgesucht (Pixabay, „playing cards“ und „riffle card shuffle“), nie schneller oder langsamer abgespielt */
var KTON={mischen:["mischen",.75],faecher:["faecher",.5],ziehen:["ziehen",.6],werfen:["ziehen",.6],umdrehen:["ziehen",.45],boden:["landet",.42,3800],schoss:["landet",.5,650]},kproben={};
/* Zeitpunkte der zwölf Mischbewegungen in der Aufnahme, danach richten sich die Karten auf dem Bild */
var MISCHTAKT=[0,.42,.8,1.16,1.5,1.82,2.18,2.5,2.82,3.16,3.46,3.78,4.15];
function kprobe(c,n,vor){return kproben[n]=kproben[n]||fetch("papier/"+(vor||"karte-")+n+".mp3").then(function(r){return r.arrayBuffer()}).then(function(a){return c.decodeAudioData(a)})}
function kartenton(art){
  var c=tonOrt(),k=KTON[art],o={};if(!c)return o;
  o.da=kprobe(c,k[0]).then(function(b){if(o.aus)return;var q=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();q.buffer=b;f.type="lowpass";f.frequency.value=k[2]||16000;g.gain.value=k[1];q.connect(f);f.connect(g);g.connect(c.destination);q.start();o.g=g;o.c=c}).catch(function(){});
  o.stopp=function(){o.aus=true;if(o.g)o.g.gain.setTargetAtTime(0,o.c.currentTime,.06)};return o}

/* Wie eine Karte fällt, zählt mit */
var FALL={offen:["mit dem Bild nach oben","Das Bild lag gleich oben. Du siehst längst, worum es geht, also fang damit an."],
  verdeckt:["mit dem Bild nach unten","Das Bild lag unten. Da reift etwas, das noch Zeit braucht. Lies die Karte zur Monatsmitte noch mal, dann siehst du mehr."],
  schoss:["in deinen Schoß","Sie ist dir in den Schoß gefallen. Hier geht es um dich ganz persönlich, also nimm es an und fang bei dir an."],
  boden:["auf den Boden","Sie ist auf den Boden gefallen. Hol das Thema in deinen Alltag und mach einen festen Schritt daraus."]};
function fiel(a){return !a.gefallen?"Von dir gezogen":!a.ort?"Beim Mischen herausgefallen":(a.hand?"Beim Ziehen aus der Hand ":"Beim Mischen ")+FALL[a.ort][0]+" gefallen, "+FALL[a.sicht?"offen":"verdeckt"][0]}

/* ---- Vor der ersten Karte: Wo stehst du gerade? Wird wie die Wünsche verschlüsselt gespeichert ---- */
function standSchritt(s,n){
  s.textContent="";var w=[],h=el("h2",null,"Wo stehst du gerade?"),g=el("div","themen"),l=el("label",null,"Wie waren die letzten Monate für dich?"),f=el("textarea"),m=el("p","leise","Tipp an, was gerade zu dir passt, höchstens zwei.");
  m.setAttribute("role","status");g.setAttribute("role","group");g.setAttribute("aria-label","Wo stehst du gerade?");
  Object.keys(STAND).forEach(function(id){var b=el("button","thema",STAND[id].w);b.type="button";b.setAttribute("aria-pressed","false");
    b.onclick=function(){var i=w.indexOf(id);if(i>=0)w.splice(i,1);else if(w.length===2){m.textContent="Zwei reichen. Tipp eins wieder ab, wenn ein anderes besser passt.";return}else w.push(id);b.setAttribute("aria-pressed",String(w.indexOf(id)>=0));hin(b)};g.append(b)});
  f.id="stand";l.htmlFor="stand";l.style.display="block";f.maxLength=5000;f.placeholder="Was war schön, was war schwer, was beschäftigt dich?";
  function fertigStand(){S.stand={t:w,x:f.value.trim()};sichern();kartenSchritt(s,n);$("abend").scrollIntoView({behavior:ruhig?"auto":"smooth"})}
  s.append(h,el("p",null,"Bevor du deine erste Karte ziehst, schau kurz auf die letzten Monate. Deine Karten knüpfen dann daran an."),m,g,l,f,el("p","leise","Auch das wird verschlüsselt gespeichert, und ich lese es nicht. Am 6. Januar schaust du selbst noch mal drauf."),knopf("Weiter zu den Karten",function(){if(!w.length&&!f.value.trim()){m.textContent="Tipp ein Thema an oder schreib einen Satz. Du kannst es auch überspringen.";m.scrollIntoView({block:"center"});return}fertigStand()}),knopf("Überspringen",function(){w=[];f.value="";fertigStand()},true))}
/* Sucht zur Karte einen Satz, der zu ihrem Thema passt und den sie noch nicht hatte */
function passend(k){
  var T=S.stand&&S.stand.t||[],A=artVon(k),da={},je={};Object.keys(S.naechte).forEach(function(i){var q=S.naechte[i].fuer;if(q){da[q.join()]=1;je[q[0]]=(je[q[0]]||0)+1}});
  var L=[];T.forEach(function(x){[0,1].forEach(function(v){if(STAND[x]&&!da[[x,A,v].join()])L.push([x,A,v])})});
  return L.sort(function(a,b){return (je[a[0]]||0)-(je[b[0]]||0)||a[2]-b[2]})[0]||null}
function satzFuer(a){var q=a.fuer;return q&&STAND[q[0]]?STAND[q[0]].s[q[1]][q[2]]:""}

/* ---- Karte ---- */
function kartenSchritt(s,n){
  if(!S.stand)return standSchritt(s,n);
  s.textContent="";
  var h=el("h2",null,"Deine Karte für den "+MONATE[n-1]),p=el("p",null,"Leg die Hand kurz auf deinen Bauch, atme aus und dann misch."),tisch=el("div"),kn=el("div");
  tisch.id="tisch";s.append(h,p,tisch,kn);
  var weg=Object.keys(S.naechte).map(function(i){return S.naechte[i].karte}),deck=mischen(KARTEN.filter(function(k){return weg.indexOf(k.id)<0}));
  var stapel=[];for(var i=0;i<9;i++){var b=karteEl();b.tabIndex=-1;lage(b,i*1.2,-i*1.2,zufall(5)-2);tisch.append(b);stapel.push(b)}
  function hol(i){return PROBE&&!deck[i].bild&&deck.filter(function(k){return k.bild})[0]||deck[i]}   // Probe: Karten mit Bild zuerst
  var lief=false,mal=0;
  async function los(){
    if(lief||heuteSchon("kt"))return;lief=true;kn.textContent="";mal++;p.textContent="Deine Karten werden gemischt.";hin(tisch);
    var faellt=FALLEN||zufall(4)===0,wann=2+zufall(3),br=Math.min(120,tisch.clientWidth/3.4);
    mischen(deck);
    var klang=ruhig?null:kartenton("mischen");if(klang&&klang.da)await Promise.race([klang.da,warte(700)]);
    var los0=performance.now(),bis=function(i){return warte(Math.max(0,MISCHTAKT[i]*1000-(performance.now()-los0)))};
    for(var r=0;r<6;r++){
      stapel.forEach(function(b,i){lage(b,(i%2?1:-1)*(br*.55+zufall(20)),zufall(24)-12,(i%2?1:-1)*(4+zufall(9)))});await bis(r*2+1);
      if(faellt&&r===wann){if(klang&&klang.stopp)klang.stopp();return fallen()}
      stapel.forEach(function(b,i){lage(b,i*1.2,-i*1.2,zufall(5)-2)});tisch.append(stapel[0]);stapel.push(stapel.shift());await bis(r*2+2)}
    lief=false;faecher()}
  async function fallen(){
    var k=hol(0);await sturz(k,20,-60,false,function(x){stapel.forEach(function(c,i){lage(c,-x*.7+i*1.2,-46-i*1.2,zufall(5)-2)})});lief=false}
  async function sturz(k,sx,sy,hand,rest){
    var um=zufall(2)===1,sicht=zufall(2)===1,ort=zufall(2)?"schoss":"boden",b=karteEl(k),grund=el("div","grund "+ort);festhalten(k,um,true,sicht,ort,hand);tisch.prepend(grund);grund.offsetWidth;grund.classList.add("da");kartenton("werfen");
    b.style.transition="none";lage(b,sx,sy,0);b.style.zIndex=20;tisch.append(b);b.offsetWidth;
    if(!ruhig)setTimeout(function(){kartenton(ort)},1180);else kartenton(ort);
    var seite=zufall(2)?1:-1,x=seite*Math.min(95,tisch.clientWidth/4),ende=(um?180:0)+(zufall(41)-20);
    if(sicht)b.classList.add("auf");
    if(!ruhig)await b.animate([
      {transform:"translate("+sx+"px,"+sy+"px) rotate(0deg)"},
      {transform:"translate("+x*.6+"px,-130px) rotate("+(ende*.35)+"deg)",offset:.3,easing:"cubic-bezier(.5,0,.9,.6)"},
      {transform:"translate("+x*1.05+"px,92px) rotate("+(ende*1.04)+"deg)",offset:.82},
      {transform:"translate("+x+"px,84px) rotate("+ende+"deg)"}],{duration:1500,easing:"ease-out"}).finished;
    lage(b,x,84,ende);await warte(50);b.style.transition="";hin(b);
    rest(x);
    h.textContent=hand?"Sie ist dir aus der Hand gefallen":"Da ist eine rausgefallen";p.textContent="Sie liegt "+(ort==="schoss"?"in deinem Schoß":"auf dem Boden")+", "+(sicht?"mit dem Bild nach oben"+(um?" und auf dem Kopf.":"."):"mit dem Bild nach unten.")+" Das ist deine Karte für den "+MONATE[n-1]+".";
    var nimm=function(){b.onclick=null;zeigen(s,n,true);weg_neu()};b.onclick=nimm;b.setAttribute("aria-label","Herausgefallene Karte nehmen");
    kn.append(knopf("Karte nehmen",nimm))}
  function faecher(){
    h.textContent="Such dir eine aus";p.textContent="Fahr langsam drüber und nimm die, bei der du hängen bleibst.";
    stapel.forEach(function(b){b.remove()});tisch.className="faecher";stapel=[];kartenton("faecher");
    var N=21,breit=Math.min(tisch.clientWidth-90,560);
    for(var i=0;i<N;i++)(function(i){var u=i/(N-1)*2-1,b=karteEl();lage(b,0,0,0);tisch.append(b);b.setAttribute("aria-label","Verdeckte Karte "+(i+1)+" von "+N);
      var y=u*u*56-10;setTimeout(function(){lage(b,u*breit/2,y,u*24);},ruhig?0:40*i);
      b.onmouseenter=b.onfocus=function(){lage(b,u*breit/2,y-26,u*24);hin(b)};b.onmouseleave=b.onblur=function(){lage(b,u*breit/2,y,u*24)};
      b.onclick=function(){ziehen(b,hol(i),u*breit/2,y,u)}})(i);
    kn.textContent="";kn.append(knopf("Noch mal mischen",function(){kartenSchritt(s,n)},true))}
  function festhalten(k,um,gef,sicht,ort,hand){var a=S.naechte[n];a.fuer=passend(k);a.karte=k.id;a.kt=tagNr;a.um=um;a.gefallen=gef;if(gef){a.sicht=sicht;a.ort=ort;if(hand)a.hand=true}sichern()}
  /* Gezogen ist gezogen. Etwa jede sechste rutscht dabei aus der Hand, die Hälfte steht auf dem Kopf */
  async function ziehen(b,k,x,y,u){
    if(lief||S.naechte[n].karte)return;lief=true;kn.textContent="";
    [].forEach.call(tisch.querySelectorAll(".karte"),function(c){c.onmouseenter=c.onmouseleave=c.onfocus=c.onblur=c.onclick=null;c.tabIndex=-1});
    var rutscht=FALLEN||zufall(6)===0;kartenton("ziehen");
    if(!rutscht)festhalten(k,zufall(2)===1,false);
    b.style.zIndex=20;lage(b,x*.8,y-74,u*10);await warte(620);
    if(!rutscht){zeigen(s,n,true);weg_neu();return}
    b.remove();await sturz(k,x*.8,y-74,true,function(){[].forEach.call(tisch.querySelectorAll(".karte"),function(c){if(c.style.zIndex!=="20"){c.style.transition="opacity .6s";c.style.opacity=0}})})}
  function weg_neu(){window.setTimeout(function(){nacht===n&&weg0()},0)}
  kn.append(knopf("Karten mischen",los));
}
var weg0=function(){weg();jahr()};

function zeigen(s,n,frisch){
  var a=S.naechte[n],k=karte(a.karte);s.textContent="";
  var t=el("div","gross"),b=karteEl(k),text=el("div");t.id="tisch";lage(b,0,0,a.um?180:0);b.tabIndex=-1;t.append(b);s.append(t,text);
  function rein(){
    b.setAttribute("aria-label",k.name+(a.um?", auf dem Kopf":""));
    var fd=satzFuer(a),zw=el("div","seiten");
    [["Sonnenseite",k.sonne,!a.um],["Schattenseite",k.schatten,a.um]].forEach(function(q){var d=el("div",q[2]?"an":"");d.append(el("h3",null,q[0]),el("p",null,q[1]));zw.append(d)});
    text.append(el("h2",null,k.name),el("p","leise",fiel(a)+(a.um?", auf dem Kopf":", aufrecht")),el("p",null,k.allg),zw,
      el("p",null,a.um?"Sie steht auf dem Kopf. Schau deshalb zuerst auf die Schattenseite, denn da darf sich etwas lösen.":"Sie steht aufrecht. Ihre Sonnenseite ist also schon da, und du darfst sie leben."),
      el("h3",null,"Was sie für dich im "+MONATE[n-1]+" heißt"),el("p",null,a.um?k.ab:k.auf));
    if(fd)text.append(el("p",null,fd));
    text.append(el("h3",null,"Wofür diese Nacht steht"),el("p",null,NACHT[n-1]));
    if(a.ort)text.append(el("h3",null,"Wie sie gefallen ist"),el("p",null,FALL[a.ort][1]+" "+FALL[a.sicht?"offen":"verdeckt"][1]));
    var l=el("label",null,"Was spürst du, wenn du die Karte anschaust?"),f=el("textarea");f.id="notiz";l.htmlFor="notiz";l.style.display="block";f.maxLength=3000;f.placeholder="Dein erstes Gefühl, oder woran du sofort denken musstest. Schreib es auf, für deinen Blick zurück am Jahresende.";f.value=a.notiz||"";f.oninput=function(){a.notiz=f.value;sichern(true)};
    text.append(l,f);
    var w=naechste();
    if(w!==n&&w>0&&(w===13||!fertig(w)))text.append(el("br"),knopf(w===13?"Zu deinem dreizehnten Wunsch":"Zur "+ZAHL[w-1].toLowerCase().replace(/e$/,"en")+" Nacht",function(){abend(w);$("abend").scrollIntoView({behavior:ruhig?"auto":"smooth"})}));
    if(n<=5&&Date.now()<Date.parse("2026-12-29T19:15:00+01:00")){var g29=el("p",null,(heute()===5?"Heute Abend":"Am 29. Dezember")+" um 19 Uhr atme ich mit dir über Zoom. Wir schauen, was gehen darf und was bleiben darf, und der Abend ist mein Geschenk an dich. "),l29=el("a",null,"Hier meldest du dich an");l29.href="https://mareikekrohnen.de/abend/?quelle=rauhnaechte";l29.style.color="var(--gold)";g29.append(l29);g29.style.marginTop="2rem";text.append(g29)}
    if(!(w!==n&&w>0&&(w===13||!fertig(w))))text.append(el("p","leise",alleFertig()?(offen<13?"Mach es dir gemütlich. Morgen wartet dein dreizehnter Wunsch auf dich.":""):"Mach es dir gemütlich. Morgen geht es hier weiter."))}
  if(frisch){hin(t);setTimeout(function(){b.classList.add("auf");kartenton("umdrehen");setTimeout(rein,ruhig?0:900)},ruhig?0:500)}else{b.classList.add("auf");rein()}
}

/* ---- Auswertung: ein Thema, vier Abschnitte, was sich von selbst gemeldet hat, ein Satz ---- */
var ART={
  gross:{n:22,name:"die großen Karten",titel:"ein Jahr der großen Schritte",text:"Die großen Karten ziehen sich durch dein Jahr. Hier verschiebt sich etwas Grundsätzliches, und das braucht Zeit. Nimm dir in jedem Monat nur diese eine Sache vor und lass dafür etwas anderes liegen.",
    phase:["Hier geht es ums Große. Räum dir in diesen drei Monaten Platz frei und triff wichtige Entscheidungen erst nach einer Nacht Schlaf.","Hier wird es noch mal grundsätzlich. Schau, was sich seit dem Jahresanfang verändert hat, und geh von da aus weiter."],satz:"Ich gehe einen großen Schritt, in meinem Tempo."},
  kelche:{n:14,name:"die Kelche",titel:"ein Jahr fürs Gefühl",text:"Die Kelche ziehen sich durch dein Jahr, und sie stehen für alles, was du fühlst. Dein Gefühl zeigt dir den Weg, oft schon bevor dein Kopf eine Begründung hat. Frag dich morgens, was du heute brauchst, und gib dir davon ein Stück, bevor du dich um die anderen kümmerst.",
    phase:["Hier geht es um Nähe und um das, was du fühlst. Sag es in diesen Monaten einem Menschen, bei dem du sicher bist.","Hier meldet sich dein Gefühl wieder lauter. Plan dir feste Zeit ein mit denen, die dir guttun."],satz:"Ich nehme ernst, was ich fühle."},
  staebe:{n:14,name:"die Stäbe",titel:"ein Jahr zum Losgehen",text:"Die Stäbe ziehen sich durch dein Jahr, und sie stehen für dein Feuer, für Lust und fürs Machen. Du hast Kraft, und die gehört zuerst zu dem, was dir selbst wichtig ist. Such dir eine Sache aus, die nur dir gehört, und fang damit an.",
    phase:["Hier kommt Bewegung rein. Geh in diesen Monaten los, auch wenn der Plan noch Lücken hat.","Hier brennt es noch mal. Steck dein Feuer in eine Sache und lass die anderen warten."],satz:"Mein Feuer gehört zuerst mir."},
  schwerter:{n:14,name:"die Schwerter",titel:"ein Jahr der klaren Worte",text:"Die Schwerter ziehen sich durch dein Jahr, und sie stehen für deine Gedanken und für das, was ausgesprochen werden will. Dein Kopf wird viel erzählen. Atme erst lang aus, dann sag, was wahr ist, und sag es freundlich, auch zu dir.",
    phase:["Hier geht es um Klarheit. Schreib in diesen Monaten auf, was dich beschäftigt, und sprich das Wichtigste davon aus.","Hier wird noch mal etwas klar. Triff die Entscheidung, die du vor dir herschiebst, und dann lass den Kopf ausruhen."],satz:"Ich sage, was wahr ist, und bleibe weich dabei."},
  muenzen:{n:14,name:"die Münzen",titel:"ein Jahr, das dich erdet",text:"Die Münzen ziehen sich durch dein Jahr, und sie stehen für deinen Körper, dein Zuhause, deine Arbeit und dein Geld. Es geht um das, was dich im Alltag trägt. Bau dir eine kleine feste Gewohnheit, die nur dir guttut, und halt sie frei wie einen Termin.",
    phase:["Hier geht es um deinen Alltag und deinen Körper. Bring in diesen Monaten Ruhe rein: warmes Essen, früher ins Bett, eine Sache nach der anderen.","Hier darfst du ernten und sortieren. Behalt, was dich trägt, und gib eine Sache ab, die dich nur Kraft kostet."],satz:"Ich baue mir etwas, das mich trägt."}};
var BUNT=["Hier kommen verschiedene Kräfte zusammen. Nimm dir jeden Monat für sich und geh nur den Schritt, der gerade dran ist.","Hier wechselt es von Monat zu Monat. Lies am Ersten noch mal deine Karte, dann weißt du, wo du anfängst.","Hier darf es bunt sein. Such dir aus den drei Schritten den aus, der dich am meisten anspricht, und fang mit dem an.","Hier trifft Verschiedenes aufeinander. Mach nach jedem Monat einen Abend Pause, bevor du weitergehst."];
function artVon(k){var a=k.id.split("-")[0];return ART[a]&&/-\d+$/.test(k.id)?a:"gross"}
function liste(a){return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" und "+a[a.length-1]}
function auswertung(){
  var A=[],zahl={},dran={},bunt=0,B=[],i,q;
  for(i=1;i<=12;i++){var s=S.naechte[i],k=karte(s.karte);A.push({k:k,s:s,m:MONATE[i-1],art:artVon(k)})}
  A.forEach(function(x){zahl[x.art]=(zahl[x.art]||0)+1});
  // gemessen daran, wie oft eine Art im Schnitt käme (12 von 78 Karten)
  var R=Object.keys(ART).map(function(a){return [a,(zahl[a]||0)/(12*ART[a].n/78)]}).sort(function(a,b){return b[1]-a[1]}),klar=R[0][1]>=1.35&&R[0][1]-R[1][1]>.12,T=ART[R[0][0]];
  B.push({h:"Dein Jahr ist "+(klar?T.titel:"ein Jahr der Mitte"),t:[klar?T.text:"Bei dir zieht keine Kraft allein. Fühlen, machen, klar sprechen und gut für dich sorgen, das will alles seinen Platz. Kippt eins davon, weil der Alltag laut wird, komm zurück zu dir: Hand auf den Bauch, lang ausatmen, und dann ein Schritt."],oben:true,jahr:true});
  var um=A.filter(function(x){return x.s.um}).length;
  B.push({h:"Die Linie durch alle Karten",t:[um>=8?"Die meisten deiner Karten liegen auf dem Kopf. Bevor etwas Neues dazukommt, darf erst etwas weg. Frag dich in jedem Monat zuerst: Was trage ich noch, das längst vorbei ist? Leg es ab, dann geh los.":um<=4?"Die meisten deiner Karten liegen aufrecht. Vieles davon ist schon in dir da, du darfst es leben. Fang an, auch wenn du dich noch nicht fertig fühlst.":"Aufrecht und auf dem Kopf halten sich bei dir fast die Waage. Es ist ein Jahr zum Ausatmen und zum Einatmen: In manchen Monaten lässt du etwas los, in den anderen gehst du vor. Beides bringt dich weiter."]});
  ["Januar bis März","April bis Juni","Juli bis September","Oktober bis Dezember"].forEach(function(v,n){
    var D=A.slice(n*3,n*3+3),z={},h=null;D.forEach(function(x){z[x.art]=(z[x.art]||0)+1;if(z[x.art]>1)h=x.art});
    var t;if(h){dran[h]=dran[h]||0;t=dran[h]<2?ART[h].phase[dran[h]++]:BUNT[bunt++]}else t=BUNT[bunt++];
    B.push({h:v,t:[t],karten:D})});
  var F=A.filter(function(x){return x.s.gefallen});
  if(F.length){var sch=F.filter(function(x){return x.s.ort==="schoss"}),bo=F.filter(function(x){return x.s.ort==="boden"}),f=function(L){return liste(L.map(function(x){return x.k.name+" im "+x.m}))},t=[F.length===1?"Eine Karte ist dir beim Mischen von selbst rausgefallen: "+f(F)+". Auf diesen Monat hörst du besonders gut hin.":F.length+" Karten sind dir beim Mischen von selbst rausgefallen. Auf diese Monate hörst du besonders gut hin."];
    if(F.length>1&&sch.length)t.push("In deinen Schoß: "+f(sch)+". Da geht es um dich ganz persönlich.");if(F.length>1&&bo.length)t.push("Auf den Boden: "+f(bo)+". Das holst du in deinen Alltag.");
    B.push({h:"Was sich von selbst gemeldet hat",t:t})}
  if(S.stand&&(S.stand.x||S.stand.t.length)){var P=S.stand.t.map(function(x){return STAND[x].w});
    B.push({h:"Wo du losgegangen bist",t:["Das hast du vor deiner ersten Karte festgehalten: "+[P.length?"„"+P.join("“ und „")+"“":"",S.stand.x?"„"+S.stand.x+"“":""].filter(Boolean).join(". ")+(S.stand.x&&/[.!?]$/.test(S.stand.x)?"":"."),"Lies es dir noch mal durch und schau, was davon schon leichter geworden ist. Den Rest nimmst du dir Monat für Monat vor."]})}
  B.push({h:"Dein Satz für 2027",satz:klar?T.satz:"Ich komme immer wieder zu mir zurück.",t:["Leg ihn neben deinen dreizehnten Wunsch. Such dir jetzt den Monat aus, der am besten zu diesem Wunsch passt, und trag dir für seinen Ersten eine halbe Stunde nur für dich ein."]});
  // erst jede Karte einzeln, dann das ganze Jahr
  var M=B.filter(function(b){return b.karten});M[0].auftakt="Dein Jahr in zwölf Karten";
  return M.concat(B.filter(function(b){return !b.karten}))}
function auswertungZeigen(z,druck){
  auswertung().forEach(function(b){var a=el("section",b.oben?"oben":"");if(b.auftakt)a.append(el("h2",null,b.auftakt));a.append(el(druck?"h2":b.oben?"h2":"h3",null,b.h));
    if(b.karten&&!druck){var r=el("div","drei");b.karten.forEach(function(x){var q=el("div"),c=el("span","bild");c.innerHTML='<span class="seite '+(x.s.um?"kopf":"")+'">'+vorn(x.k)+'</span>';q.append(c,el("small",null,x.m));r.append(q)});a.append(r)}
    if(b.satz)a.append(el("p","satz",b.satz));b.t.forEach(function(x){a.append(el("p",null,x))});
    if(b.karten&&druck)a.append(el("p","notiz",liste(b.karten.map(function(x){return x.m+": "+x.k.name+(x.s.um?" (auf dem Kopf)":"")}))));
    if(b.karten&&!druck)b.karten.forEach(function(x){var q=el("div","einzeln");q.append(el("h4",null,x.m+": "+x.k.name+(x.s.um?", auf dem Kopf":"")),el("p",null,x.s.um?x.k.ab:x.k.auf));a.append(q)});
    z.append(a)})}

/* ---- 6. Januar ---- */
function schluss(s){
  var fehlt=[];for(var i=1;i<=12;i++)if(!fertig(i))fehlt.push(i);
  kopf("Ein Wunsch","ist noch da","6. Januar");
  if(fehlt.length){s.append(el("p",null,(fehlt.length===1?"Eine Nacht ist noch offen.":"Es sind noch "+fehlt.length+" Nächte offen.")+" Hol sie in Ruhe nach, jeden Tag eine. Dein letzter Zettel wartet so lange auf dich."));
    if(dran(fehlt[0]))s.append(knopf("Nacht nachholen",function(){abend(fehlt[0])}));else s.append(el("p","leise","Für heute ist es genug. Morgen geht es hier weiter."));return}
  function auf(neu){s.textContent="";var h=el("div","blatt offen");h.append(el("span",null,S.wuensche[0]));if(S.wuensche[0].length>90)h.classList.add("lang");h.style.setProperty("--r","-1deg");riss(h);
    s.append(el("p",null,"Zwölf Wünsche hast du abgegeben. Dieser hier ist deiner."),h,el("p",null,"Das ist deine Richtung für dieses Jahr, und um diesen Wunsch kümmerst du dich selbst. Mach heute den ersten kleinen Schritt dafür."));var aw=el("div");aw.id="auswertung";auswertungZeigen(aw);s.append(aw,el("p",null,"Und wenn der Alltag wieder laut wird, komm zurück zu dir. In Breathing Bones atme ich mit dir, so oft du es brauchst."));
    var l=el("a","knopf still","Zu Breathing Bones");l.href="https://mareikekrohnen.de/breathing-bones/?quelle=rauhnaechte";l.style.cssText="display:inline-block;text-decoration:none";s.append(l);hin(h);
    if(neu&&!ruhig){h.animate([{opacity:0,transform:"scale(.92) rotate(-1deg)"},{opacity:1,transform:"scale(1) rotate(-1deg)"}],{duration:900,easing:"ease-out"});[].forEach.call(s.children,function(x){if(x!==h)x.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:2600,easing:"ease-out"})})}
    kommen(aw);
    // sobald sie bei ihren Karten ankommt, wechselt das Lied
    if(window.IntersectionObserver){var lw=new IntersectionObserver(function(E){if(!E.some(function(e){return e.isIntersecting}))return;lw.disconnect();if(!aw.isConnected)return;beiLegung=true;liedWechsel()},{rootMargin:"0px 0px -55% 0px"});lw.observe(aw)}}
  /* Die Auswertung kommt Stück für Stück, wenn sie hinscrollt */
  function kommen(aw){if(ruhig||!window.IntersectionObserver)return;var io=new IntersectionObserver(function(E){E.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);e.target.classList.add("da")})},{rootMargin:"0px 0px -8% 0px"});[].forEach.call(aw.children,function(x){x.classList.add("kommt");io.observe(x)})}
  if(S.letzter)return auf();
  var z=el("div","zettel"),b=el("button");b.type="button";b.setAttribute("aria-label","Letzten Zettel öffnen");zettelBild(b);b.style.width="11rem";b.style.height="8.4rem";var geht=false;
  b.onclick=async function(){if(geht)return;geht=true;S.letzter=true;sichern();liedWechsel();s.textContent="";var buehne=el("div");buehne.id="aufgehen";s.append(buehne);buehne.scrollIntoView({block:"center",behavior:ruhig?"auto":"smooth"});hin(buehne);
    if(!ruhig)await entfalten(buehne,S.wuensche[0]);if(!s.isConnected||nacht!==13)return;auf(true);weg()};z.append(b);
  s.append(el("p",null,"Mach ihn auf, wenn du so weit bist."),z,knopf("Zettel öffnen",b.onclick));if(!ton)s.append(knopf("Mit Musik öffnen",function(){S.letzter=true;musikAn();b.onclick()},true));hin(b)
}

function jahr(){
  var j=$("jahrkarten"),da=Object.keys(S.naechte).some(function(n){return S.naechte[n].karte});$("jahr").hidden=!da;j.textContent="";
  MONATE.forEach(function(m,i){var a=S.naechte[i+1],k=a&&a.karte&&karte(a.karte),b=el(k?"button":"div"),q=el("span","bild");
    if(k){q.innerHTML='<span class="seite '+(a.um?"kopf":"")+'">'+vorn(k)+'</span>';b.setAttribute("aria-label",m+": "+k.name);b.onclick=function(){abend(i+1);$("abend").scrollIntoView()}}
    b.append(q,el("span",null,m));if(k&&a.ort)b.append(el("small",null,(a.ort==="schoss"?"Schoß":"Boden")+", Bild "+(a.sicht?"oben":"unten")));j.append(b)})
}

/* ---- Musik: ein festes Lied für die Nächte, eins für den dreizehnten Wunsch, eins für die ganze Legung. Startet nur auf Knopfdruck ---- */
var ton,LIEDER={naechte:"musik/naechte.mp3",wunsch:"musik/wunsch.mp3",legung:"musik/legung.mp3"},beiLegung=false,BLENDE=7;
function liedJetzt(){return nacht===13&&S.letzter?beiLegung?LIEDER.legung:LIEDER.wunsch:LIEDER.naechte}
function musikAus(){if(!ton)return;var o=ton;ton=null;clearInterval(o.u);o.g.gain.setTargetAtTime(0,o.c.currentTime,.6);setTimeout(function(){o.P.forEach(function(x){x.a.pause()});o.c.close()},2600);$("musik").textContent="Musik an";$("musik").setAttribute("aria-pressed","false")}
function musikAn(){
  if(ton)return;var c;try{c=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  var g=c.createGain(),o={c:c,g:g,i:0};g.connect(c.destination);
  // zwei Spieler, beide im selben Klick geweckt: nur so darf das iPhone später von selbst überblenden
  o.P=[0,1].map(function(){var a=new Audio(),v=c.createGain();a.preload="auto";a.src=liedJetzt();v.gain.value=0;c.createMediaElementSource(a).connect(v);v.connect(g);return {a:a,v:v}});
  o.P[1].a.play().then(function(){if(o.i===0)o.P[1].a.pause()}).catch(function(){});
  o.spiel=function(quelle,dauer){var alt=o.P[o.i],n=o.P[o.i=1-o.i],t=c.currentTime;o.quelle=quelle;alt.v.gain.cancelScheduledValues(t);alt.v.gain.setValueAtTime(alt.v.gain.value,t);alt.v.gain.linearRampToValueAtTime(0,t+dauer);setTimeout(function(){if(o.P[o.i]!==alt)alt.a.pause()},dauer*1000+200);
    if(n.a.getAttribute("src")!==quelle)n.a.src=quelle;else n.a.currentTime=0;n.v.gain.cancelScheduledValues(t);n.v.gain.setValueAtTime(0,t);n.v.gain.linearRampToValueAtTime(1,t+Math.min(4,dauer));n.a.play().catch(function(){})};
  ton=o;o.quelle=liedJetzt();o.P[0].v.gain.linearRampToValueAtTime(1,c.currentTime+3);o.P[0].a.play().catch(function(){if(ton===o)musikAus()});
  o.u=setInterval(function(){var a=o.P[o.i].a;if(a.duration&&a.currentTime>a.duration-BLENDE)o.spiel(o.quelle,BLENDE-.5)},500);
  $("musik").textContent="Musik aus";$("musik").setAttribute("aria-pressed","true")}
/* Läuft die Musik schon, blendet sie ins passende Lied. Ist sie aus, bleibt sie aus */
function liedWechsel(){if(ton&&ton.quelle!==liedJetzt())ton.spiel(liedJetzt(),4)}
$("musik").onclick=function(){if(ton)musikAus();else musikAn()};
document.addEventListener("visibilitychange",function(){if(!ton)return;var a=ton.P[ton.i].a;if(document.hidden)a.pause();else{ton.c.resume();a.play().catch(function(){})}});

/* Karten und Notizen für den Blick zurück sichern (Druckansicht, als PDF speicherbar) */
$("mitnehmen").onclick=async function(){
  var d=$("druck");if(d)d.remove();d=el("div");d.id="druck";var h=el("h1",null,"Meine Rauhnächte ");h.append(el("em",null,"für 2027"));d.append(h);
  if(S.letzter){var w=el("p",null,"Mein dreizehnter Wunsch: ");w.append(el("em",null,S.wuensche[0]));w.style.whiteSpace="pre-wrap";d.append(w)}
  var B=[];MONATE.forEach(function(m,i){var a=S.naechte[i+1],k=a&&a.karte&&karte(a.karte);if(!k)return;var r=el("article"),x=el("div"),l=el("div");
    if(k.bild){var b=el("img",a.um?"kopf":"");b.src="karten/"+k.id+".jpg";b.alt="";l.append(b);B.push(b.decode().catch(function(){}))}
    x.append(el("h2",null,m+": "+k.name+(a.um?", auf dem Kopf":"")),el("p",null,k.allg),el("p",null,"Sonnenseite: "+k.sonne+" Schattenseite: "+k.schatten),el("p",null,(a.um?k.ab:k.auf)+(satzFuer(a)?" "+satzFuer(a):"")));if(a.ort)x.append(el("p",null,fiel(a)+". "+FALL[a.ort][1]+" "+FALL[a.sicht?"offen":"verdeckt"][1]));if(a.notiz)x.append(el("p","notiz",a.notiz));r.append(l,x);d.append(r)});
  if(S.letzter){var aw=el("div");auswertungZeigen(aw,true);d.append(aw)}document.body.append(d);await Promise.all(B);window.print()};

/* ---- Durchspielen zum Testen, nur auf dem eigenen Rechner (?probe=1) ---- */
function probe(){
  offen=S.tag||0;tagNr=S.nr||offen;
  if(!S.gefaltet&&!S.wuensche.join(""))S.wuensche=["Einen Abend in der Woche nur für mich","Ans Meer fahren","Wieder tanzen","Mehr lachen","Mich zu Hause wieder wohlfühlen","Früher ins Bett gehen","Ein Wochenende allein","Freundinnen, bei denen ich ich sein darf","Einen Ort, an dem ich zur Ruhe komme","Öfter barfuß laufen","Leichter Nein sagen","Ein Fest feiern","Mir selbst glauben"];
  var l=el("div");l.style.cssText="position:fixed;z-index:9;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:.2rem;justify-content:center;align-items:center;padding:.3rem;background:rgba(6,15,18,.92);font:.9rem Jost,sans-serif;color:#A9BFBC";
  function k(t,f){var b=knopf(t,f,true);b.style.cssText="margin:.2rem;padding:.6rem 1rem;font-size:.9rem";l.append(b);return b}
  l.append(el("span",null,"Nur zum Testen:"));
  k("Von vorn",function(){localStorage.removeItem(KEY);location.reload()});
  k("Nächster Tag",function(){if(!S.gefaltet)return;S.nr=tagNr=tagNr+1;S.tag=offen=stufe(tagNr);sichern();abend(naechste());scrollTo(0,0)});
  k("Zum 6. Januar",function(){if(!S.gefaltet)return;for(var n=1;n<13;n++)if(!fertig(n)){if(!(S.naechte[n]||{}).verbrannt)S.wuensche.pop();var da=Object.keys(S.naechte).map(function(i){return S.naechte[i].karte});
    S.naechte[n]={verbrannt:true,karte:mischen(KARTEN.filter(function(c){return da.indexOf(c.id)<0}))[0].id,um:!zufall(2)};S.naechte[n].fuer=passend(karte(S.naechte[n].karte));if(!zufall(3)){S.naechte[n].gefallen=true;S.naechte[n].sicht=!zufall(2);S.naechte[n].ort=zufall(2)?"schoss":"boden"}}S.nr=tagNr=Math.max(13,tagNr+1);S.tag=offen=13;sichern();abend(13);scrollTo(0,0)});
  k("Karte fällt: "+(FALLEN?"immer":"Zufall"),function(){FALLEN=!FALLEN;this.textContent="Karte fällt: "+(FALLEN?"immer":"Zufall")});
  document.body.append(l);document.body.style.paddingBottom="4rem"}

/* ---- Als App aufs Handy ---- */
var IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1), HANDY=IOS||/Android/.test(navigator.userAgent),
  ALSAPP=matchMedia("(display-mode:standalone)").matches||navigator.standalone===true, angebot=null;
function appKnopf(){
  var a=$("app");if(ALSAPP||!(angebot||HANDY)){a.hidden=true;return}
  a.hidden=false;$("appvorher").hidden=!!S.gefaltet;if(!S.gefaltet)$("anfang").insertBefore(a,$("wuensche"));else document.querySelector("main").append(a)}
$("appknopf").onclick=async function(){
  if(angebot){var x=angebot;angebot=null;x.prompt();var w=await x.userChoice;if(w.outcome==="accepted")$("app").hidden=true;return}
  var l=$("appweg");l.textContent="";
  (/Instagram|FBAN|FBAV/.test(navigator.userAgent)?["Tipp oben auf die drei Punkte und dann auf „Im Browser öffnen“.","Tipp dort noch mal auf diesen Knopf, dann zeige ich dir den Rest."]:
   IOS?["Tipp auf das Teilen-Zeichen, das Viereck mit dem Pfeil nach oben. Siehst du es nicht, liegt es hinter den drei Punkten.","Such in der Liste „Zum Home-Bildschirm“ und tipp drauf.","Tipp auf „Hinzufügen“. Ab dann öffnest du deine Rauhnächte immer über dieses Symbol."]:
   ["Tipp im Browser auf die drei Punkte.","Tipp auf „Zum Startbildschirm hinzufügen“ oder „App installieren“.","Ab dann öffnest du deine Rauhnächte über dieses Symbol."]).forEach(function(z){l.append(el("li",null,z))});
  l.hidden=false;
  /* Auf dem iPhone hat die App einen eigenen Speicher. Der Login reist deshalb in der Adresse des Symbols mit, Wünsche und Karten kommen aus dem Speicher */
  if(IOS&&SK){hochladen();history.replaceState(null,"",location.pathname+"#mit="+SK)}
};
addEventListener("beforeinstallprompt",function(e){e.preventDefault();angebot=e;if(S)appKnopf()});
addEventListener("appinstalled",function(){$("app").hidden=true});
function mitgebracht(){var m=/^#mit=([a-z2-9]{16})$/.exec(location.hash);if(m)history.replaceState(null,"",location.pathname+location.search);return m?m[1]:""}

/* ---- Login: E-Mail und Code aus der Mail ---- */
function anmelden(){
  $("zu").hidden=false;var f=$("login"),m=$("loginmeldung");
  async function rufe(weg,daten){var r=await fetch(DIENST+weg,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(daten)});return {status:r.status,j:await r.json()}}
  f.onsubmit=async function(e){e.preventDefault();var mail=$("lmail").value.trim(),code=$("lcode").value.trim();
    if(!mail||!code){m.textContent="Trag deine E-Mail und deinen Code ein, beides steht in deiner Mail von mir.";return}
    m.textContent="Einen Moment …";
    if(LOKAL){location.href="?probe=kauf";return}
    try{var a=await rufe("/login",{mail:mail,code:code});if(a.j.k){localStorage.setItem(KEY+"-k",a.j.k);location.reload();return}
      m.textContent=a.status===403?"Das passt noch nicht zusammen. Nimm die E-Mail, mit der du gekauft hast, und schau dir den Code noch mal genau an.":"Gerade klappt es nicht. Versuch es gleich noch mal."}
    catch(x){m.textContent="Du bist gerade offline. Geh kurz ins Netz und versuch es noch mal."}};
  $("vergessen").onclick=async function(){var mail=$("lmail").value.trim();if(!/^\S+@\S+\.\S+$/.test(mail)){m.textContent="Trag oben deine E-Mail ein, dann schicke ich dir deinen Login noch mal.";$("lmail").focus();return}
    if(LOKAL){m.textContent="In der Vorschau geht keine Mail raus.";return}
    try{await rufe("/neu",{mail:mail});m.textContent="Wenn du dabei bist, kommt gleich eine Mail mit deinem Login. Schau auch im Spam nach."}catch(x){m.textContent="Du bist gerade offline. Geh kurz ins Netz und versuch es noch mal."}}}

/* ---- Los ---- */
async function start(){
  laden();var mit=mitgebracht(),geraet=heute();
  if(LOKAL&&frage.has("login"))return anmelden();
  if(LOKAL){tagNr=frage.has("tag")?Math.max(0,+frage.get("tag")||0):geraet;offen=stufe(tagNr);if(PROBE)probe()}
  else{
    var k=frage.get("k")||mit;try{if(k)localStorage.setItem(KEY+"-k",k);else k=localStorage.getItem(KEY+"-k")}catch(e){}
    if(frage.get("k"))history.replaceState(null,"",location.pathname);
    if(!k)return anmelden();
    try{var r=await fetch(DIENST+"/stand?k="+encodeURIComponent(k));if(r.status===403){try{localStorage.removeItem(KEY+"-k")}catch(e){}return anmelden()}var j=await r.json();tagNr=j.ok?j.tag:geraet;FREI=!!j.vorschau;offen=FREI?13:stufe(tagNr)}
    catch(e){if(!S.gefaltet)return anmelden();tagNr=geraet;offen=stufe(tagNr)}
    SK=k;try{var q=JSON.parse(localStorage.getItem(KEY+"-v")||"[0,false]");V=q[0];OFFEN=q[1]}catch(e){}
    try{await herunterladen()}catch(e){if(!S.gefaltet&&!S.wuensche.join("").trim()&&!V)$("ohnenetz").hidden=false}
    addEventListener("online",hochladen);
    /* Beim Weglegen sichern, beim Zurückkommen schauen, ob ein anderes Gerät weiter ist */
    document.addEventListener("visibilitychange",function(){if(document.hidden)hochladen();else if(!$("stand")&&!$("feuer"))herunterladen().then(function(neu){if(neu)location.reload()}).catch(function(){})});
    /* Bleibt die App über Nacht offen, ist am nächsten Abend trotzdem der richtige Tag dran */
    document.addEventListener("visibilitychange",function(){if(!document.hidden&&heute()!==geraet&&!$("stand"))location.reload()});
  }
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
  if("serviceWorker" in navigator&&(!RECHNER||frage.has("app")))navigator.serviceWorker.register("sw.js").catch(function(){});
  appKnopf();S.gefaltet?abend(naechste()):anfang()
}
start();
})();
