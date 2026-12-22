/* Rauchschwaden im Hintergrund und das Licht, das dem Zeiger folgt. window.licht(x,y) schickt es an eine Stelle. */
(function(){
"use strict";
var ruhig=matchMedia("(prefers-reduced-motion:reduce)").matches,el=document.getElementById("licht");
var zx=innerWidth/2,zy=innerHeight*.28,x=zx,y=zy;
window.licht=function(a,b){zx=a;zy=b;if(!laeuft)setzen(true)};
addEventListener("pointermove",function(e){licht(e.clientX,e.clientY)},{passive:true});
addEventListener("pointerdown",function(e){licht(e.clientX,e.clientY)},{passive:true});
function setzen(sofort){var k=sofort?1:.07;x+=(zx-x)*k;y+=(zy-y)*k;if(el)el.style.transform="translate("+x+"px,"+y+"px)"}
var laeuft=false,c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:true});
if(el)el.style.transition="none";
var V="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
var F="precision highp float;uniform vec2 r;uniform float t;uniform vec2 l;"+
"float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}"+
"float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}"+
"float m(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}"+
"void main(){vec2 u=gl_FragCoord.xy/r.y;vec2 q=u*vec2(1.25,2.3)+vec2(-t*.035,-t*.012);"+
"vec2 w=vec2(m(q+t*.018),m(q+vec2(5.2,1.3)-t*.014));"+
"float d=m(q+2.1*w+vec2(-t*.02,0.));"+
"float s=smoothstep(.42,.86,d+.16*(w.x-.5));"+                       // Schwaden mit klarer Luft dazwischen
"float f=pow(1.-abs(2.*m(q*1.3+3.*w)-1.),7.)*.55;s=clamp(s+f*s*1.4,0.,1.);"+  // feine helle Faeden
"float e=exp(-pow(length(u-l/r.y)*3.,2.));"+                        // Licht im Rauch
"vec3 k=mix(vec3(.36,.55,.55),vec3(.62,.75,.73),f);k=mix(k,vec3(.80,.58,.31),e*.75);"+
"float a=s*(.34+.1*e);gl_FragColor=vec4(k*a,a);}";
function bau(a,s){var o=g.createShader(a);g.shaderSource(o,s);g.compileShader(o);return o}
var P=g&&g.createProgram();
if(g){g.attachShader(P,bau(g.VERTEX_SHADER,V));g.attachShader(P,bau(g.FRAGMENT_SHADER,F));g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))g=null}
if(g){
  c.setAttribute("aria-hidden","true");c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:0";document.body.prepend(c);
  document.querySelectorAll(".nebel").forEach(function(n){n.remove()});
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  var o=g.getAttribLocation(P,"p");g.enableVertexAttribArray(o);g.vertexAttribPointer(o,2,g.FLOAT,false,0,0);
  var ur=g.getUniformLocation(P,"r"),ut=g.getUniformLocation(P,"t"),ul=g.getUniformLocation(P,"l");
}
var S=.4,start=Math.random()*400;
function groesse(){if(!g)return;c.width=Math.max(2,innerWidth*S);c.height=Math.max(2,innerHeight*S);g.viewport(0,0,c.width,c.height);if(!laeuft)malen(0)}
function malen(t){if(!g)return;g.uniform2f(ur,c.width,c.height);g.uniform1f(ut,start+t/1000);g.uniform2f(ul,x*S,(innerHeight-y)*S);g.drawArrays(g.TRIANGLES,0,3)}
addEventListener("resize",groesse);setzen(true);groesse();
if(ruhig){window.licht=function(a,b){zx=a;zy=b;setzen(true);malen(0)};return}
laeuft=true;var letzte=0;
(function bild(t){setzen();if(t-letzte>32){letzte=t;malen(t)}requestAnimationFrame(bild)})(0);
})();
