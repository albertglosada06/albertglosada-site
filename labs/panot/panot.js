/* Panot: nine Barcelona paving tiles in relief, to look at one by one and to lay on a street. One quad and two shaders: every pixel
   finds its tile, reads the relief and is lit. Units are centimetres; a tile's top is at z = 0 and it is 4 cm thick.
   Views: "all" (the collection on a pale table), "one" (a tile to turn, with its page) and "street" (that tile laid, with sun and rain).
   relief.js has the drawings, tiles.js the words. */
(async function () {
  "use strict";
  var R = Math.PI / 180, SQ = 20, AP = 12.5, SIDE = AP * 2 / Math.sqrt(3), G = 64, LAT = 41.39 * R;
  var $ = function (id) { return document.getElementById(id); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ramp = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var cv = $("floor"), still = matchMedia("(prefers-reduced-motion:reduce)");
  var gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  /* ---------- the words: English in the page and in tiles.js, the other two in words.js ---------- */
  // the language: the one chosen here before, or the first of the browser's that we have, or English
  var TONGUES = [["ca", "Català"], ["es", "Español"], ["en", "English"]], spoken = function (l) { return TONGUES.some(function (t) { return t[0] === l; }); }, lang = (function () {
    var l; try { l = localStorage.getItem("panot-lang"); } catch (e) {}
    return spoken(l) ? l : (navigator.languages || [navigator.language || ""]).map(function (x) { return x.slice(0, 2).toLowerCase(); }).find(spoken) || "en"; })();
  function w(s) { var e = lang !== "en" && WORDS[s]; return e ? e[lang === "es" ? 0 : 1] : s; }
  function deep(o) { return typeof o === "string" ? w(o) : Array.isArray(o) && typeof o[0] !== "number" ? o.map(deep) : o; } // the numbers of a colour stay the same array
  var FIRST = { tiles: TILES.map(function (t) { return Object.assign({}, t); }), line: LINE.slice(), nodes: [], labels: [] };
  (function () { var n, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, function (n) { return /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName) || !n.data.trim() ? 2 : 1; });
    while ((n = walk.nextNode())) FIRST.nodes.push([n, /^\s*/.exec(n.data)[0], n.data.trim().replace(/\s+/g, " "), /\s*$/.exec(n.data)[0]]);
    document.querySelectorAll("[aria-label]").forEach(function (e) { FIRST.labels.push([e, e.getAttribute("aria-label")]); }); })();
  function speak() { document.documentElement.lang = lang; FIRST.nodes.forEach(function (n) { n[0].data = n[1] + w(n[2]) + n[3]; }); FIRST.labels.forEach(function (l) { l[0].setAttribute("aria-label", w(l[1])); });
    FIRST.tiles.forEach(function (t, i) { Object.keys(t).forEach(function (k) { TILES[i][k] = deep(t[k]); }); }); FIRST.line.forEach(function (l, i) { LINE[i] = deep(l); });
    document.querySelectorAll("site-closing").forEach(function (c) { c.lang = lang; }); document.querySelectorAll(".lang").forEach(function (n) { n.setAttribute("aria-label", w("Language")); Array.from(n.children).forEach(function (b) { b.setAttribute("aria-pressed", b.lang === lang); }); }); }
  document.querySelectorAll(".lang").forEach(function (n) { TONGUES.forEach(function (t) { var b = document.createElement("button"), a = document.createElement("abbr"), s = document.createElement("span"); b.type = "button"; b.lang = t[0]; b.setAttribute("aria-label", t[1]); s.textContent = t[1]; a.textContent = t[0].toUpperCase(); b.append(s, a); b.onclick = function () { turn(t[0]); }; n.append(b); }); });
  speak(); var turn = function () {}; // filled in below, once there is something to lay out again
  if (!gl) { $("hint").textContent = w("This piece needs WebGL 2, which this browser does not offer."); return; }

  // shared by the two views: the relief of a tile, its stone, and the prism it is cut from
  var HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
out vec4 o;
uniform vec2 res; uniform vec3 eye; uniform mat3 cam; uniform float zoom, time;
uniform sampler2DArray maps; uniform sampler2D noise, stone, stoneN; uniform float sizes[9], depths[9]; uniform vec2 rims[9]; uniform vec3 sunDir, sunCol, amb;
const float SQ=20., AP=12.5, SIDE=14.43376;
float edge(vec2 l,float hex){ l=abs(l); return hex<.5? SQ*.5-max(l.x,l.y) : AP-max(l.x,l.x*.5+l.y*.8660254); }
float away(vec2 l,float hex){ // true distance to the tile from outside it, so what surrounds a corner is round
  if(hex<.5) return length(max(abs(l)-SQ*.5,0.)); l=abs(l.yx); l-=2.*min(dot(vec2(-.8660254,.5),l),0.)*vec2(-.8660254,.5); return max(0.,sign(l.y-AP)*length(l-vec2(clamp(l.x,-SIDE*.5,SIDE*.5),AP))); }
mat2 turn(float hex,float r){ float a=-r*(hex<.5?1.5707963:1.0471976); return mat2(cos(a),-sin(a),sin(a),cos(a)); }

// relief of a tile at a local point: height in cm (0 = top of the tile), slope, shade
struct Rel { float h; vec2 g; float ao; };
Rel relief(vec2 l,float hex,float type,float rot,vec2 dx,vec2 dy){
  mat2 m=turn(hex,rot); int t=int(type); float s=sizes[t]; vec2 u=(m*l)/s; u=vec2(u.x,-u.y)+.5;
  mat2 f=mat2(1.,0.,0.,-1.);
  vec4 v=textureGrad(maps,vec3(u,type),f*(m*dx)/s,f*(m*dy)/s);
  Rel r; r.h=(v.r-1.)*depths[t]; r.g=transpose(m)*((v.gb-.5)*2.*127.5/400.*512./s*depths[t]); r.ao=v.a*2.-1.;
  float e=edge(l,hex); vec2 rim=rims[t]; float k=smoothstep(.1,rim.x,e); r.h-=rim.y*(1.-k); // bevel down to the joint
  float q=clamp((e-.1)/(rim.x-.1),0.,1.); vec2 a=abs(l), nr=hex<.5?(a.x>a.y?vec2(sign(l.x),0.):vec2(0.,sign(l.y))):(a.x>a.x*.5+a.y*.8660254?vec2(sign(l.x),0.):vec2(sign(l.x)*.5,sign(l.y)*.8660254));
  r.g-=nr*rim.y*6.*q*(1.-q)/(rim.x-.1);
  return r; }
float n2(vec2 p){ return texture(noise,p).r; }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
// a photographed concrete, 28 cm across: tone around its average and slope. Every tile takes a different piece of it
struct Stone { vec3 tone; vec2 g; };
Stone stoneAt(vec2 p,float seed){ float a=floor(seed*4.)*1.5707963; mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a)); vec2 u=m*p/28.+vec2(seed*7.31,seed*3.77);
  Stone s; s.tone=texture(stone,u).rgb*2.; vec3 n=texture(stoneN,u).rgb*2.-1.; s.g=transpose(m)*vec2(-n.x,n.y)/max(.3,n.z); return s; }
bool prism(vec3 ro,vec3 rd,float hex,out float tn,out vec3 nor){ // a tile, 4 cm thick, its top at z=0
  float a=-1e9,b=1e9; nor=vec3(0.); int n=hex<.5?2:3; 
  for(int i=0;i<4;i++){ if(i==n+1) break; vec3 ax; float lo,hi;
    if(i==n){ ax=vec3(0,0,1); lo=-4.; hi=0.; } else { float t=hex<.5?float(i)*1.5707963:float(i)*1.0471976; ax=vec3(cos(t),sin(t),0.); hi=(hex<.5?SQ*.5:AP)-.1; lo=-hi; }
    float d=dot(rd,ax), q=dot(ro,ax); if(abs(d)<1e-5){ if(q<lo||q>hi) return false; continue; }
    float t0=(lo-q)/d, t1=(hi-q)/d; vec3 m=-ax; if(t0>t1){ float s=t0; t0=t1; t1=s; m=ax; } if(t0>a){ a=t0; nor=m; } b=min(b,t1); }
  tn=a; return a<b&&b>0.; }
vec3 film(vec3 c){ c*=1.05; return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2)); }

`;
  var FS = `uniform float level, wet, over, focusOn, raining, laidHex; uniform vec3 skyA, skyB, skyC, tint; uniform sampler2D cells;
uniform int nAct; uniform vec4 actC[3]; uniform mat3 actM[3]; uniform vec4 actT[3]; // centre+isHex, matrix, new type/rot, old type/rot
uniform vec4 taps[6]; uniform vec4 pick; uniform float dark;

struct Cell { vec2 c; float hex; float type; float rot; float seed; float gone; };
vec2 hexRound(vec2 p){ // pointy hexagons: axial coordinates
  float r=p.y/(1.5*SIDE), q=p.x/(2.*AP)-r*.5; float s=-q-r;
  float rq=round(q), rr=round(r), rs=round(s); vec3 d=abs(vec3(rq-q,rr-r,rs-s));
  if(d.x>d.y&&d.x>d.z) rq=-rr-rs; else if(d.y>d.z) rr=-rq-rs; return vec2(rq,rr); }
Cell cellAt(vec2 p){
  Cell c; ivec2 id;
  if(laidHex<.5){ vec2 i=floor(p/SQ); c.c=(i+.5)*SQ; c.hex=0.; id=ivec2(i)&63; }
  else { vec2 h=hexRound(p); c.c=vec2((h.x+h.y*.5)*2.*AP,h.y*1.5*SIDE); c.hex=1.; id=(ivec2(h)&63)+ivec2(64,0); }
  vec4 t=texelFetch(cells,id,0)*255.; c.type=floor(t.r+.5); c.rot=floor(t.g+.5); c.seed=t.b/255.; c.gone=t.a>128.?1.:0.; return c; }
float heightAt(vec2 p){ Cell c=cellAt(p); if(c.gone>.5) return -4.; vec2 z=vec2(.03,0.);
  return relief(p-c.c,c.hex,c.type,c.rot,z.xy,z.yx).h+(c.seed-.5)*.06; }

vec3 sky(vec3 d){
  float up=clamp(d.z,0.,1.); vec3 c=mix(skyC,mix(skyB,skyA,smoothstep(.35,1.,up)),smoothstep(0.,.55,up));
  vec2 q=d.xy/max(.25,d.z); float a=n2(q*.3+vec2(.13,.42)+time*.0012)*.62+n2(q*.85-time*.0017)*.26+n2(q*2.3)*.12;
  float cl=smoothstep(mix(.5,.25,over),mix(.72,.55,over),a);
  c*=.8; vec3 lit=amb*1.3+sunCol*.2; c=mix(c,lit*mix(1.,.62,over)*(1.15-.5*smoothstep(.5,.8,a)),cl*.85);
  float s=max(0.,dot(d,sunDir)); c+=sunCol*(pow(s,900.)*7.+pow(s,40.)*.22+pow(s,9.)*.34*dark)*(1.-over*.9)*(1.-cl*.7); return c*1.05; }
