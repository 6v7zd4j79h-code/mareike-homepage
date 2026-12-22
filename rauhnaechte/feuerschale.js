/* Belebt das Bild mit der Feuerschale: Flammen züngeln, Rauch zieht, Glut strömt nach oben. Ohne WebGL oder bei „weniger Bewegung“ bleibt das Bild stehen. */
(function(){
"use strict";
var f=document.getElementById("feuerbild"),img=f&&f.querySelector("img");
if(!f||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
var B=896,H=1088,c=document.createElement("canvas"),e=document.createElement("canvas"),g=c.getContext("webgl",{premultipliedAlpha:false}),z=e.getContext("2d");
if(!g)return;
c.width=B;c.height=H;e.width=B/1.4|0;e.height=H/1.4|0;[c,e].forEach(function(x){x.setAttribute("aria-hidden","true")});
var F="precision highp float;uniform sampler2D b;uniform float t;varying vec2 v;"+
"float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}"+
"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"+
"float m(vec2 p){return n(p)*.55+n(p*2.1+3.)*.3+n(p*4.3+7.)*.15;}"+
"void main(){vec2 p=v*vec2(896.,1088.);"+                              // Bildpunkte, y nach unten
"float fl=smoothstep(95.,30.,abs(p.x-460.))*smoothstep(520.,585.,p.y)*smoothstep(690.,630.,p.y);"+   // wo die Flammen sind
"float ra=smoothstep(170.,60.,abs(p.x-530.))*smoothstep(180.,320.,p.y)*smoothstep(640.,540.,p.y);"+   // wo der Rauch zieht
"vec2 d=vec2(m(vec2(p.x*.03,p.y*.022+t*2.1))-.5,m(vec2(p.x*.026+9.,p.y*.02+t*1.8))-.5)*vec2(26.,34.)*fl;"+
"d+=vec2(m(vec2(p.x*.012,p.y*.009+t*.35))-.5,m(vec2(p.x*.01+4.,p.y*.008+t*.3))-.5)*vec2(46.,26.)*ra;"+
"vec3 k=texture2D(b,(p+d)/vec2(896.,1088.)).rgb;"+
"float y=(656.-p.y)/270.,x=(p.x-458.)/82.;"+                           // neue Flammenzungen, die nach oben schlagen
"float w=m(vec2(x*1.9,y*2.1-t*1.75))+.45*m(vec2(x*4.2+5.,y*3.6-t*2.7));"+
"float s=1.-x*x*(1.+1.6*max(y,0.));float a=clamp(s*1.25+w*1.15-1.12-y*1.3,0.,1.)*smoothstep(-.02,.1,y)*step(0.,s);"+
"vec3 q=mix(vec3(.92,.30,.05),vec3(1.,.70,.24),smoothstep(.05,.5,a));q=mix(q,vec3(1.,.95,.74),smoothstep(.5,1.,a));"+
"k+=q*smoothstep(0.,.35,a)*.85;"+
"float fk=.82+.36*m(vec2(t*2.4,3.));float gl=exp(-pow(length((p-vec2(460.,650.))*vec2(1.,1.15))/270.,2.));"+
"k*=1.+gl*(fk-1.)*1.5;k+=vec3(.20,.10,.03)*gl*fk*.55;gl_FragColor=vec4(k,1.);}";
function bau(a,s){var o=g.createShader(a);g.shaderSource(o,s);g.compileShader(o);return o}
var P=g.createProgram();g.attachShader(P,bau(g.VERTEX_SHADER,"attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}"));g.attachShader(P,bau(g.FRAGMENT_SHADER,F));g.linkProgram(P);
if(!g.getProgramParameter(P,g.LINK_STATUS))return;
g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);var o=g.getAttribLocation(P,"p");g.enableVertexAttribArray(o);g.vertexAttribPointer(o,2,g.FLOAT,false,0,0);
var ut=g.getUniformLocation(P,"t"),G=[],an=false,da=false,alt=0,sch=1/1.4;
function glut(vorlauf){var r=Math.random(),q={x:460+(Math.random()-.5)*95,y:640-Math.random()*20,v:70+Math.random()*110,s:r<.12?3.4:r<.45?2.2:1.3,a:0,l:3.2+Math.random()*4.2,p:Math.random()*6.28,d:(Math.random()-.5)*26};if(vorlauf)q.vor=Math.random()*q.l;return q}
function schritt(q,dt,t){q.a+=dt;q.y-=q.v*dt*(1-.35*q.a/q.l);q.x+=(q.d+Math.sin(t*1.3+q.p+q.y*.012)*34)*dt*Math.min(1,q.a)}
for(var i=0;i<95;i++){var q=glut(true);for(var s=0;s<q.vor;s+=.1)schritt(q,.1,s);G.push(q)}
function bild(ms){if(!an)return;requestAnimationFrame(bild);if(ms-alt<30)return;var dt=Math.min(.1,(ms-alt)/1000),t=ms/1000;alt=ms;
  g.uniform1f(ut,t%600);g.drawArrays(g.TRIANGLES,0,3);
  z.setTransform(sch,0,0,sch,0,0);z.clearRect(0,0,B,H);z.globalCompositeOperation="lighter";
  G.forEach(function(q,i){schritt(q,dt,t);if(q.a>q.l){G[i]=glut();return}
    var u=q.a/q.l,h=Math.min(1,q.a*4)*Math.pow(1-u,.8)*(.72+.28*Math.sin(t*9+q.p*5)),r=q.s*(1-u*.45),v=z.createRadialGradient(q.x,q.y,0,q.x,q.y,r*5);
    v.addColorStop(0,"rgba(255,"+(214-u*90|0)+",120,"+h+")");v.addColorStop(.22,"rgba(255,"+(160-u*70|0)+",50,"+h*.6+")");v.addColorStop(1,"rgba(230,80,20,0)");z.fillStyle=v;z.beginPath();z.arc(q.x,q.y,r*5,0,7);z.fill()});}
function start(){if(da)return;var x=new Image();x.onload=function(){g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,x);da=true;f.append(c,e);
  new IntersectionObserver(function(E){var s=E[E.length-1].isIntersecting;if(s&&!an){an=true;requestAnimationFrame(bild)}else if(!s)an=false},{rootMargin:"120px"}).observe(f)};x.src="feuer-still.webp"}
start();
})();
