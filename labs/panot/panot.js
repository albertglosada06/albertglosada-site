/* Panot: a stretch of Barcelona pavement in relief. One quad and one shader: every pixel finds its tile, reads the relief,
   and is lit by the sun of the hour on the control. Units are centimetres. x < 0 is the square panot, x > 0 Gaudí's hexagon,
   with a granite strip between them. Tapping flips a square tile to the next model (turned, they look the same) and turns a hexagon a sixth. */
(async function () {
  "use strict";
  var R = Math.PI / 180, SQ = 20, AP = 12.5, SIDE = AP * 2 / Math.sqrt(3), STRIP = 15, G = 64, LAT = 41.39 * R;
  var $ = function (id) { return document.getElementById(id); }, clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ramp = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  var cv = $("floor"), still = matchMedia("(prefers-reduced-motion:reduce)");
  var gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl) { $("hint").textContent = "This piece needs WebGL 2, which this browser does not offer."; return; }

  var FS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
out vec4 o;
uniform vec2 res; uniform vec3 eye; uniform mat3 cam; uniform float zoom, time, level, wet, over, focusOn, raining;
uniform vec3 sunDir, sunCol, amb, skyA, skyB, skyC;
uniform sampler2DArray maps; uniform sampler2D noise, cells; uniform float sizes[8], depths[8]; uniform vec2 rims[8];
uniform int nAct; uniform vec4 actC[3]; uniform mat3 actM[3]; uniform vec4 actT[3]; // centre+isHex, matrix, new type/rot, old type/rot
uniform vec4 taps[6]; uniform vec4 pick; uniform float dark;
const float SQ=20., AP=12.5, SIDE=14.43376, STRIP=15.;

struct Cell { vec2 c; float hex; float type; float rot; float seed; float gone; };
vec2 hexRound(vec2 p){ // pointy hexagons: axial coordinates
  float r=p.y/(1.5*SIDE), q=p.x/(2.*AP)-r*.5; float s=-q-r;
  float rq=round(q), rr=round(r), rs=round(s); vec3 d=abs(vec3(rq-q,rr-r,rs-s));
  if(d.x>d.y&&d.x>d.z) rq=-rr-rs; else if(d.y>d.z) rr=-rq-rs; return vec2(rq,rr); }
Cell cellAt(vec2 p){
  Cell c; ivec2 id;
  if(p.x<0.){ vec2 i=floor(vec2(p.x+STRIP*.5,p.y)/SQ); c.c=(i+.5)*SQ-vec2(STRIP*.5,0.); c.hex=0.; id=ivec2(i)&63; }
  else { vec2 h=hexRound(p); c.c=vec2((h.x+h.y*.5)*2.*AP,h.y*1.5*SIDE); c.hex=1.; id=(ivec2(h)&63)+ivec2(64,0); }
  vec4 t=texelFetch(cells,id,0)*255.; c.type=floor(t.r+.5); c.rot=floor(t.g+.5); c.seed=t.b/255.; c.gone=t.a>128.?1.:0.; return c; }
float edge(vec2 l,float hex){ l=abs(l); return hex<.5? SQ*.5-max(l.x,l.y) : AP-max(l.x,l.x*.5+l.y*.8660254); }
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
float heightAt(vec2 p){ if(abs(p.x)<STRIP*.5) return 0.; Cell c=cellAt(p); if(c.gone>.5) return -4.; vec2 z=vec2(.03,0.);
  return relief(p-c.c,c.hex,c.type,c.rot,z.xy,z.yx).h+(c.seed-.5)*.06; }

float n2(vec2 p){ return texture(noise,p).r; }
vec3 sky(vec3 d){
  float up=clamp(d.z,0.,1.); vec3 c=mix(skyC,mix(skyB,skyA,smoothstep(.35,1.,up)),smoothstep(0.,.55,up));
  vec2 q=d.xy/max(.25,d.z); float a=n2(q*.3+vec2(.13,.42)+time*.0012)*.62+n2(q*.85-time*.0017)*.26+n2(q*2.3)*.12;
  float cl=smoothstep(mix(.5,.25,over),mix(.72,.55,over),a);
  c*=.8; vec3 lit=amb*1.3+sunCol*.2; c=mix(c,lit*mix(1.,.62,over)*(1.15-.5*smoothstep(.5,.8,a)),cl*.85);
  float s=max(0.,dot(d,sunDir)); c+=sunCol*(pow(s,900.)*7.+pow(s,40.)*.22+pow(s,9.)*.34*dark)*(1.-over*.9)*(1.-cl*.7); return c*1.05; }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
vec2 ripples(vec2 p){ vec2 g=vec2(0.);
  if(raining>.01) for(int k=0;k<3;k++){ float s=11.+float(k)*5.; vec2 q=p/s+float(k)*7.3, i=floor(q); vec2 r=h22(i+float(k)*31.);
    float t=time*(.75+.2*float(k))+r.x*9.; vec2 r2=h22(i+floor(t)*13.7); t=fract(t); vec2 d=(q-i-.3-.4*r2)*s; float l=length(d)+1e-3, w=l-t*s*.3;
    g+=d/l*sin(w*5.)*exp(-w*w*2.5)*(1.-t)*(1.-t)*raining*step(r2.x,.75); }
  for(int k=0;k<6;k++){ float t=time-taps[k].z; if(t<0.||t>2.4) continue; vec2 d=p-taps[k].xy; float l=length(d)+1e-3, w=l-t*22.; g+=d/l*sin(w*1.5)*exp(-w*w*.05)*(1.-t/2.4)*.9; }
  return g; }

bool prism(vec3 ro,vec3 rd,float hex,out float tn,out vec3 nor){ // a tile, 4 cm thick, its top at z=0
  float a=-1e9,b=1e9; nor=vec3(0.); int n=hex<.5?2:3; 
  for(int i=0;i<4;i++){ if(i==n+1) break; vec3 ax; float lo,hi;
    if(i==n){ ax=vec3(0,0,1); lo=-4.; hi=0.; } else { float t=hex<.5?float(i)*1.5707963:float(i)*1.0471976; ax=vec3(cos(t),sin(t),0.); hi=(hex<.5?SQ*.5:AP)-.1; lo=-hi; }
    float d=dot(rd,ax), q=dot(ro,ax); if(abs(d)<1e-5){ if(q<lo||q>hi) return false; continue; }
    float t0=(lo-q)/d, t1=(hi-q)/d; vec3 m=-ax; if(t0>t1){ float s=t0; t0=t1; t1=s; m=ax; } if(t0>a){ a=t0; nor=m; } b=min(b,t1); }
  tn=a; return a<b&&b>0.; }
vec3 film(vec3 c){ c*=1.05; return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(1./2.2)); }