vec2 ripples(vec2 p){ vec2 g=vec2(0.);
  if(raining>.01) for(int k=0;k<3;k++){ float s=11.+float(k)*5.; vec2 q=p/s+float(k)*7.3, i=floor(q); vec2 r=h22(i+float(k)*31.);
    float t=time*(.75+.2*float(k))+r.x*9.; vec2 r2=h22(i+floor(t)*13.7); t=fract(t); vec2 d=(q-i-.3-.4*r2)*s; float l=length(d)+1e-3, w=l-t*s*.3;
    g+=d/l*sin(w*5.)*exp(-w*w*2.5)*(1.-t)*(1.-t)*raining*step(r2.x,.75); }
  for(int k=0;k<6;k++){ float t=time-taps[k].z; if(t<0.||t>2.4) continue; vec2 d=p-taps[k].xy; float l=length(d)+1e-3, w=l-t*22.; g+=d/l*sin(w*1.5)*exp(-w*w*.05)*(1.-t/2.4)*.9; }
  return g; }

void main(){
  vec2 s=(gl_FragCoord.xy*2.-res)/min(res.x,res.y); vec3 rd=normalize(cam*vec3(s,-zoom));
  float t=-eye.z/rd.z; vec3 p=eye+rd*t; vec2 dx=dFdx(p.xy), dy=dFdy(p.xy);
  vec3 N=vec3(0,0,1); vec2 l; float hex=0.,type=0.,rot=0.,seed=.5,base=0.; bool face=true, held=false; float hole=0., side=0.;
  float best=t; 
  for(int i=0;i<3;i++){ if(i>=nAct) break; mat3 im=transpose(actM[i]); vec3 ro=im*(eye-actC[i].xyz), r=im*rd; float tn; vec3 nn;
    if(prism(ro,r,actC[i].w,tn,nn)&&tn<best){ best=tn; vec3 q=ro+r*tn; held=true; hex=actC[i].w; N=actM[i]*nn; side=abs(nn.z)<.5?1.:0.;
      l=nn.z>0.?q.xy:vec2(q.x,-q.y); type=nn.z>0.?actT[i].x:actT[i].z; rot=nn.z>0.?actT[i].y:actT[i].w; p=eye+rd*tn; if(side>.5) l=vec2(q.x+q.y,q.z); } }
  Cell c;
  Rel r; r.h=0.; r.g=vec2(0.); r.ao=0.;
  if(!held){ c=cellAt(p.xy); l=p.xy-c.c; hex=c.hex; type=c.type; rot=c.rot; seed=c.seed;
    if(c.gone>.5){ hole=1.; vec2 q=p.xy+rd.xy/(-rd.z)*4.; if(edge(q-c.c,hex)<.1) side=1.; else { p=vec3(q,-4.); } } }
  if(side<.5&&hole<.5){ vec2 par=held?vec2(0.):rd.xy/(-rd.z); r=relief(l,hex,type,rot,dx,dy); l+=par*(-r.h)*.8; if(edge(l,hex)>0.) r=relief(l,hex,type,rot,dx,dy); p.xy+=held?vec2(0.):par*(-r.h)*.8; }
  // concrete: sand grain, a few pale and dark aggregates, a stain here and there, no two tiles of the same batch
  vec2 mp=held?l+7.:p.xy; float fine=n2(mp*.047), mid=n2(mp*.011+.3), big=n2(p.xy*.0017+.6);
  Stone st=stoneAt(held?l:p.xy-c.c,seed); float grain=st.tone.g-1.;
  vec3 alb=tint*.82*st.tone*(1.+(seed-.5)*.2+(mid-.5)*.2+(big-.5)*.36); float dust=smoothstep(.0,.8,-r.ao)*(.35+.9*mid)*(1.-hex*.4); alb=mix(alb,vec3(.47,.44,.375),clamp(dust,0.,.6)); alb*=1.+clamp(r.ao,0.,.4)*.2; 
  float e=edge(l,hex); if(side<.5&&hole<.5){ float j=1.-smoothstep(.1,.2,e+(fine-.5)*.12); alb=mix(alb,vec3(.42,.385,.32)*(.75+.5*fine)*(1.+grain*.5),j*.9); alb*=mix(.55,1.,smoothstep(.0,.035,e)); }
  if(hole>.5) alb=vec3(.33,.28,.21)*(.8+fine*.5); if(side>.5){ vec2 sq=held?l:p.xy; float pore=smoothstep(.62,.74,n2(sq*.043)); alb=vec3(.235,.23,.215)*(.7+n2(sq*.021)*.6)*(1.+grain*.7)*(1.-pore*.18)*(hole>.5?.35:1.); if(held) alb*=1.12-.3*smoothstep(-.6,-1.,l.y); }
  if(side<.5&&hole<.5){ vec2 g=r.g+vec2(0.); g+=st.g*.8; vec2 tilt=held?vec2(0.):(h22(vec2(seed*91.,seed*37.))-.5)*.022;
    vec3 ln=normalize(vec3(-g+tilt,1.)); if(held){ vec3 T=normalize(cross(vec3(0,1,0),N)+1e-4); N=normalize(T*ln.x+cross(N,T)*ln.y+N*ln.z); } else N=ln; }
  // sun, with the shadow the relief casts on itself
  float sh=1., tz=max(sunDir.z,.05); vec2 sd=sunDir.xy/tz;
  if(!held&&hole<.5){ float h0=r.h+(seed-.5)*.06, top=.06-h0; if(top>.01) for(int i=1;i<=9;i++){ float k=float(i)/9.; k*=k; float z=h0+top*k; float hh=heightAt(p.xy+sd*top*k); sh=min(sh,1.-smoothstep(0.,.07+.16*k,hh-z)); } sh=mix(.24,1.,sh); }
  if(hole>.5) sh=smoothstep(.0,1.,edge(p.xy+sd*4.-c.c,hex));
  if(!held) for(int i=0;i<3;i++){ if(i>=nAct) break; mat3 im=transpose(actM[i]); float tn; vec3 nn; vec3 q=im*(p-actC[i].xyz), dd=im*sunDir; if(prism(q,dd,actC[i].w,tn,nn)) sh*=mix(.12,.62,smoothstep(1.,14.,tn)); }
  sh=mix(sh,1.,over*.75);
  float dif=max(0.,dot(N,sunDir)); float ao=1.+clamp(r.ao,-1.,0.)*.45; 
  // water: it fills the grooves first, then lies where the pavement sinks
  float lv=mix(-.62,.06,level)+(big-.5)*.55*level+(n2(p.xy*.006)-.5)*.2*level; float dep=(held||side>.5||hole>.5)?-1.:lv-(r.h+(seed-.5)*.06);
  float w=smoothstep(0.,.03+fwidth(dep)*1.2,dep)*step(.002,level); float damp=wet*(held?.7:1.);
  alb*=mix(1.,.36,damp*(.8+.2*mid)); alb=mix(alb,alb*vec3(.7,.78,.78),w*clamp(dep*2.5,0.,1.));
  vec3 col=alb*(sunCol*dif*sh*(1.-over*.85)+amb*ao*(.75+.25*N.z));
  vec3 H=normalize(sunDir-rd); float sp=pow(max(0.,dot(N,H)),mix(18.,70.,damp)); col+=sunCol*sp*sh*mix(.015,.16,damp)*(1.-over);
  if(damp>.01){ vec3 rr=reflect(rd,N); rr.z=abs(rr.z); col+=sky(rr)*.05*damp*ao; }
  if(w>.001){ vec2 g=ripples(p.xy)*.09+(vec2(n2(p.xy*.004+time*.002),n2(p.xy*.004-time*.0023+.4))-.5)*.02; float rim=(1.-smoothstep(0.,.07,dep)); g+=r.g*rim*.35;
    vec3 wn=normalize(vec3(-g,1.)); vec3 rr=reflect(rd,wn); rr.z=abs(rr.z); float f=.05+.95*pow(1.-max(0.,dot(-rd,wn)),4.); f=clamp(f*2.4+.2,0.,.9);
    col=mix(col,mix(col*.8,sky(rr),f),w); }
  if(focusOn>.5&&!held&&distance(c.c,pick.xy)<1.) col=mix(col,vec3(1.),.8*(1.-smoothstep(.25,.4,abs(e-.6))));
  float v=length(gl_FragCoord.xy/res-.5); col*=1.-v*v*.55;
  col=film(col); col+=(h22(gl_FragCoord.xy).x-.5)/255.; o=vec4(col,1.); }`;

  // the collection: every tile lies on a pale table. The ray walks down the real relief, so the grooves have walls and the edge is chipped by them
  var PIECE = `
uniform vec2 shift; uniform vec4 at[9]; uniform vec3 tint[9]; uniform float show[9]; uniform float detail; uniform int aa; uniform vec3 ground; uniform float pool;
float lod; 
float H(vec2 l,int i,float hex){ vec2 z=vec2(exp2(lod)*sizes[i]/1024.,0.); return relief(l,hex,float(i),0.,z.xy,z.yx).h; }
// how much of the light a point of the relief sees. The light is wide, like a window, not a bulb: along five directions across it, how high the
// relief stands against the light. So a shadow is born sharp at the foot of a wall and melts as it goes away from it
const float WIDE=.2; // half its width, in radians
float seen(vec3 p,vec3 sl,float top,int i,float hex,float n){ float el=asin(sl.z), az=atan(sl.y,sl.x), far=top/tan(max(el-WIDE,.14)), c=0.;
  for(float j=-2.;j<=2.;j++){ float a=az+(j+(n-.5)*.8)*WIDE*.42/max(.6,cos(el)); vec2 d=vec2(cos(a),sin(a)); float up=0.;
    for(float k=1.;k<=9.;k++){ float f=(k-.5*n)/9.; f*=f*far; vec2 w=p.xy+d*f; if(edge(w,hex)<.1) break; up=max(up,(H(w,i,hex)-p.z)/f); }
    c+=(1.-abs(j)*.22)*smoothstep(-WIDE,WIDE,el-atan(up)); }
  return c/3.68; }
