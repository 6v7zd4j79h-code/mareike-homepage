/* Feuer hören: startet nur auf Knopfdruck, blendet nach 75 Sekunden aus und hört auf, sobald das Feuer aus dem Bild ist. Der Klang entsteht im Browser. */
(function(){
"use strict";
var k=document.getElementById("feuerton"),A=window.AudioContext||window.webkitAudioContext,c,q,g,uhr;
if(!k)return;if(!A){k.hidden=true;return}
/* Tiefes Fauchen, leises Zischen und Knacken in Schüben: viele feine, wenige kräftige Knackser, jeder mit eigener Farbe */
window.knisterProbe=function(sr,sek){
  var n=sr*sek|0,L=new Float32Array(n),R=new Float32Array(n),t1=0,t2=0,h1=0,i,z=Math.random;
  for(i=0;i<n;i++){var w=z()*2-1;t1+=(w-t1)*.012;t2+=(t1-t2)*.02;h1+=(w-h1)*.25;var at=.7+.3*Math.sin(i/sr*1.1)*Math.sin(i/sr*.37+1),s=t2*1.5*at+(w-h1)*.0022*at;L[i]=s;R[i]=s}
  var t=.15;while(t<sek-.2){var viele=z()<.22?3+z()*9|0:1;
    for(var j=0;j<viele;j++){var p=(t+j*(.008+z()*.045))*sr|0,gross=z()<.07,l=(gross?.14+z()*.12:.012+z()*z()*.07),d=sr*(gross?.006+z()*.012:.0008+z()*.003),f=2*Math.PI*(gross?500+z()*900:1400+z()*4200)/sr,r=z(),a=0,b=0,ph=z()*6;
      for(i=0;i<d*7&&p+i<n;i++){a+=((z()*2-1)-a)*.6;b=(a*.65+Math.sin(ph+f*i)*.35)*Math.exp(-i/d)*l*Math.min(1,i/3);L[p+i]+=b*(.55+.45*r);R[p+i]+=b*(1-.45*r)}}
    t+=-Math.log(1-z())*.13}
  var m=sr*.4|0;for(i=0;i<m;i++){var u=Math.min(1,i/m);L[i]*=u;R[i]*=u;L[n-1-i]*=u;R[n-1-i]*=u}
  return [L,R]};
function aus(){if(!q)return;clearTimeout(uhr);var s=q,v=g;q=null;v.gain.setTargetAtTime(0,c.currentTime,.35);setTimeout(function(){s.stop();if(!q)c.suspend()},1800);k.textContent="Feuer hören";k.setAttribute("aria-pressed","false")}
function an(){c=c||new A();c.resume();var d=knisterProbe(c.sampleRate,75),b=c.createBuffer(2,d[0].length,c.sampleRate);b.getChannelData(0).set(d[0]);b.getChannelData(1).set(d[1]);
  q=c.createBufferSource();g=c.createGain();q.buffer=b;g.gain.setValueAtTime(0,c.currentTime);g.gain.linearRampToValueAtTime(.9,c.currentTime+1.2);q.connect(g);g.connect(c.destination);q.start();uhr=setTimeout(aus,73000);k.textContent="Feuer leise machen";k.setAttribute("aria-pressed","true")}
k.onclick=function(){q?aus():an()};
document.addEventListener("visibilitychange",function(){if(document.hidden)aus()});
if(window.IntersectionObserver)new IntersectionObserver(function(e){if(!e[e.length-1].isIntersecting)aus()}).observe(document.getElementById("feuerbild"));
})();