void main(){
  vec2 s=(gl_FragCoord.xy*2.-res)/min(res.x,res.y); vec3 rd=normalize(cam*vec3(s,-zoom));
  float t=-eye.z/rd.z; vec3 p=eye+rd*t; vec2 dx=dFdx(p.xy), dy=dFdy(p.xy);
  vec3 N=vec3(0,0,1); vec2 l; float hex=0.,type=0.,rot=0.,seed=.5,base=0.; bool face=true, held=false; float hole=0., side=0.;
  float best=t; 
  for(int i=0;i<3;i++){ if(i>=nAct) break; mat3 im=transpose(actM[i]); vec3 ro=im*(eye-actC[i].xyz), r=im*rd; float tn; vec3 nn;
    if(prism(ro,r,actC[i].w,tn,nn)&&tn<best){ best=tn; vec3 q=ro+r*tn; held=true; hex=actC[i].w; N=actM[i]*nn; side=abs(nn.z)<.5?1.:0.;
      l=nn.z>0.?q.xy:vec2(q.x,-q.y); type=nn.z>0.?actT[i].x:actT[i].z; rot=nn.z>0.?actT[i].y:actT[i].w; p=eye+rd*tn; if(side>.5) l=vec2(q.x+q.y,q.z); } }
  bool granite=!held&&abs(p.x)<STRIP*.5; Cell c;
  Rel r; r.h=0.; r.g=vec2(0.); r.ao=0.;
  if(!held&&!granite){ c=cellAt(p.xy); l=p.xy-c.c; hex=c.hex; type=c.type; rot=c.rot; seed=c.seed;
    if(c.gone>.5){ hole=1.; vec2 q=p.xy+rd.xy/(-rd.z)*4.; if(edge(q-c.c,hex)<.1) side=1.; else { p=vec3(q,-4.); } } }
  if(side<.5&&hole<.5&&!granite){ vec2 par=held?vec2(0.):rd.xy/(-rd.z); r=relief(l,hex,type,rot,dx,dy); l+=par*(-r.h)*.8; if(edge(l,hex)>0.) r=relief(l,hex,type,rot,dx,dy); p.xy+=held?vec2(0.):par*(-r.h)*.8; }
  // concrete: sand grain, a few pale and dark aggregates, a stain here and there, no two tiles of the same batch
  vec2 mp=held?l+7.:p.xy; float fine=n2(mp*.047), mid=n2(mp*.011+.3), big=n2(p.xy*.0017+.6);
  vec4 gr=texture(noise,mp*.093); float grain=gr.g-.5, speck=gr.b;
  vec3 alb=mix(vec3(.285,.28,.268),vec3(.27,.292,.258),hex)*(1.+(seed-.5)*.2+(mid-.5)*.28+(big-.5)*.36+grain*.42);
  alb=mix(alb,vec3(.5,.48,.44),speck*.35); float dust=smoothstep(.0,.8,-r.ao)*(.35+.9*mid)*(1.-hex*.4); alb=mix(alb,vec3(.47,.44,.375),clamp(dust,0.,.6)); alb*=1.+clamp(r.ao,0.,.4)*.2; 
  if(granite){ alb=vec3(.3,.295,.29)*(1.+grain*1.5+(n2(p.xy*.31)-.5)*.5+(mid-.5)*.3); r.g=vec2(0.); float jy=abs(fract(p.y/60.)-.5)*60.; float e=min(STRIP*.5-abs(p.x),30.-jy); r.h=-.3*(1.-smoothstep(.06,.22,e)); alb*=mix(.35,1.,smoothstep(.03,.2,e)); }
  float e=edge(l,hex); if(!granite&&side<.5&&hole<.5){ float j=1.-smoothstep(.1,.2,e+(fine-.5)*.12); alb=mix(alb,vec3(.42,.385,.32)*(.75+.5*fine)*(1.+grain*.5),j*.9); alb*=mix(.55,1.,smoothstep(.0,.035,e)); }
  if(hole>.5) alb=vec3(.33,.28,.21)*(.8+fine*.5); if(side>.5){ vec2 sq=held?l:p.xy; float pore=smoothstep(.62,.74,n2(sq*.043)); alb=vec3(.235,.23,.215)*(.7+n2(sq*.021)*.6)*(1.+grain*.7)*(1.-pore*.18)*(hole>.5?.35:1.); if(held) alb*=1.12-.3*smoothstep(-.6,-1.,l.y); }
  if(side<.5&&hole<.5){ vec2 g=r.g+(vec2(n2(mp*.093+.002),n2(mp*.093+vec2(.5,.002)))-n2(mp*.093))*.0; g+=(gr.rg-.5)*.16; vec2 tilt=held?vec2(0.):(h22(vec2(seed*91.,seed*37.))-.5)*.022;
    vec3 ln=normalize(vec3(-g+tilt,1.)); if(held){ vec3 T=normalize(cross(vec3(0,1,0),N)+1e-4); N=normalize(T*ln.x+cross(N,T)*ln.y+N*ln.z); } else N=ln; }
  // sun, with the shadow the relief casts on itself
  float sh=1., tz=max(sunDir.z,.05); vec2 sd=sunDir.xy/tz;
  if(!held&&hole<.5){ float h0=r.h+(seed-.5)*.06, top=.06-h0; if(top>.01) for(int i=1;i<=9;i++){ float k=float(i)/9.; k*=k; float z=h0+top*k; float hh=heightAt(p.xy+sd*top*k); sh=min(sh,1.-smoothstep(0.,.05+.05*k,hh-z)); } }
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
  if(focusOn>.5&&!held&&distance(c.c,pick.xy)<1.&&!granite) col=mix(col,vec3(1.),.8*(1.-smoothstep(.25,.4,abs(e-.6))));
  float v=length(gl_FragCoord.xy/res-.5); col*=1.-v*v*.55;
  col=film(col); col+=(h22(gl_FragCoord.xy).x-.5)/255.; o=vec4(col,1.); }`;
  function shader(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog); gl.bindVertexArray(gl.createVertexArray());
  var U = {}; for (var i = 0, n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); i < n; i++) { var nm = gl.getActiveUniform(prog, i).name; U[nm.replace("[0]", "")] = gl.getUniformLocation(prog, nm); }

  /* ---------- textures ---------- */
  var MODELS = RELIEF.square.concat([RELIEF.hex]), HEX = RELIEF.square.length, N = RELIEF.N;
  function wrap(target, w, mag, min) { gl.texParameteri(target, gl.TEXTURE_WRAP_S, w); gl.texParameteri(target, gl.TEXTURE_WRAP_T, w); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, N, N, MODELS.length);
  var HS = await Promise.all(MODELS.map(function (m) { return m.height(); })); gl.activeTexture(gl.TEXTURE0);
  HS.forEach(function (h, i) { gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, RELIEF.pack(h)); });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY); wrap(gl.TEXTURE_2D_ARRAY, gl.CLAMP_TO_EDGE, gl.LINEAR, gl.LINEAR_MIPMAP_LINEAR);
  var aniso = gl.getExtension("EXT_texture_filter_anisotropic"); if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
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
  function seeded(s) { return function () { s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- the pavement: 64 x 64 squares, 64 x 64 hexagons ---------- */
  var cells = new Uint8Array(G * 2 * G * 4), KEY = "panot-1", first;
  // Gaudí's creatures meet at the corners, so neighbours are laid a third of a turn apart
  function laid(q, r) { return ((((q - r) % 3) + 3) % 3) * 2; }
  function lay() {
    var rnd = seeded(3);
    for (var y = 0; y < G; y++) for (var x = 0; x < G * 2; x++) { var i = (y * G * 2 + x) * 4, hx = x >= G, q = x - G, r = y; q = q > 31 ? q - 64 : q; r = r > 31 ? r - 64 : r;
      cells[i] = hx ? HEX : 0; cells[i + 1] = hx ? laid(q, r) : 0; cells[i + 2] = rnd() * 255; cells[i + 3] = 0; }
    first = cells.slice();
  }
  lay();
  try { JSON.parse(localStorage.getItem(KEY) || "[]").forEach(function (e) { if (e[0] < G * 2 * G && e[1] < MODELS.length) { cells[e[0] * 4] = e[1]; cells[e[0] * 4 + 1] = e[2]; } }); } catch (e) {}
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, G * 2, G, 0, gl.RGBA, gl.UNSIGNED_BYTE, cells); wrap(gl.TEXTURE_2D, gl.CLAMP_TO_EDGE, gl.NEAREST, gl.NEAREST);
  function upload() { gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, G * 2, G, gl.RGBA, gl.UNSIGNED_BYTE, cells); wake(); }
  function save() {
    var d = []; for (var i = 0; i < G * 2 * G; i++) if (cells[i * 4] !== first[i * 4] || cells[i * 4 + 1] !== first[i * 4 + 1]) d.push([i, cells[i * 4], cells[i * 4 + 1]]);
    $("reset").hidden = !d.length; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function cellAt(x, y) {
    if (Math.abs(x) < STRIP / 2) return null;
    if (x < 0) { var a = Math.floor((x + STRIP / 2) / SQ), b = Math.floor(y / SQ); return { i: ((b & 63) * G * 2 + (a & 63)) * 4, x: (a + .5) * SQ - STRIP / 2, y: (b + .5) * SQ, hex: 0 }; }
    var r = y / (1.5 * SIDE), q = x / (2 * AP) - r / 2, s = -q - r, rq = Math.round(q), rr = Math.round(r), rs = Math.round(s), dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
    return { i: ((rr & 63) * G * 2 + (rq & 63) + G) * 4, x: (rq + rr / 2) * 2 * AP, y: rr * 1.5 * SIDE, hex: 1 };
  }

  /* ---------- turn and swap: the tile comes out of its bed, turns, and goes back ---------- */
  var acts = [], played = false;
  function touch(c) {
    if (!c || (c.hex && c.x < STRIP / 2 + AP)) return; // cut tiles at the strip stay put
    acts = acts.filter(function (a) { if (a.c.i !== c.i) return true; cells[a.c.i + 3] = 0; return false; });
    while (acts.length > 2) cells[acts.shift().c.i + 3] = 0;
    var old = [cells[c.i], cells[c.i + 1]], swap = !c.hex;
    if (swap) cells[c.i] = (old[0] + 1) % HEX; else cells[c.i + 1] = (old[1] + 1) % 6;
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
    var s = sunAt(minute), alt = Math.asin(s[2]) / R, up = ramp(alt, -1, 7), night = 1 - ramp(alt, -9, -1), sk = tones(alt), low = 1 - ramp(alt, 2, 24);
    var z = Math.max(s[2], .1), len = Math.hypot(s[0], s[1]) || 1, f = Math.sqrt(1 - z * z) / len, d = [s[0] * f, s[1] * f, z], lamp = [-.3, .72, .62];
    var dir = night > .5 ? lamp : d, sun = [3.9, 3.6 - .8 * low, 3.2 - 1.7 * low].map(function (v) { return v * up; });
    var col = night > .5 ? [1.25, .93, .6].map(function (v) { return v * (night - .5) * 2; }) : sun;
    var am = sk[0].map(function (v, j) { var g = v * .45 + sk[1][j] * .5 + sk[2][j] * .2, a0 = sk[0][1] * .45 + sk[1][1] * .5 + sk[2][1] * .2; return (g * .45 + a0 * .55) * (1 + night * 3.2) + .03 * up + .035 * (1 - up); });
    var n = Math.hypot(dir[0], dir[1], dir[2]); dir = dir.map(function (v) { return v / n; });
    gl.uniform1f(U.dark, night); gl.uniform3fv(U.sunDir, dir); gl.uniform3fv(U.sunCol, col); gl.uniform3fv(U.amb, am); gl.uniform3fv(U.skyA, sk[0]); gl.uniform3fv(U.skyB, sk[1]); gl.uniform3fv(U.skyC, sk[2]);
  }

  /* ---------- view ---------- */
  var W, H, D, view = { x: -72, y: 0, d: 0 }, aim = { x: -72, y: 0 }, close = 1, TILT = 36 * R, FOV = 3.6, eye, cam;
  function size() { W = innerWidth; H = innerHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; view.d = clamp(W < H ? 178 : 270, 100, 400); rail(); wake(); }
  function camera() {
    var d = view.d * close, c = Math.cos(TILT), s = Math.sin(TILT); eye = [view.x, view.y - s * d, c * d];
    cam = [1, 0, 0, 0, c, s, 0, -s, c]; // right, up, back
  }
  function hit(px, py) { var m = Math.min(W, H), x = (px * 2 - W) / m, y = (H - py * 2) / m, r = [x, cam[4] * y - cam[7] * FOV, cam[5] * y - cam[8] * FOV]; if (r[2] > -.01) return null; var t = -eye[2] / r[2]; return [eye[0] + r[0] * t, eye[1] + r[1] * t]; }
  function bound() { aim.x = clamp(aim.x, -520, 520); aim.y = clamp(aim.y, -520, 520); }

  /* ---------- hands ---------- */
  var fingers = new Map(), from = null, moved = 0, spread = 0, vel = [0, 0], taps = [], nTap = 0;
  for (i = 0; i < 6; i++) taps.push(0, 0, -99, 0);
  function drop(x, y) { taps.splice(nTap * 4, 4, x, y, clock(), 0); nTap = (nTap + 1) % 6; }
  cv.addEventListener("pointerdown", function (e) { cv.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) { from = hit(e.clientX, e.clientY); moved = 0; vel = [0, 0]; aim.x = view.x; aim.y = view.y; } else moved = 99; spread = 0; key = null; wake(); });
  cv.addEventListener("pointermove", function (e) {
    var f = fingers.get(e.pointerId); if (!f) return;
    moved += Math.hypot(e.clientX - f[0], e.clientY - f[1]); fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { var p = Array.from(fingers.values()), s = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (spread) close = clamp(close * spread / s, .4, 1.8); spread = s; }
    else if (moved > 8 && from) { cv.classList.add("held"); var h = hit(e.clientX, e.clientY); if (h) { var dx = from[0] - h[0], dy = from[1] - h[1]; vel = [vel[0] * .6 + dx * .4, vel[1] * .6 + dy * .4]; aim.x += dx; aim.y += dy; bound(); view.x = aim.x; view.y = aim.y; camera(); if (level > .1 && Math.random() < .25) drop(h[0], h[1]); } }
    wake();
  });
  function lift(e) {
    if (!fingers.delete(e.pointerId)) return; cv.classList.remove("held");
    if (e.type === "pointerup" && moved <= 8) { var h = hit(e.clientX, e.clientY); if (h) { if (level > .05) drop(h[0], h[1]); touch(cellAt(h[0], h[1])); played = true; $("hint").textContent = ""; } }
    else if (!fingers.size && moved > 8) { aim.x += vel[0] * 9; aim.y += vel[1] * 9; bound(); }
    if (fingers.size) { var p = fingers.values().next().value; from = hit(p[0], p[1]); vel = [0, 0]; }
    side(aim.x > 0); wake();
  }
  cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
  cv.addEventListener("wheel", function (e) { e.preventDefault(); if (e.ctrlKey) close = clamp(close * Math.exp(e.deltaY * .01), .4, 1.8); else { aim.x += e.deltaX * .12; aim.y -= e.deltaY * .12; bound(); side(aim.x > 0); } wake(); }, { passive: false });
  var key = null;
  cv.addEventListener("keydown", function (e) {
    var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (k) { if (!key) key = cellAt(aim.x, aim.y); else { var st = key.hex ? [25, 21.65] : [20, 20], nx = key.x + k[0] * st[0], n = cellAt(nx, key.y + k[1] * st[1]) || cellAt(nx + k[0] * 16, key.y); if (n) key = n; } aim.x = key.x; aim.y = key.y; bound(); side(aim.x > 0); }
    else if ((e.key === "Enter" || e.key === " ") && key) touch(key); else return;
    e.preventDefault(); wake();
  });
  cv.addEventListener("blur", function () { key = null; wake(); });
  function side(h) { $("toGaudi").setAttribute("aria-pressed", h); $("toFlower").setAttribute("aria-pressed", !h); if (!played) $("hint").textContent = h ? "Tap a tile to turn it" : "Tap a tile to flip it"; }
  $("toFlower").onclick = function () { aim.x = -72; aim.y = view.y; side(false); wake(); };
  $("toGaudi").onclick = function () { aim.x = 100; aim.y = view.y; side(true); wake(); };
  $("reset").onclick = function () { acts = []; cells.set(first); save(); upload(); };
  var pouring = false, level = 0, wet = 0, over = 0, drops = 0;
  $("rain").onclick = function () { pouring = !pouring; this.setAttribute("aria-pressed", pouring); wake(); };

  /* ---------- the day as the sun draws it ---------- */
  function rail() {
    var w = $("rail").clientWidth, h = 40, p = 7, y = function (m) { return h - p - (sunAt(m)[2] + 1) / 1.96 * (h - 2 * p); }, d = [];
    for (var m = 0; m <= 1440; m += 20) d.push((p + m / 1440 * (w - 2 * p)).toFixed(1) + " " + y(m).toFixed(1));
    $("path").setAttribute("d", "M" + d.join("L")); var z = h - p - 1 / 1.96 * (h - 2 * p); [["x1", 0], ["x2", w], ["y1", z], ["y2", z]].forEach(function (q) { $("level").setAttribute(q[0], q[1]); });
    $("orb").style.transform = "translate(" + (p + minute / 1440 * (w - 2 * p)) + "px," + y(minute) + "px)"; $("orb").classList.toggle("up", sunAt(minute)[2] > 0);
    var t = Math.round(minute); $("clock").textContent = ("0" + (t / 60 | 0)).slice(-2) + ":" + ("0" + t % 60).slice(-2);
  }
  $("when").oninput = function () { goalMin = +this.value; wake(); };
  // it opens with the low sun of the afternoon, the light that brings the relief out
  minute = 1439; while (sunAt(minute)[2] < Math.sin(15 * R) && minute > 720) minute--; goalMin = minute; $("when").value = minute;

  /* ---------- draw only when something moves ---------- */
  var t0 = performance.now(), last = 0, req = 0, awake = 0; function clock() { return (performance.now() - t0) / 1000; }
  var slow = 0;
  function pace(ms) { // a phone that cannot keep up gets fewer pixels, never fewer frames
    slow = clamp(slow + (ms > 26 ? 1 : -.5), 0, 30); if (slow >= 30 && D > 1) { slow = 0; D = Math.max(1, D * .8); cv.width = W * D; cv.height = H * D; }
  }
  function wake() { awake = performance.now() + 400; if (!req) req = requestAnimationFrame(frame); }
  function frame(now) {
    req = 0; if (now - last < 200) pace(now - last); var dt = clamp((now - last) / 1000, 0, .05); last = now; var e = 1 - Math.exp(-dt * 9);
    if (still.matches) e = 1;
    view.x += (aim.x - view.x) * e * .7; view.y += (aim.y - view.y) * e * .7; camera();
    if (Math.abs(goalMin - minute) > .2) { minute += (goalMin - minute) * e; rail(); awake = now + 400; } else minute = goalMin;
    level = clamp(level + (pouring ? dt / 16 : -dt / 45), 0, 1); wet = clamp(wet + (pouring ? dt / 3 : level > 0 ? 0 : -dt / 14), 0, 1);
    over += ((pouring ? 1 : 0) - over) * (1 - Math.exp(-dt * .9)); drops += ((pouring ? 1 : 0) - drops) * (1 - Math.exp(-dt * 1.4));
    draw(now);
    if (pouring || wet > 0 || over > .004 || acts.length || fingers.size || now < awake || Math.abs(aim.x - view.x) + Math.abs(aim.y - view.y) > .02) req = requestAnimationFrame(frame);
  }
  function draw(now) {
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.res, cv.width, cv.height); gl.uniform3fv(U.eye, eye); gl.uniformMatrix3fv(U.cam, false, cam); gl.uniform1f(U.zoom, FOV);
    gl.uniform1f(U.time, clock()); gl.uniform1f(U.level, ramp(level, 0, 1)); gl.uniform1f(U.wet, wet); gl.uniform1f(U.over, over); gl.uniform1f(U.raining, still.matches ? 0 : drops);
    gl.uniform1i(U.maps, 0); gl.uniform1i(U.noise, 1); gl.uniform1i(U.cells, 2); gl.uniform1fv(U.sizes, MODELS.map(function (m) { return m.size; })); gl.uniform2fv(U.rims, MODELS.reduce(function (a, m) { return a.concat(m.rim); }, [])); gl.uniform1fv(U.depths, MODELS.map(function (m) { return m.depth; }));
    light(); gl.uniform4fv(U.taps, taps); gl.uniform1f(U.focusOn, key ? 1 : 0); gl.uniform4f(U.pick, key ? key.x : 0, key ? key.y : 0, 0, 0);
    var C = [], M = [], T = [], before = acts.length;
    acts = acts.filter(function (a) { var p = pose(a, now); if (!p) { cells[a.c.i + 3] = 0; return false; } C.push(a.c.x, a.c.y, p.z, a.c.hex); M = M.concat(p.m); T.push(a.now[0], a.now[1], a.old[0], a.old[1]); return true; });
    if (acts.length !== before) upload(); gl.uniform1i(U.nAct, acts.length); if (acts.length) { gl.uniform4fv(U.actC, C); gl.uniformMatrix3fv(U.actM, false, M); gl.uniform4fv(U.actT, T); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  // for stills: window.PANOT.set({minute, level, wet, over, drops, x, y, close})
  window.PANOT = { set: function (s) { cancelAnimationFrame(req); req = 1; if ("minute" in s) { minute = goalMin = s.minute; rail(); } if ("level" in s) level = s.level; if ("wet" in s) wet = s.wet; if ("over" in s) over = s.over; if ("drops" in s) drops = s.drops; if ("close" in s) close = s.close; if ("x" in s) view.x = aim.x = s.x; if ("y" in s) view.y = aim.y = s.y; side(view.x > 0); camera(); draw(s.now || performance.now()); }, touch: function (x, y) { touch(cellAt(x, y)); } };
  addEventListener("resize", size); side(false); save(); camera(); size(); window.PANOT.ready = true; cv.classList.add("in");
})();