vec3 shade(vec2 px){
  vec2 s=(px*2.-res)/min(res.x,res.y)-shift; vec3 rd=normalize(cam*vec3(s,-zoom)); float tf=(-4.-eye.z)/rd.z; vec3 pf=eye+rd*tf; float px1=2./(min(res.x,res.y)*zoom);
  int id=-1; vec2 l; vec3 N=vec3(0,0,1); float z=0., best=1e9, side=0.; mat2 back=mat2(1.);
  for(int i=0;i<9;i++){ if(show[i]<.004) continue; vec3 c=vec3(at[i].xy,-2.); float d=length(cross(c-eye,rd)); if(d>17.) continue;
    float a=at[i].w; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 ro=vec3(m*(eye.xy-at[i].xy),eye.z), r=vec3(m*rd.xy,rd.z); float tn; vec3 nn;
    if(!prism(ro,r,at[i].z,tn,nn)||tn>best) continue;
    lod=max(0.,log2(tn*px1*1024./sizes[i])); vec3 q=ro+r*tn; float hz=H(q.xy,i,at[i].z);
    if(abs(nn.z)<.5&&q.z<hz){ best=tn; id=i; l=q.xy; z=q.z; N=nn; side=1.; back=transpose(m); continue; }
    float dt=min(1.05/max(.05,-r.z),46.)/detail, t=tn, t0=tn; bool in1=false;
    for(float k=0.;k<detail;k++){ t0=t; t+=dt; vec3 w=ro+r*t; if(edge(w.xy,at[i].z)<.09) break; if(w.z<H(w.xy,i,at[i].z)){ in1=true; break; } }
    if(!in1) continue; float b=t; for(int k=0;k<5;k++){ float h=(t0+b)*.5; vec3 w=ro+r*h; if(w.z<H(w.xy,i,at[i].z)) b=h; else t0=h; }
    q=ro+r*b; best=b; id=i; l=q.xy; z=q.z; side=0.; back=transpose(m); }
  // the table: the dark line where the tiles touch it and a faint shadow close to them. It is lit from higher up than the tiles,
  // so the relief can have a raking light without a long shadow on the table (Albert, 23 Dec)
  vec3 sun=normalize(sunDir), high=normalize(vec3(normalize(sun.xy+1e-5)*.348,.559)); float sh=0., occ=0.; float n=h22(px).x;
  if(id<0||show[id]<.999) for(int i=0;i<9;i++){ if(show[i]<.004) continue; vec2 d2=pf.xy-at[i].xy; if(length(d2)>44.) continue;
    float a=at[i].w; mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a)); vec3 ro=vec3(m*d2,-4.); float ed=away(ro.xy,at[i].z); occ=max(occ,(mix(.24,.34,pool)*exp(-ed*1.9)+.09*pool*exp(-ed*.3))*show[i]);
    float c=0.; for(int k=0;k<16;k++){ float f=(float(k)+n)/16., g=f*39.; vec3 dir=normalize(high+vec3(cos(g),sin(g),0.)*sqrt(f)*.34); float tn; vec3 nn; if(prism(ro,vec3(m*dir.xy,dir.z),at[i].z,tn,nn)) c+=.0625; } sh=max(sh,c*show[i]*mix(.3,1.,pool)); }
  vec3 table=ground*(1.-sh*vec3(.085,.083,.08))*(1.-occ*vec3(.8,.8,.78)*(1.-sh*.45));
  if(id<0) return table;
  float hex=at[id].z, seed=fract(float(id)*.371+.13), e=edge(l,hex); vec3 sl=vec3(transpose(back)*sun.xy,sun.z); float vis=1., ao=1.; vec3 alb=tint[id];
  if(side<.5){ vec2 g0=vec2(exp2(lod)*sizes[id]/1024.,0.); Rel r=relief(l,hex,float(id),0.,g0.xy,g0.yx); Stone st=stoneAt(l,seed);
    float mid=n2(l*.011+seed), fine=n2(l*.05+seed); float worn=clamp(1.+r.h*2.2,0.,1.);
    alb*=st.tone*(1.+(mid-.5)*.22+(fine-.5)*.1); alb=mix(alb,alb*vec3(.80,.77,.71),(1.-worn)*.75);
    float leaf=id==6?smoothstep(-.1,-.2,r.h)*step(.6,e):0.; N=normalize(vec3(-(r.g+st.g*mix(1.35,.9,worn)*(1.+leaf*1.6)),1.)); alb*=1.-leaf*.08; ao=1.+clamp(r.ao,-1.,0.)*.7; ao*=mix(.75,1.,smoothstep(.1,.5,e));
    vec3 o0=vec3(l,z+.012); float top=max(0.,-z); if(top>.01) vis=seen(o0,sl,top,id,hex,n); }
  else { vec2 q=vec2(dot(l,vec2(-N.y,N.x)),z); Stone st=stoneAt(q*1.1+N.xy*9.,fract(seed+.4)); float pore=smoothstep(.66,.76,n2(q*.05+N.xy));
    alb*=.9*st.tone*(1.-pore*.35)*(.94+.12*n2(q*.02+.3)); vec3 T=vec3(-N.y,N.x,0.); N=normalize(N-(T*st.g.x+vec3(0,0,1)*st.g.y)*1.2); ao=mix(.5,1.,smoothstep(-4.,-2.2,z)); }
  float dif=dot(N,sl), w=sin(WIDE); dif=dif>w?dif:dif<-w?0.:(dif+w)*(dif+w)/(4.*w); vec3 bounce=vec3(.25,.246,.24)*max(0.,.55-.45*N.z);
  vec3 col=alb*(sunCol*dif*vis+amb*ao*(.72+.28*N.z)+bounce*ao); vec3 v=-vec3(transpose(back)*rd.xy,rd.z); col+=sunCol*pow(max(0.,dot(N,normalize(sl+v))),22.)*vis*.018;
  return mix(table,film(col),show[id]); }
void main(){ vec3 c=vec3(0.); for(int y=0;y<aa;y++) for(int x=0;x<aa;x++) c+=shade(gl_FragCoord.xy+(vec2(x,y)+.5)/float(aa)-.5); c/=float(aa*aa); o=vec4(c+(h22(gl_FragCoord.xy).x-.5)/255.,1.); }`;
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  var later = gl.getExtension("KHR_parallel_shader_compile"); // asking for the result too soon would stop the page until it is there
  async function program(fs) {
    var prog = gl.createProgram(), U = { prog: prog };
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, HEAD + fs)); gl.linkProgram(prog);
    while (later && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) await new Promise(function (ok) { setTimeout(ok, 16); });
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) + gl.getAttachedShaders(prog).map(function (s) { return gl.getShaderInfoLog(s); }));
    for (var i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { var nm = gl.getActiveUniform(prog, i).name; U[nm.replace("[0]", "")] = gl.getUniformLocation(prog, nm); }
    gl.useProgram(prog); gl.uniform1i(U.maps, 0); gl.uniform1i(U.noise, 1); gl.uniform1i(U.stone, 3); gl.uniform1i(U.stoneN, 4); if (U.cells) gl.uniform1i(U.cells, 2);
    gl.uniform1fv(U.sizes, MODELS.map(function (m) { return m.size; })); gl.uniform1fv(U.depths, MODELS.map(function (m) { return m.depth; })); gl.uniform2fv(U.rims, MODELS.reduce(function (a, m) { return a.concat(m.rim); }, []));
    return U;
  }
  gl.bindVertexArray(gl.createVertexArray());
  var MODELS = RELIEF.tiles, HEX = RELIEF.hexFrom, N = RELIEF.N, OLD = 5; // the first five are the drawings of 1907

  /* ---------- textures ---------- */
  function wrap(target, w, mag, min) { gl.texParameteri(target, gl.TEXTURE_WRAP_S, w); gl.texParameteri(target, gl.TEXTURE_WRAP_T, w); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); }
  function seeded(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- the pavement: 64 x 64 squares, 64 x 64 hexagons ---------- */
  var cells = new Uint8Array(G * 2 * G * 4), first, laidType = 0;
  // Gaudí's creatures meet at the corners, so neighbours are laid a third of a turn apart
  function laid(q, r) { return ((((q - r) % 3) + 3) % 3) * 2; }
  function lay(type) { // Poblenou and Diagonal are made to be laid in any direction
    var rnd = seeded(3), any = type === 8 || type === 6; laidType = type;
    for (var y = 0; y < G; y++) for (var x = 0; x < G * 2; x++) { var i = (y * G * 2 + x) * 4, hx = x >= G, q = x - G, r = y, seed = rnd() * 255, turn = rnd(); q = q > 31 ? q - 64 : q; r = r > 31 ? r - 64 : r;
      cells[i] = type; cells[i + 1] = any ? turn * (hx ? 6 : 4) | 0 : hx ? laid(q, r) : 0; cells[i + 2] = seed; cells[i + 3] = 0; }
    first = cells.slice(); acts = [];
  }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, G * 2, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, cells); wrap(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE, gl.NEAREST, gl.NEAREST);
  function upload() { gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, G * 2, G, gl.RGBA, gl.UNSIGNED_BYTE, cells); wake(); }
  function save() { var same = true; for (var i = 0; i < cells.length && same; i++) if ((i & 3) < 2 && cells[i] !== first[i]) same = false; $("reset").hidden = same; }
  function cellAt(x, y) {
    if (laidType < HEX) { var a = Math.floor(x / SQ), b = Math.floor(y / SQ); return { i: ((b & 63) * G * 2 + (a & 63)) * 4, x: (a + .5) * SQ, y: (b + .5) * SQ, hex: 0 }; }
    var r = y / (1.5 * SIDE), q = x / (2 * AP) - r / 2, s = -q - r, rq = Math.round(q), rr = Math.round(r), rs = Math.round(s), dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
    return { i: ((rr & 63) * G * 2 + (rq & 63) + G) * 4, x: (rq + rr / 2) * 2 * AP, y: rr * 1.5 * SIDE, hex: 1 };
  }

  /* ---------- turn and swap: the tile comes out of its bed, turns, and goes back ---------- */
  var acts = [];
  function touch(c) {
    if (!c) return;
    acts = acts.filter(function (a) { if (a.c.i !== c.i) return true; cells[a.c.i + 3] = 0; return false; });
    while (acts.length > 2) cells[acts.shift().c.i + 3] = 0;
    var old = [cells[c.i], cells[c.i + 1]], swap = old[0] < OLD; // turned, the old ones look the same: they swap for the next of the five
    if (swap) cells[c.i] = (old[0] + 1) % OLD; else cells[c.i + 1] = (old[1] + 1) % (c.hex ? 6 : 4);
    save();
    if (!still.matches) { cells[c.i + 3] = 255; acts.push({ c: c, t: performance.now(), swap: swap, old: old, now: [cells[c.i], cells[c.i + 1]] }); }
    upload();
  }
  function pose(a, now) {
    var d = a.swap ? 760 : 560, k = clamp((now - a.t) / d, 0, 1), up = Math.sin(Math.PI * Math.min(1, k)), m = ramp(k, .16, .84);
    up = Math.pow(Math.max(0, up), .8); if (k >= 1) return null;
    var z = up * (a.swap ? 12.5 : 3.5), an = a.swap ? Math.PI * (1 - m) : -(1 - m) * (a.c.hex ? Math.PI / 3 : Math.PI / 2) * -1, c = Math.cos(an), s = Math.sin(an);
    return { z: z, m: a.swap ? [1, 0, 0, 0, c, s, 0, -s, c] : [c, s, 0, -s, c, 0, 0, 0, 1] };
  }

  /* ---------- sun and sky ---------- */
  var day = new Date(), doy = Math.floor((Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) - Date.UTC(day.getFullYear(), 0, 0)) / 864e5);
  var DEC = -23.44 * R * Math.cos(2 * Math.PI * (doy + 10) / 365), B = 2 * Math.PI * (doy - 81) / 364, EOT = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  var zone = (function () { try { return +/[+-]\d+/.exec(new Intl.DateTimeFormat("en", { timeZone: "Europe/Madrid", timeZoneName: "shortOffset" }).format(day))[0]; } catch (e) { return 1; } })();
  function sunAt(min) { var h = ((min + 4 * 2.17 - 60 * zone + EOT) / 4 - 180) * R, z = Math.sin(LAT) * Math.sin(DEC) + Math.cos(LAT) * Math.cos(DEC) * Math.cos(h); return [-Math.cos(DEC) * Math.sin(h), Math.cos(LAT) * Math.sin(DEC) - Math.sin(LAT) * Math.cos(DEC) * Math.cos(h), z]; }
  // height of the sun -> zenith, middle, horizon of the sky (from the Labs sky)
  var SKIES = [[-15, "1d2b45", "172339", "0f1828"], [-9, "1a2f55", "31486f", "4a5678"], [-5, "1d4066", "6a6f8c", "b0837f"], [-1, "24607f", "8d8f98", "d9a183"], [6, "1f7d98", "548d97", "b39f8a"], [16, "2a7fae", "6fa9c2", "bcd3da"]].map(function (s) { return [s[0]].concat(s.slice(1).map(function (h) { return [0, 2, 4].map(function (i) { return Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2); }); })); });
  function tones(alt) { var i = 0; while (i < SKIES.length - 2 && alt > SKIES[i + 1][0]) i++; var a = SKIES[i], b = SKIES[i + 1], t = clamp((alt - a[0]) / (b[0] - a[0]), 0, 1); return a.slice(1).map(function (c, n) { return c.map(function (v, j) { return v + (b[n + 1][j] - v) * t; }); }); }
  var minute = 0, goalMin = 0;
  function light() {
    var s = sunAt(minute); s = [-s[0], -s[1], s[2]]; /* the street looks south, like the light of a tile: with the sun at one's back the grooves read as ridges (Albert, 23 Dec) */ var alt = Math.asin(s[2]) / R, up = ramp(alt, -1, 7), night = 1 - ramp(alt, -9, -1), sk = tones(alt), low = 1 - ramp(alt, 2, 24);
    var z = Math.max(s[2], .1), len = Math.hypot(s[0], s[1]) || 1, f = Math.sqrt(1 - z * z) / len, d = [s[0] * f, s[1] * f, z], lamp = [-.3, .72, .62];
    var dir = night > .5 ? lamp : d, sun = [3.9, 3.6 - .8 * low, 3.2 - 1.7 * low].map(function (v) { return v * up; });
    var col = night > .5 ? [1.25, .93, .6].map(function (v) { return v * (night - .5) * 2; }) : sun;
    var am = sk[0].map(function (v, j) { var g = v * .45 + sk[1][j] * .5 + sk[2][j] * .2, a0 = sk[0][1] * .45 + sk[1][1] * .5 + sk[2][1] * .2; return (g * .45 + a0 * .55) * (1 + night * 3.2) + .03 * up + .035 * (1 - up); });
    var n = Math.hypot(dir[0], dir[1], dir[2]); dir = dir.map(function (v) { return v / n; });
    gl.uniform1f(U.dark, night); gl.uniform3fv(U.sunDir, dir); gl.uniform3fv(U.sunCol, col); gl.uniform3fv(U.amb, am); gl.uniform3fv(U.skyA, sk[0]); gl.uniform3fv(U.skyB, sk[1]); gl.uniform3fv(U.skyC, sk[2]);
  }

  /* ---------- the collection ---------- */
  var T = window.TILES, mode = "all", look = "tiles", pick = "tiles", chosen = -1, hexed = function (t) { return t.type >= HEX; };
  T.forEach(function (t) { t.yaw = hexed(t) ? Math.PI / 6 : 0; t.turn = t.goal = t.yaw; t.show = 1; t.tint = t.want = (t.colours ? t.colours[0][1] : TINT.old).slice(); });
  // f is the lens. The collection is seen from very far with a very long one, so the nine tiles are all seen from the same side; one tile, and the street, from close by
  var P1 = { pool: 0 }, FOV = 3.6, FAR = 40, W, H, D, VH, PH, /* the height of the canvas, of the window and of the cover, which can be taller than the window */ V = { x: 0, y: 0, f: FAR, d: 9000, pitch: 0, sx: 0, sy: 0 }, goal = Object.assign({}, V), lamp = { az: 140, el: 34, low: 0 }, lampGoal = { az: 140, el: 34, low: 0 }; // low: 0 white light, 1 the warm light of a sun near the horizon
  function phone() { return W < 760 || W < VH * .9; }
  var NEAR = 8; // from a tile to its name
  function height(t) { return (hexed(t) ? 24 : 19.2) + 1.1; } // what a tile takes on screen, in cm: its top seen from 16 degrees and a bit of its front
  function stand(t, x, y, k) { t.px = x; t.py = y - (height(t) + 1.1) / 2 * k; t.k = k; } // a tile with its front edge on the line y
  // the timeline: the tiles in the order in which the city laid them, on a line that runs across wide windows and down the middle of narrow ones.
  // The five of 1907 are piled together. The gaps grow with the years between, but are not to scale: 1904 and 1907 would fall on top of each other
  function times(top, foot, down) {
    var ol = $("years"), pad = down ? 16 : 32, li = Array.from(ol.children), sets = LINE.map(function (l) { return l[2].map(function (id) { return T.find(function (t) { return t.id === id; }); }); }), P = 23.2, k, set = function (n, v) { ol.style.setProperty(n, v + "px"); };
    ol.className = down ? "down" : "";
    if (!down) {
      var wide = sets.map(function (s) { return s.length > 1 ? 3 * P - 3 : hexed(s[0]) ? 29 : 20; }), gap = LINE.map(function (l, i) { return i < 4 ? 13 + l[3] * .3 : 0; }), add = function (a, b) { return a + b; }, sum = wide.concat(gap).reduce(add, 0), text = 136; if (W < 760) pad = 16, sum = wide.concat(gap).reduce(add, 0);
      var want = Math.min((W - 2 * pad) / sum, 9), fit = (VH - foot - top - text - 24) / (2 * P); k = Math.min(want, fit); if (fit < want * .95) { k = want; PH = top + 2 * P * k + text + 24 + foot; } var end = PH - foot; // on low windows the tiles are narrower than their words: each year keeps at least the width of its words
      var room = wide.map(function (w) { return Math.max(w * k, 108); }), left = W - 2 * pad - room.reduce(add, 0), gaps = gap.reduce(add, 0) * k, part = Math.min(1, Math.max(0, left) / gaps), rest = (left - gaps * part) / 4;
      var x = pad, y = top + (end - top - text - 2 * P * k) / 2 + 2 * P * k;
      var mid = sets.map(function (s, i) { var c = x + room[i] / 2; x += room[i] + gap[i] * k * part + rest; // all of it hangs from the middle of its tiles: the pile, the dot, the words
        s.forEach(function (t, q) { if (s.length > 1) stand(t, c + (q < 2 ? q - .5 : q - 3) * P * k, y - (q < 2 ? P * k : 0), k); else stand(t, c, y, k); }); return c; });
      mid.forEach(function (c, i) { var half = Math.min(104, i ? (c - mid[i - 1]) / 2 - 4 : c - 8, i < 4 ? (mid[i + 1] - c) / 2 - 4 : W - 8 - c); li[i].style.cssText = "left:" + (c - half) + "px;top:" + (y + 48) + "px;width:" + 2 * half + "px"; });
      set("--x", pad); set("--y", y + 23); set("--w", W - 2 * pad); set("--h", 1); reach(sets, mid.map(function (c) { return (c - pad) / (W - 2 * pad); })); return k;
    }
    // upright: tiles to the left, the line down the middle of the page, words to the right, the three of them level with one another
    var best = null, end = VH - foot, air = W < 600 ? 20 : 32, axis = Math.round(W / 2), width = axis - pad - 20, tw = Math.min(220, W - axis - 24 - pad); li.forEach(function (l) { l.style.cssText = "width:" + tw + "px"; }); var th = li.map(function (l) { return l.offsetHeight; });
    [2, 3].forEach(function (c) { // the pile of 1907, two or three abreast, whichever leaves the tiles bigger
      var room = end - top - 16, tall = function (k) { return sets.map(function (s, i) { return Math.max(th[i], (s.length > 1 ? (Math.ceil(5 / c) - 1) * P + 20.3 : height(s[0])) * k); }); }, total = function (k) { return tall(k).reduce(function (a, b) { return a + b; }, 4 * air); };
      var k = Math.min(9, width / (c * P - 3.2)); while (k > 1.8 && total(k) > room) k -= .02; if (total(k) > room && c === 2) return; if (!best || k > best.k) best = { k: k, c: c, tall: tall(k), spare: Math.max(0, Math.min(room - total(k), 200)), used: total(k), room: room }; });
    var want = Math.min(4, width / (2 * P - 3.2)); // the tiles do not go under this size: the page grows instead, with the pile two abreast
    if (best.k < want * .95 || best.used > best.room) { air = 28; var t2 = sets.map(function (s, i) { return Math.max(th[i], (s.length > 1 ? 2 * P + 20.3 : height(s[0])) * want); }), u = t2.reduce(function (a, b) { return a + b; }, 4 * air); best = { k: want, c: 2, tall: t2, spare: 72, used: u, room: u + 72 }; PH = top + best.room + 16 + foot; }
    k = best.k; var yy = top + 8 + Math.max(0, best.room - best.used - best.spare) / 2, left = pad + width / 2, rows = best.c === 2 ? [1, 2, 2] : [2, 3];
    var mids = sets.map(function (s, i) { var m = yy + best.tall[i] / 2, y = m, n = 0; yy += best.tall[i] + air + LINE[i][3] * best.spare / 110; li[i].style.cssText = "left:" + (axis + 24) + "px;top:" + (m - th[i] / 2) + "px;width:" + tw + "px";
      if (s.length === 1) stand(s[0], left, m + height(s[0]) / 2 * k, k);
      else { y = m - ((rows.length - 1) * P + 20.3) / 2 * k + 20.3 * k; rows.forEach(function (c, r) { for (var q = 0; q < c; q++) stand(s[n++], left + (q - (c - 1) / 2) * P * k, y + r * P * k, k); }); } return m; });
    set("--x", axis); set("--y", mids[0]); set("--w", 1); set("--h", mids[4] - mids[0]); reach(sets, mids.map(function (m) { return (m - mids[0]) / (mids[4] - mids[0]); })); return k;
  }
  // the timeline grows: the line goes from 1904 to 2014, and what each year brought shows as the line gets there. The stone is drawn whole, once,
  // and a veil of the colour of the table over each year goes away, so the graphics card has nothing to do meanwhile
  var SPAN = 2800;
  function reach(sets, part) { sets.forEach(function (s, i) {
    var at = Math.max(0, SPAN * Math.acos(1 - 2 * clamp(part[i], 0, 1)) / Math.PI - 120), v = $("veils").children[i], a = 1e9, b = 1e9, c = 0, d = 0; // the moment in which the line, that starts and stops softly, is there
    s.forEach(function (t) { var w = (hexed(t) ? 14.5 : 10) * t.k, h = (height(t) + 1.1) / 2 * t.k; a = Math.min(a, t.px - w); c = Math.max(c, t.px + w); b = Math.min(b, t.py - h); d = Math.max(d, t.py + h); });
    v.style.cssText = "left:" + (a - 16) + "px;top:" + (b - 11) + "px;width:" + (c - a + 32) + "px;height:" + (d - b + 22) + "px;animation-delay:" + at + "ms"; $("years").children[i].style.animationDelay = at + "ms"; }); }
  function grow(on) { var d = document.documentElement; clearTimeout(grow.end); if (on) { d.dataset.grow = ""; grow.end = setTimeout(function () { grow(false); }, SPAN + 900); } else delete d.dataset.grow; }
  function grid() { // rows like the maker's sheet: five and four, or three by three
    var narrow = W < VH * 1.05, rows = narrow ? [3, 3, 3] : [5, 4], cols = rows[0], cw = narrow ? 32 : 34, pad = narrow ? 12 : W < 760 ? 16 : 48, head = $("top").offsetHeight, foot = $("end").offsetHeight - 20, edge = clamp(VH * .06, 20, 48), n = 0;
    // a row is its tiles, standing on one line, and close under them their two lines of text. What is left goes between the rows, so that every name
    // clearly belongs to the tile above it (Albert, 23 Dec); over the first row and under the last line there is the same air (the 20 are the closing's own padding and what the letters leave empty)
    var text = 48 + NEAR, least = clamp(VH * .045, 24, 40), tall = rows.map(function (c) { var m = 0; while (c--) m = Math.max(m, height(T[n++])); return m; }), sum = tall.reduce(function (a, v) { return a + v; }, 0), k; n = 0; PH = VH;
    // the size of the tiles comes first (Albert, 23 Dec): as big as the width allows, and if the window is too low for that the cover scrolls
    var want = Math.min((W - 2 * pad) / (cols * cw), 9), fit = (VH - head - foot - 2 * edge - rows.length * text - (rows.length - 1) * least) / sum;
    if (look === "time") k = times(head + edge, foot + edge - 12, narrow);
    else {
      k = Math.min(want, fit); if (fit < want * .95) { k = want; edge = 44; least = 48; PH = head + foot + 2 * edge + sum * k + rows.length * text + (rows.length - 1) * least; }
      var left = PH - head - foot - 2 * edge - sum * k - rows.length * text, air = clamp(left / (rows.length - 1), 0, narrow ? 56 : 64), y = head + edge + Math.max(0, left - (rows.length - 1) * air) / 2;
      var col = Math.min((W - 2 * pad) / cols, Math.max(cw * k * 1.25, 100)); // small tiles: the columns still leave room for the names
      rows.forEach(function (c, r) { y += tall[r] * k; for (var q = 0; q < c; q++) stand(T[n++], W / 2 + (q - (c - 1) / 2) * col, y, k); y += text + air; });
    }
    PH = Math.max(VH, Math.round(PH)); H = PH; var tilt = 16 * R;
    var g = { x: 0, y: 0, f: FAR, d: FAR * Math.min(W, H) / (2 * k), pitch: tilt, sx: 0, sy: 0 }; camera(0, 0, g.d, tilt); 
    T.forEach(function (t) { // its front edge, 4 cm below its top, falls exactly on the line of the row
      var low = hit(t.px, t.py + (height(t) + 1.1) / 2 * t.k, FAR); t.gx = hit(t.px, t.py, FAR)[0]; t.gy = eye[1] + (low[1] - eye[1]) * (eye[2] + 4) / eye[2] + (hexed(t) ? AP : SQ / 2); }); return g;
  }
  function stage() { // where the camera goes for the view we are in
    var g = grid(); H = mode === "all" ? PH : VH; if (cv.height !== Math.round(H * D) || cv.width !== Math.round(W * D)) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
    $("cover").style.setProperty("--cv", H + "px"); $("cover").style.setProperty("--ph", PH + "px");
    if (mode === "one") { var t = T[chosen], ph = phone(), m = Math.min(W, H), bw = ph ? W : W - $("sheet").offsetWidth, bh = ph ? H * .46 : H, span = Math.min(bw / 40, (bh - (ph ? 100 : 128)) / 31);
      g = { x: t.gx, y: t.gy, f: FOV, d: FOV * m / (2 * span), pitch: goal.held ? goal.pitch : 38 * R, sx: (bw - W) / m, sy: ((H - bh) + (ph ? 18 : 36)) / m, held: goal.held }; }
    goal = g;
  }
  function captions() {
    T.forEach(function (t, i) { var b = $("caps").children[i], w = (look === "time" && !hexed(t) ? 21 : 30) * t.k, h = height(t); b.style.cssText = "left:" + (t.px - w / 2) + "px;top:" + (t.py - (h - 1.1) / 2 * t.k) + "px;width:" + w + "px;" + (look === "time" ? "height:" + h * t.k + "px;overflow:hidden;" : "") + "padding-top:" + (h * t.k + NEAR) + "px"; });
  }
  T.forEach(function (t, i) { var b = document.createElement("button"); b.type = "button"; b.innerHTML = "<strong></strong><span></span>"; b.onclick = function () { open(i); }; $("caps").appendChild(b); });
  LINE.forEach(function (l) { var li = document.createElement("li"), y = document.createElement("span"); li.append(y, ""); $("years").append(li); $("veils").append(document.createElement("i")); });
  function names() { T.forEach(function (t, i) { var b = $("caps").children[i]; b.firstChild.textContent = t.name; b.lastChild.textContent = t.year; }); LINE.forEach(function (l, i) { var li = $("years").children[i]; li.firstChild.textContent = l[0]; li.lastChild.data = l[1]; }); }
  names();
  // from the grid to the line and back: the page fades out, the tiles change place unseen, the finished picture fades in.
  // They used to glide across, but their paths cross and halfway they were ghosts on top of each other (Albert, 23 Dec)
  var moving = 0, views = Array.from($("look").querySelectorAll("button"));
  function thumb() { var b = views[pick === "time" ? 1 : 0]; $("look").style.setProperty("--x", b.offsetLeft + "px"); $("look").style.setProperty("--w", b.offsetWidth + "px"); }
  // pick is the view asked for; look, the one on screen: it changes only once nothing is visible
  function view2(v) { if (v === pick) return; pick = v; if (mode === "all") chosen = -1; var d = document.documentElement; views.forEach(function (b, i) { b.setAttribute("aria-pressed", (i === 1) === (v === "time")); }); $("look").classList.toggle("on", loaded); thumb();
    clearTimeout(moving); var place = function () { look = d.dataset.look = v; stage(); captions(); }; if (mode !== "all" || still.matches) { place(); return; }
    d.dataset.moving = "out"; $("caps").inert = true; moving = setTimeout(function () {
      place(); rest(); V = Object.assign({}, goal); if (loaded) { crisp = true; drawTable(); } $("caps").inert = mode !== "all";
      grow(v === "time"); requestAnimationFrame(function () { requestAnimationFrame(function () { d.dataset.moving = "in"; moving = setTimeout(function () { delete d.dataset.moving; }, 500); }); }); }, 260); }
  views.forEach(function (b, i) { b.onclick = function () { view2(i ? "time" : "tiles"); go("all"); }; });
  function put(id, text) { $(id).textContent = text; }
  function row(dl, k, v) { if (!v) return; var a = document.createElement("dt"), b = document.createElement("dd"); a.textContent = k; b.textContent = v; dl.append(a, b); }
  function link(text, href) { var a = document.createElement("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.textContent = text + " ↗"; return a; }
  function fill(t) {
    put("name", t.name); put("year", t.year + " · " + t.place); put("lead", t.lead); $("text").replaceChildren.apply($("text"), t.text.map(function (s) { var p = document.createElement("p"); p.textContent = s; return p; }));
    $("photos").replaceChildren.apply($("photos"), t.photos.filter(function (p) { return (window.PHOTO || {})[p[0]]; }).map(function (p) {
      var f = document.createElement("figure"), m = new Image(p[1], p[2]), c = document.createElement("figcaption"), a = link((p[4] ? p[4] + ", " : "© ") + p[5], p[6]);
      m.decoding = "async"; m.alt = p[3]; m.src = window.PHOTO[p[0]]; f.className = p[2] > p[1] ? "tall" : ""; c.append(p[3], a); f.append(m, c); return f; }));
    $("seen").hidden = !$("photos").firstChild; $("who").hidden = !t.who; if (t.who) { $("who").firstChild.textContent = t.who[0]; $("who").lastChild.textContent = t.who[1]; } $("note").hidden = !t.note; $("note").lastChild.textContent = t.note || ""; // who drew it, and a detail: only where there is something to tell
    var dl = $("facts"); dl.replaceChildren(); row(dl, w("Design"), t.design); row(dl, w("Made by"), t.maker); row(dl, w("Size"), t.size); row(dl, w("Weight"), t.weight); row(dl, w("Award"), t.award); row(dl, w("Where"), t.see); row(dl, w("Drawn from"), t.drawn);
    $("colours").hidden = !t.colours || t.colours.length < 2; $("swatches").replaceChildren.apply($("swatches"), (t.colours || []).map(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.title = c[0]; b.setAttribute("aria-label", c[0]); b.setAttribute("aria-pressed", t.want === c[1] || String(t.want) === String(c[1])); b.style.setProperty("--c", "rgb(" + c[1].map(function (v) { return Math.round(Math.pow(v, 1 / 2.2) * 255); }) + ")");
      b.onclick = function () { t.want = c[1].slice(); Array.from($("swatches").children).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); wake(); }; return b; }));
    $("links").replaceChildren.apply($("links"), (t.sheet ? [link(w("Escofet's technical sheet"), t.sheet)] : []).concat(t.sources.map(function (s) { return link(s[0], s[1]); })));
    var n = T.length, i = T.indexOf(t); put("prev", T[(i + n - 1) % n].name); put("next", T[(i + 1) % n].name);
  }
  function backName() { put("backTo", mode === "street" ? T[chosen].name : w(pick === "time" ? "Timeline" : "All tiles")); }
  function go(m, i, quiet) {
    var from = mode, h1 = H, s1 = $("cover").scrollTop; mode = m; if (m !== "all") grow(false); if (i !== undefined) { if (from === "one" && m === "one" && i !== chosen) jump = true; chosen = i; } if (m !== "one") jump = false; document.documentElement.dataset.view = m; var t = T[chosen];
    $("caps").inert = $("end").inert = m !== "all"; $("sheet").inert = m !== "one"; $("one").inert = m !== "one"; $("street").inert = m !== "street"; $("back").hidden = m === "all"; $("lay").hidden = m !== "one"; backName();
    if (m === "one") { lightAt(goalMin); fill(t); $("sheet").scrollTop = 0; goal.held = 0; t.goal = t.yaw; }
    if (m === "street") { lay(t.type); upload(); save(); view.x = aim.x = 0; view.y = aim.y = 0; close = 1; pouring = false; level = wet = over = drops = 0; $("rain").setAttribute("aria-pressed", false); put("hint", w(t.type < OLD ? "Tap a tile to swap it for another of 1907" : "Tap a tile to turn it")); rail(); }
    if (from === "street" || m === "street") { cv.classList.remove("in"); void cv.offsetWidth; cv.classList.add("in"); stage(); V = Object.assign({}, goal); T.forEach(function (x, k) { x.show = m === "one" && k !== chosen ? 0 : 1; }); }
    stage(); captions(); if ((from === "all") !== (m === "all")) reframe(h1, s1, from); if (!quiet) { var h = "#" + (m === "all" ? (pick === "time" ? "timeline" : "") : t.id + (m === "street" ? "/street" : "")); try { if (location.hash !== h && (h !== "#" || location.hash)) history[from === "all" ? "pushState" : "replaceState"](null, "", h === "#" ? location.pathname + location.search : h); } catch (e) {} }
    wake();
  }
  // between the cover and a tile the canvas changes height and the scroll goes to or from 0: the camera takes up the difference, so nothing moves on screen
  var kept = 0;
  function reframe(h1, s1, from) {
    var s2 = 0, m1 = Math.min(W, h1), m2 = Math.min(W, H);
    if (mode === "all") { var b = $("caps").children[chosen], top = b.offsetTop, low = top + b.offsetHeight; s2 = clamp(kept, low + 24 - VH, Math.max(0, top - 24)); s2 = clamp(s2, 0, PH - VH); } // the tile you come from is in sight
    else { kept = s1; $("cover").style.setProperty("--gone", -s1 + "px"); }
    $("cover").scrollTop = s2; if (from === "street" || mode === "street") return;
    V.f *= m1 / m2; V.sx *= m1 / m2; V.sy = (V.sy * m1 + H - h1 + 2 * (s1 - s2)) / m2;
  }
  function open(i) { go("one", (i + T.length) % T.length); $("name").focus({ preventScroll: true }); }
  function shut() { if (mode === "street") go("one"); else { go("all"); $("caps").children[chosen].focus({ preventScroll: true }); } }
  $("back").onclick = shut; $("prev").onclick = function () { open(chosen - 1); }; $("next").onclick = function () { open(chosen + 1); }; $("lay").onclick = function () { go("street"); };
  addEventListener("keydown", function (e) { if (e.key === "Escape" && mode !== "all") shut(); });
  function read() { var h = location.hash.slice(1).split("/"), i = T.findIndex(function (t) { return t.id === h[0]; }); if (i < 0) { view2(h[0] === "timeline" ? "time" : "tiles"); if (mode !== "all") go("all", undefined, true); } else go(h[1] === "street" ? "street" : "one", i, true); }
  // about the project. It leaves in turns too, so Escape and the cross wait for it before the dialog closes
  var leaving = 0; function leave() { if (leaving || !$("about").open) return; $("about").classList.add("out"); leaving = setTimeout(gone, still.matches ? 0 : 480); }
  function gone() { clearTimeout(leaving); leaving = 0; $("about").close(); $("about").classList.remove("out"); }
  $("shut").onclick = leave; $("about").onclick = function (e) { if (e.target === this) leave(); }; $("about").addEventListener("cancel", function (e) { e.preventDefault(); leave(); });
  // everyone whose photographs are on the pages, read from the pages themselves
  function credits() { var house = [], commons = []; T.forEach(function (t) { t.photos.forEach(function (p) { var l = p[5] === "Escofet" ? house : commons; if (p[4] && l.indexOf(p[4]) < 0) l.push(p[4]); }); });
    var list = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + w(" and ") + a[a.length - 1]; };
    put("authors", list(["Escofet"].concat(house)) + w(". From Wikimedia Commons: ") + list(commons.sort()) + w(". On its page, each photo links to its source.")); }
  credits();
  // another language, on the spot: the words change where they are and the tiles make room for them
  turn = function (l) { if (l === lang) return; lang = l; try { localStorage.setItem("panot-lang", l); } catch (e) {} speak(); names(); credits(); backName(); if (mode === "one") { var y = $("sheet").scrollTop, all = $("sheet").scrollHeight; fill(T[chosen]); $("sheet").scrollTop = y > all / 2 ? 1e6 : y; } if (mode === "all") size(); else thumb(); };
  // its title fades as it goes under the bar, and then the bar takes it
  function bar() { var h = $("aboutName"), a = h.getBoundingClientRect(), left = a.bottom - $("shutRow").getBoundingClientRect().bottom; var o = clamp(left / a.height * 1.6 - .5, 0, 1); h.style.opacity = o; $("page").style.setProperty("--title", o); $("page").style.setProperty("--top", clamp(1 - $("page").scrollTop / 32, 0, 1)); $("page").classList.toggle("past", left < a.height * .3); $("page").classList.toggle("under", $("page").scrollTop > 0); }
  $("page").addEventListener("scroll", bar, { passive: true });
  // the flower of 1907 beside the title, from the drawings of trace.js: first the tile, then its disc and its petals
  [[[-10, -10], [10, -10], [10, 10], [-10, 10], [-10, -10]]].concat(TRACE[0]).forEach(function (l, k) { var e = document.createElementNS("http://www.w3.org/2000/svg", "path"); e.setAttribute("pathLength", 1); e.setAttribute("d", "M" + l.map(function (p) { return p[0].toFixed(2) + " " + p[1].toFixed(2); }).join("L")); e.style.setProperty("--at", .35 + k * .14 + "s"); $("mark").append(e); });
  $("more").onclick = $("more2").onclick = function () { $("about").showModal(); $("page").scrollTop = 0; bar(); };
  addEventListener("popstate", gone);
  addEventListener("popstate", read);
  // the canvas is only drawn when something changes, and a browser may drop its picture while the page is out of sight
  ["pageshow", "focus"].forEach(function (e) { addEventListener(e, function () { wake(); }); }); document.addEventListener("visibilitychange", function () { if (!document.hidden) wake(); });
  cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); }); cv.addEventListener("webglcontextrestored", function () { location.reload(); });

  /* ---------- the street ---------- */
  var view = { x: 0, y: 0, d: 0 }, aim = { x: 0, y: 0 }, close = 1, TILT = 36 * R, eye, cam;
  function size() { W = innerWidth; H = VH = innerHeight; D = Math.min(2, devicePixelRatio || 1); view.d = clamp(W < H ? 178 : 270, 100, 400); thumb(); stage(); captions(); rest(); V = Object.assign({}, goal); /* the camera moves with the tiles, or the stone would land beside its drawing when the fonts arrive late (Albert, iPhone, 23 Dec) */ if (lines.length) trace(); rail(); wake(); }
  function rest() { T.forEach(function (t) { t.x = t.gx; t.y = t.gy; t.show = mode === "one" && t !== T[chosen] ? t.show : 1; t.turn = mode === "one" ? t.turn : t.yaw; t.vel = {}; }); }
  function camera(x, y, d, tilt) { var c = Math.cos(tilt), s = Math.sin(tilt); eye = [x, y - s * d, c * d]; cam = [1, 0, 0, 0, c, s, 0, -s, c]; } // right, up, back
  function streetCamera() { camera(view.x, view.y, view.d * close, TILT); }
  function hit(px, py, f) { f = f || FOV; var m = Math.min(W, H), x = (px * 2 - W) / m, y = (H - py * 2) / m, r = [x, cam[4] * y - cam[7] * f, cam[5] * y - cam[8] * f]; if (r[2] > -.01) return null; var t = -eye[2] / r[2]; return [eye[0] + r[0] * t, eye[1] + r[1] * t]; }
  function bound() { aim.x = clamp(aim.x, -520, 520); aim.y = clamp(aim.y, -520, 520); }

  /* ---------- hands ---------- */
  var fingers = new Map(), from = null, moved = 0, spread = 0, vel = [0, 0], taps = [], nTap = 0, key = null;
  for (var i = 0; i < 6; i++) taps.push(0, 0, -99, 0);
  function drop(x, y) { taps.splice(nTap * 4, 4, x, y, clock(), 0); nTap = (nTap + 1) % 6; }
  cv.addEventListener("pointerdown", function (e) {
    if (mode === "all") return; cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); key = null;
    if (fingers.size === 1) { moved = 0; vel = [0, 0]; if (mode === "street") { from = hit(e.clientX, e.clientY); aim.x = view.x; aim.y = view.y; } } else moved = 99; spread = 0; wake(); });
  cv.addEventListener("pointermove", function (e) {
    var f = fingers.get(e.pointerId); if (!f) return; var mx = e.clientX - f[0], my = e.clientY - f[1];
    moved += Math.hypot(mx, my); fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (mode === "one") { cv.classList.add("held"); var t = T[chosen]; t.goal += mx * .009; goal.pitch = clamp(goal.pitch - my * .006, 0, 74 * R); goal.held = 1; vel = [mx * .009, 0]; wake(); return; }
    if (fingers.size === 2) { var p = Array.from(fingers.values()), s = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (spread) close = clamp(close * spread / s, .4, 1.8); spread = s; }
    else if (moved > 8 && from) { cv.classList.add("held"); var h = hit(e.clientX, e.clientY); if (h) { var dx = from[0] - h[0], dy = from[1] - h[1]; vel = [vel[0] * .6 + dx * .4, vel[1] * .6 + dy * .4]; aim.x += dx; aim.y += dy; bound(); view.x = aim.x; view.y = aim.y; streetCamera(); if (level > .1 && Math.random() < .25) drop(h[0], h[1]); } }
    wake();
  });
  function lift(e) {
    if (!fingers.delete(e.pointerId)) return; cv.classList.remove("held");
    if (mode === "one") { if (!fingers.size) T[chosen].goal += vel[0] * 6; wake(); return; }
    if (e.type === "pointerup" && moved <= 8) { var h = hit(e.clientX, e.clientY); if (h) { if (level > .05) drop(h[0], h[1]); touch(cellAt(h[0], h[1])); put("hint", ""); } }
    else if (!fingers.size && moved > 8) { aim.x += vel[0] * 9; aim.y += vel[1] * 9; bound(); }
    if (fingers.size) { var p = fingers.values().next().value; from = hit(p[0], p[1]); vel = [0, 0]; }
    wake();
  }
  cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
  cv.addEventListener("wheel", function (e) { if (mode !== "street") return; e.preventDefault(); if (e.ctrlKey) close = clamp(close * Math.exp(e.deltaY * .01), .4, 1.8); else { aim.x += e.deltaX * .12; aim.y -= e.deltaY * .12; bound(); } wake(); }, { passive: false });
  cv.addEventListener("keydown", function (e) {
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (mode === "one" && k) { T[chosen].goal += k[0] * .26; goal.pitch = clamp(goal.pitch - k[1] * .12, 0, 74 * R); goal.held = 1; }
    else if (mode !== "street") return;
    else if (k) { if (!key) key = cellAt(aim.x, aim.y); else { var st = key.hex ? [25, 21.65] : [20, 20]; key = cellAt(key.x + k[0] * st[0], key.y + k[1] * st[1]); } aim.x = key.x; aim.y = key.y; bound(); }
    else if ((e.key === "Enter" || e.key === " ") && key) touch(key); else return;
    e.preventDefault(); wake();
  });
  cv.addEventListener("blur", function () { key = null; wake(); });
  $("reset").onclick = function () { acts = []; cells.set(first); save(); upload(); };
  var pouring = false, level = 0, wet = 0, over = 0, drops = 0;
  $("rain").onclick = function () { pouring = !pouring; this.setAttribute("aria-pressed", pouring); wake(); };

  /* ---------- the day as the sun draws it ---------- */
  function rail() {
    var w = $("rail").clientWidth; if (!w) return; var h = 40, p = 7, y = function (m) { return h - p - (sunAt(m)[2] + 1) / 1.96 * (h - 2 * p); }, d = [];
    for (var m = 0; m <= 1440; m += 20) d.push((p + m / 1440 * (w - 2 * p)).toFixed(1) + " " + y(m).toFixed(1));
    $("path").setAttribute("d", "M" + d.join("L")); var z = h - p - 1 / 1.96 * (h - 2 * p); [["x1", 0], ["x2", w], ["y1", z], ["y2", z]].forEach(function (q) { $("level").setAttribute(q[0], q[1]); });
    $("orb").style.transform = "translate(" + (p + minute / 1440 * (w - 2 * p)) + "px," + y(minute) + "px)"; $("orb").classList.toggle("up", sunAt(minute)[2] > 0);
    var t = Math.round(minute); $("clock").textContent = ("0" + (t / 60 | 0)).slice(-2) + ":" + ("0" + t % 60).slice(-2);
  }
  $("when").oninput = function () { goalMin = +this.value; wake(); };

  /* ---------- the hour lights the tile ---------- */
  // Today's sun, from sunrise to sunset, as you see it looking south: it comes up on the left and crosses to the right.
  // Below 13 degrees the light stays at 13, or the relief would be all shadow. The street opens at the same hour.
  var rise = 0, set = 1439, top = 0, clock2 = function (m) { return ("0" + (m / 60 | 0)).slice(-2) + ":" + ("0" + m % 60).slice(-2); };
  while (sunAt(rise)[2] < -.0145) rise++; while (sunAt(set)[2] < -.0145) set--; /* the sun's edge on the horizon */ for (var q = rise; q < set; q += 5) top = Math.max(top, sunAt(q)[2]);
  var arcW = clamp(innerWidth - 152, 120, 220); $("hours").style.width = arcW + "px"; put("dawn", clock2(rise)); put("dusk", clock2(set));
  function onArc(m) { return [8 + (m - rise) / (set - rise) * (arcW - 16), 36 - sunAt(m)[2] / top * 26]; }
  function lightAt(m) {
    m = clamp(Math.round(m), rise, set); var s = sunAt(m), alt = Math.asin(s[2]) / R, p = onArc(m), az = Math.atan2(-s[1], -s[0]) / R; $("lamp").value = m; $("lamp").setAttribute("aria-valuetext", clock2(m)); $("hour").textContent = clock2(m);
    $("hours").querySelector("i").style.transform = $("hour").style.transform = "translate(" + p[0] + "px," + p[1] + "px)"; $("dawn").style.opacity = p[0] < 44 ? 0 : 1; $("dusk").style.opacity = p[0] > arcW - 44 ? 0 : 1; /* never the same hour twice */ lampGoal.az += ((az - lampGoal.az) % 360 + 540) % 360 - 180; lampGoal.el = Math.max(alt, 13); lampGoal.low = clamp(1 - (alt - 3) / 14, 0, 1); }
  $("lamp").min = rise; $("lamp").max = set; (function () { var d = []; for (var m = rise; m <= set; m += 5) d.push(onArc(m).map(function (v) { return v.toFixed(1); }).join(" ")); $("hours").querySelector("path").setAttribute("d", "M" + d.join("L")); })();
  $("lamp").oninput = function () { lightAt(+this.value); minute = goalMin = +this.value; $("when").value = minute; wake(); };
  // it opens at the hour it is in Barcelona, or in the middle of the morning when the sun is down
  (function () { var t = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).split(":"), now = t[0] * 60 + +t[1];
    minute = goalMin = now > rise + 20 && now < set - 20 ? now : Math.round(rise + (set - rise) * .3); $("when").value = minute; lightAt(minute); Object.assign(lamp, lampGoal); })();

  /* ---------- draw only when something moves ---------- */
  var t0 = performance.now(), last = 0, req = 0, awake = 0; function clock() { return (performance.now() - t0) / 1000; }
  var slow = 0;
  function pace(ms) { // a phone that cannot keep up gets fewer pixels, never fewer frames
    slow = clamp(slow + (ms > 26 ? 1 : -.5), 0, 30); if (slow >= 30 && D > 1) { slow = 0; D = Math.max(1, D * .8); cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  }
  function wake() { if (!loaded) return; awake = performance.now() + 400; if (!req) req = requestAnimationFrame(frame); }
  function near(a, b) { return Math.abs(a - b); }
  var jump = false; // from one tile to another: the old one goes, the camera changes place unseen, the new one comes
  // Everything that glides hangs from a spring without bounce: it leaves slowly and arrives slowly. o.vel keeps the speeds; w is how stiff it is, and it takes about 6 / w seconds
  function glide(o, k, to, w, dt) { var s = o.vel || (o.vel = {}), v = s[k] || 0, x = o[k] - to, m = (v + w * x) * dt, e = Math.exp(-w * dt); if (still.matches) { o[k] = to; s[k] = 0; } else { o[k] = to + (x + m) * e; s[k] = (v - w * m) * e; } return near(o[k], to); }
  function settle(dt) { // the table: everything goes to its place, in turns. Opening: the other tiles go, then the camera comes close. Closing: the camera goes back, then the others return
    var rate = function (v) { return still.matches ? 1 : 1 - Math.exp(-dt * v); }, f = rate(14), w = 8, one = mode === "one", rest = 0;
    var others = T.reduce(function (m, t, i) { return i === chosen ? m : Math.max(m, t.show); }, 0), wait = one && others > (jump ? .03 : .2);
    if (jump && !wait) { V = Object.assign({}, goal); jump = false; }
    if (!wait) { V.zoom = Math.log(V.d); V.lens = Math.log(V.f);
      rest += glide(V, "x", goal.x, w, dt) + glide(V, "y", goal.y, w, dt) + (glide(V, "sx", goal.sx, w, dt) + glide(V, "sy", goal.sy, w, dt)) * 60 + glide(V, "zoom", Math.log(goal.d), w, dt) * 40 + glide(V, "lens", Math.log(goal.f), w, dt) * 40;
      if (goal.held) { rest += near(goal.pitch, V.pitch) * 40; V.pitch += (goal.pitch - V.pitch) * f; V.vel.pitch = 0; } else rest += glide(V, "pitch", goal.pitch, w, dt) * 40;
      rest += glide(P1, "pool", one ? 1 : 0, w, dt) * 10; V.d = Math.exp(V.zoom); V.f = Math.exp(V.lens); } else rest = 1; // nine shadows together stain the table: in the collection only the contact stays
    // from the grid to the line their paths cross: they fade while they travel, and come back as they arrive
    var far = T.reduce(function (m, t) { return Math.max(m, near(t.x, t.gx) + near(t.y, t.gy)); }, 0), back = one || near(Math.log(goal.f / goal.d), Math.log(V.f / V.d)) < (chosen < 0 ? .4 : .12) && far < 34;
    ["az", "el"].forEach(function (k) { rest += near(lampGoal[k], lamp[k]) * .3; lamp[k] += (lampGoal[k] - lamp[k]) * f; }); lamp.low += (lampGoal.low - lamp.low) * f;
    T.forEach(function (t, i) { var mine = i === chosen, to = mine ? (jump ? 0 : 1) : one || !back ? 0 : 1; rest += (glide(t, "show", to, to ? 9 : 20, dt) + near(to, one && !mine ? 0 : 1)) * 10; if (near(to, t.show) < .004) t.show = to;
      rest += glide(t, "x", t.gx, w, dt) + glide(t, "y", t.gy, w, dt);
      if (mine && one) { rest += near(t.goal, t.turn) * 40; t.turn += (t.goal - t.turn) * f; t.vel.turn = 0; } else { t.turn -= Math.round((t.turn - t.yaw) / (Math.PI * 2)) * Math.PI * 2; rest += glide(t, "turn", t.yaw, w, dt) * 40; }
      for (var k = 0; k < 3; k++) { rest += near(t.want[k], t.tint[k]) * 40; t.tint[k] += (t.want[k] - t.tint[k]) * rate(6.5); } });
    return rest;
  }
  var crisp = false;
  function frame(now) {
    req = 0; if (now - last < 200) pace(now - last); var dt = clamp((now - last) / 1000, 0, .05); last = now;
    if (mode !== "street") { // while it moves, one ray per pixel; once it rests, one last frame with four
      var rest = settle(dt), on = rest > .03 || fingers.size; crisp = !on; drawTable(); if (on) req = requestAnimationFrame(frame); return; }
    var e = still.matches ? 1 : 1 - Math.exp(-dt * 9);
    view.x += (aim.x - view.x) * e * .7; view.y += (aim.y - view.y) * e * .7; streetCamera();
    if (Math.abs(goalMin - minute) > .2) { minute += (goalMin - minute) * e; rail(); awake = now + 400; } else minute = goalMin;
    level = clamp(level + (pouring ? dt / 16 : -dt / 45), 0, 1); wet = clamp(wet + (pouring ? dt / 3 : level > 0 ? 0 : -dt / 14), 0, 1);
    over += ((pouring ? 1 : 0) - over) * (1 - Math.exp(-dt * .9)); drops += ((pouring ? 1 : 0) - drops) * (1 - Math.exp(-dt * 1.4));
    draw(now);
    if (pouring || wet > 0 || over > .004 || acts.length || fingers.size || now < awake || Math.abs(aim.x - view.x) + Math.abs(aim.y - view.y) > .02) req = requestAnimationFrame(frame);
  }
  function common(U, f) { gl.useProgram(U.prog); gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform3fv(U.eye, eye); gl.uniformMatrix3fv(U.cam, false, cam); gl.uniform1f(U.zoom, f || FOV); }
  function drawTable() {
    camera(V.x, V.y, V.d, V.pitch); common(P, V.f); gl.uniform2f(P.shift, V.sx, V.sy); var by = [];
    T.forEach(function (t) { by[t.type] = t; }); gl.uniform4fv(P.at, by.reduce(function (a, t) { return a.concat([t.x, t.y, hexed(t) ? 1 : 0, t.turn]); }, []));
    gl.uniform3fv(P.tint, by.reduce(function (a, t) { return a.concat(t.tint); }, [])); gl.uniform1fv(P.show, by.map(function (t) { return t.show; })); gl.uniform1f(P.detail, mode === "one" ? 26 : 12); gl.uniform1i(P.aa, crisp ? 2 : 1);
    var a = lamp.az * R, l = lamp.el * R; gl.uniform3f(P.sunDir, Math.cos(l) * Math.cos(a), Math.cos(l) * Math.sin(a), Math.sin(l)); var pow = clamp(.559 / Math.sin(l), .8, 1.7); gl.uniform3f(P.sunCol, 1.98 * pow, 1.93 * pow * (1 - .1 * lamp.low), 1.84 * pow * (1 - .3 * lamp.low)); gl.uniform3f(P.amb, .48, .483, .487); gl.uniform3f(P.ground, .961, .961, .953); gl.uniform1f(P.pool, P1.pool);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function draw(now) {
    common(U); gl.uniform1f(U.laidHex, laidType >= HEX ? 1 : 0); gl.uniform3fv(U.tint, T[chosen].want);
    gl.uniform1f(U.time, clock()); gl.uniform1f(U.level, ramp(level, 0, 1)); gl.uniform1f(U.wet, wet); gl.uniform1f(U.over, over); gl.uniform1f(U.raining, still.matches ? 0 : drops);
    light(); gl.uniform4fv(U.taps, taps); gl.uniform1f(U.focusOn, key ? 1 : 0); gl.uniform4f(U.pick, key ? key.x : 0, key ? key.y : 0, 0, 0);
    var C = [], M = [], Q = [], before = acts.length;
    acts = acts.filter(function (a) { var p = pose(a, now); if (!p) { cells[a.c.i + 3] = 0; return false; } C.push(a.c.x, a.c.y, p.z, a.c.hex); M = M.concat(p.m); Q.push(a.now[0], a.now[1], a.old[0], a.old[1]); return true; });
    if (acts.length !== before) upload(); gl.uniform1i(U.nAct, acts.length); if (acts.length) { gl.uniform4fv(U.actC, C); gl.uniformMatrix3fv(U.actM, false, M); gl.uniform4fv(U.actT, Q); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // for stills: PANOT.go("one", 3), then PANOT.still({ ... }) draws one finished frame
  window.PANOT = { go: function (m, i) { go(m, i, true); }, open: open, tick: function (dt) { cancelAnimationFrame(req); req = 1; settle(dt); crisp = false; drawTable(); }, still: function (s) {
    s = s || {}; cancelAnimationFrame(req); req = 1;
    if (mode === "street") { if ("minute" in s) { minute = goalMin = s.minute; rail(); } level = s.level || 0; wet = s.wet || 0; over = s.over || 0; drops = s.drops || 0; if (s.close) close = s.close; view.x = aim.x = s.x || 0; view.y = aim.y = s.y || 0; streetCamera(); draw(s.now || performance.now()); }
    else { if ("pitch" in s) { goal.pitch = s.pitch; } if ("turn" in s) T[chosen].goal = T[chosen].yaw + s.turn; if (s.lamp) Object.assign(lampGoal, s.lamp); for (var k = 0; k < 200; k++) settle(.05); crisp = true; drawTable(); }
  } };
  /* ---------- loading: the drawing first, the stone after ---------- */
  // The nine drawings trace themselves where each tile is going to be, and the stone comes in under them. It is not a spinner: it is the first look at the collection
  var SVG = "http://www.w3.org/2000/svg", lines = [];
  function spot(p, t) { var c = Math.cos(t.turn), n = Math.sin(t.turn), x = t.gx + p[0] * c + p[1] * n - eye[0], y = t.gy + p[0] * n - p[1] * c - eye[1], q = (p[2] || 0) - eye[2], b = -(cam[7] * y + cam[8] * q), m = Math.min(W, H);
    return ((x * goal.f / b + goal.sx) * m + W) / 2 + " " + (H - (((cam[4] * y + cam[5] * q) * goal.f / b + goal.sy) * m + H) / 2); }
  function trace() { // called again when the window changes: the lines move, the drawing goes on
    if (!lines.length) T.forEach(function (t, i) { if (mode === "street" || mode === "one" && i !== chosen) return;
      var hex = hexed(t), six = [0, 1, 2, 3, 4, 5, 0].map(function (k) { var a = (k * 60 + 30) * R; return [SIDE * Math.cos(a), SIDE * Math.sin(a)]; }), five = [5, 0, 1, 2].map(function (k) { return six[k]; }), box = hex ? six : [[-10, -10], [10, -10], [10, 10], [-10, 10], [-10, -10]];
      var down = hex ? [five[0], five[1], five[2], five[3]] : [[10, 10], [-10, 10]], low = down.map(function (p) { return [p[0], p[1], -4]; }), all = [box, [down[0]].concat(low, [down[down.length - 1]])].concat(TRACE[t.type]);
      all.forEach(function (l, k) { var e = document.createElementNS(SVG, "path"); e.setAttribute("pathLength", 1); e.style.animationDelay = (mode === "one" ? 0 : i * 45) + (k ? 180 + 300 * k / all.length : 0) + "ms"; $("trace").append(e); lines.push([e, l, t]); }); });
    camera(goal.x, goal.y, goal.d, goal.pitch); lines.forEach(function (l) { l[0].setAttribute("d", "M" + l[1].map(function (p) { return spot(p, l[2]); }).join("L")); });
  }
  // the relief is about a second of sums: a worker does them, so that the lines run smoothly. Where a page may not have one, they are done here, a tile at a time
  async function maps(put) {
    var raw = await MODELS[HEX].picture(), tiles = MODELS.map(function (m, i) { return i; });
    var done = await new Promise(function (ok) { var left = tiles.length, w; try {
      w = new Worker(URL.createObjectURL(new Blob(["self.CARVE=" + CARVE + ";CARVE(self);onmessage=function(e){RELIEF.tiles.forEach(function(m,i){var o=RELIEF.pack(m.height(m.picture?e.data:0));postMessage([i,o],[o.buffer])})}"], { type: "text/javascript" })));
      w.onmessage = function (e) { put(e.data[0], e.data[1]); if (!--left) { w.terminate(); ok(true); } }; w.onerror = function (e) { e.preventDefault(); ok(false); }; w.postMessage(raw); } catch (e) { ok(false); } });
    if (!done) for (var i of tiles) { await new Promise(function (ok) { setTimeout(ok, 0); }); put(i, RELIEF.pack(MODELS[i].height(raw))); }
  }
  var loaded = false, P, U, start = performance.now(); document.body.inert = true;
  addEventListener("resize", size); size(); read(); if (mode === "all") go("all", undefined, true); else { V = Object.assign({}, goal); T.forEach(function (t, i) { t.show = mode === "one" && i !== chosen ? 0 : 1; }); }
  trace(); if (document.fonts) document.fonts.ready.then(size); // the letters change the height of the header, and with it where the tiles go
  var made = Promise.all([program(PIECE), program(FS)]); // the card compiles while the worker sums
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, N, N, MODELS.length);
  await maps(function (i, px) { gl.activeTexture(gl.TEXTURE0); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }); gl.activeTexture(gl.TEXTURE0);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY); wrap(gl.TEXTURE_2D_ARRAY, gl.CLAMP_TO_EDGE, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
  var aniso = gl.getExtension("EXT_texture_filter_anisotropic"); if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  // the stone, photographed: tone and slope
  function photo(unit, src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, i);
    gl.generateMipmap(gl.TEXTURE_2D); wrap(gl.TEXTURE_2D, gl.REPEAT, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); ok(); }; i.onerror = no; i.src = src; }); }
  await Promise.all([photo(3, window.STONE || "stone.jpg"), photo(4, window.STONE_N || "stone-slope.jpg")]);
  // tileable noise: r = soft clouds, g = sand grain, b = aggregates
  (function () {
    var S = 512, d = new Uint8Array(S * S * 4), rnd = seeded(7), f = new Float32Array(S * S), amp = .5, sum = 0;
    for (var p = 8; p <= 256; p *= 2, amp *= .55) { var lat = new Float32Array(p * p).map(rnd); sum += amp;
      for (var y = 0; y < S; y++) for (var x = 0; x < S; x++) { var u = x * p / S, v = y * p / S, a = u | 0, b = v | 0, s = u - a, t = v - b; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); var a1 = (a + 1) % p, b1 = (b + 1) % p;
        f[y * S + x] += amp * ((lat[b * p + a] * (1 - s) + lat[b * p + a1] * s) * (1 - t) + (lat[b1 * p + a] * (1 - s) + lat[b1 * p + a1] * s) * t); } }
    for (var i = 0; i < f.length; i++) { d[i * 4] = clamp((f[i] / sum - .5) * 1.5 + .5, 0, 1) * 255; d[i * 4 + 1] = (rnd() + rnd()) * 127; d[i * 4 + 3] = 255; }
    for (var k = 0; k < 900; k++) { var cx = rnd() * S, cy = rnd() * S, r = .8 + rnd() * 2.2; for (var yy = -3; yy <= 3; yy++) for (var xx = -3; xx <= 3; xx++) if (xx * xx + yy * yy < r * r) d[((((cy + yy) & 511) * S) + ((cx + xx) & 511)) * 4 + 2] = 255; }
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); wrap(gl.TEXTURE_2D, gl.REPEAT, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
  })();
  var both = await made; P = both[0]; U = both[1];
  if (!still.matches && lines.length) await new Promise(function (ok) { setTimeout(ok, start + 1400 - performance.now()); }); // on a fast machine the drawing still gets to its end
  loaded = true; document.body.inert = false; wake(); requestAnimationFrame(function () { cv.classList.add("in"); $("trace").classList.add("out"); setTimeout(function () { $("trace").remove(); lines = []; }, 900); }); window.PANOT.ready = true;
})();
