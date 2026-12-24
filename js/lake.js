// The lake: sky, palms, houseboat, water and floating lamps, drawn with WebGL2.
// window.Lake.create(canvas) returns an object whose fields the page animates.
(() => {
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;

const SCENE = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uT, uNight, uLit, uPan, uBoatX, uBoatW;
uniform sampler2D uBoat, uPalms; uniform vec3 uTap[6];
out vec4 o;
const float H = .48; float gLod = 0.;

float hash(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., k=.5; for(int i=0;i<4;i++){ s+=k*noise(p); p=p*2.03+17.; k*=.5; } return s; }
vec3 key(vec3 a, vec3 b, vec3 c){ return uNight<.45 ? mix(a,b,uNight/.45) : mix(b,c,(uNight-.45)/.55); }
float dusk(){ return 1.-smoothstep(.0,.55,uNight); }

vec3 palms(vec3 col, vec2 p, float size, float shift, vec3 ink){
  float v=(p.y-H)/(.25*size);
  if(v<0.||v>1.) return col;
  float u=(p.x+shift+sin(uT*.8+p.x*5.)*.0022*v*v)/(1.6*size);
  float a=textureLod(uPalms, vec2(fract(u),1.-v), max(0.,log2(2560./(uRes.y*size))-.25)+gLod).r;
  return mix(col, ink, a);
}

vec3 world(vec2 p){
  float asp=uRes.x/uRes.y, h=max(0.,(p.y-H)/(1.-H)), dk=dusk();
  vec3 top=key(vec3(.125,.10,.30),vec3(.10,.075,.235),vec3(.012,.020,.070));
  vec3 mid=key(vec3(.80,.30,.37),vec3(.36,.17,.34),vec3(.045,.080,.200));
  vec3 low=key(vec3(1.,.62,.27),vec3(.66,.34,.36),vec3(.115,.165,.350));
  vec3 c=mix(low,mid,smoothstep(0.,.36,h)); c=mix(c,top,smoothstep(.26,.86,h));

  float cl=fbm(vec2(p.x*1.5+uT*.008+uPan, h*8.));
  c+=smoothstep(.47,.78,cl)*smoothstep(.02,.2,h)*(1.-smoothstep(.5,.9,h))*key(vec3(.42,.16,.10),vec3(.20,.09,.12),vec3(.02,.03,.06));

  // sun sinks, moon climbs
  vec2 sp=vec2(p.x, p.y-mix(.612,.30,smoothstep(0.,.36,uNight)));
  float sd=length(sp), sun=(.55+.45*uLit)*dk;
  c+=vec3(1.,.50,.18)*exp(-sd*6.5)*.42*sun;
  c=mix(c, mix(vec3(.80,.62,.36),vec3(1.,.85,.55),uLit), smoothstep(.077,.074,sd)*(.72+.28*uLit));
  float mr=smoothstep(.22,.74,uNight);
  vec2 mp=p-vec2(asp*.27, mix(.40,.845,mr)); float md=length(mp);
  float disc=smoothstep(.0405,.0385,md)*smoothstep(.2,.4,uNight)*(gLod>0.?.12:1.);
  c+=vec3(.42,.52,.85)*exp(-md*9.)*.42*mr;
  c=mix(c, vec3(1.,.985,.93)*(.93+.10*noise(mp*46.)-.05), disc);

  // stars
  if(uNight>.2 && h>.08){
    vec2 g=p*46.; vec2 id=floor(g); float r=hash(id);
    vec2 q=fract(g)-.5-(vec2(hash(id+3.),hash(id+9.))-.5)*.7;
    float s=step(.80,r)*smoothstep(.055+.06*fract(r*37.),.0,length(q));
    c+=s*(.55+.45*sin(uT*(1.+r*2.)+r*60.))*smoothstep(.2,.75,uNight)*smoothstep(.08,.4,h)*(1.-disc);
  }

  // far shore
  vec3 far=key(vec3(.30,.10,.20),vec3(.15,.075,.17),vec3(.040,.062,.135));
  vec3 ink=key(vec3(.125,.045,.115),vec3(.075,.040,.105),vec3(.018,.030,.068));
  float x=p.x+uPan*.55;
  float hill=.020+.055*noise(vec2(x*3.1,2.))*smoothstep(.2,.8,noise(vec2(x*1.3,7.)))+.008*noise(vec2(x*26.,4.));
  c=palms(c,p,.62,uPan*.7+.45,far);
  c=mix(c,far,smoothstep(.0016,-.0016,p.y-H-hill-.012));
  c=palms(c,p,1.,uPan,ink);
  float bank=.010+.012*noise(vec2((p.x+uPan)*9.,1.))+.004*noise(vec2((p.x+uPan)*70.,5.));
  c=mix(c,ink,smoothstep(.0014,-.0014,p.y-H-bank));
  return c;
}

vec4 boat(vec2 p, float line){
  float a=sin(uT*.55)*.006; vec2 q=vec2(p.x-uBoatX, p.y-line-sin(uT*.8)*.0015);
  q=vec2(q.x+a*q.y, q.y-a*q.x);
  vec2 uv=vec2(q.x/uBoatW+.5, 1.-(q.y/(uBoatW*.41667)+.128));
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return vec4(0);
  vec4 t=texture(uBoat,uv);
  float lamp=smoothstep(.62,.95,t.r)*smoothstep(.35,.7,t.g);
  t.rgb*=mix(mix(vec3(1.),vec3(.52,.44,.56),smoothstep(.15,.9,uNight)),vec3(1.12),lamp*uNight);
  return t;
}

void main(){
  vec2 p=vec2((gl_FragCoord.x-.5*uRes.x)/uRes.y, gl_FragCoord.y/uRes.y);
  float line=H-.026; vec2 w=vec2(0); vec3 c;
  if(p.y>H) c=world(p);
  else {
    float d=H-p.y; gLod=.9;
    float ly=-log(d+.014)*13., px=p.x/(d*5.+.30);
    float n1=noise(vec2(px*3.+uT*.12, ly+uT*.55))-.5, n2=noise(vec2(px*7.-uT*.2, ly*2.1+uT*.8))-.5;
    float amp=.006+.075*d;
    w=vec2(n1*1.1+n2*.55, n2*.8)*amp;
    float ring=0.;
    for(int i=0;i<6;i++){ vec3 t=uTap[i]; if(t.z<0.||t.z>4.) continue;
      float s=.25+(H-t.y)*2.2; vec2 q=vec2(p.x-t.x,(p.y-t.y)*2.9)/s; float r=length(q)-t.z*.17;
      ring+=sin(r*95.)*exp(-abs(r)*22.)*exp(-t.z*1.1); }
    w+=ring*vec2(.010,.014);
    c=world(vec2(p.x+w.x, H+d*.96+w.y+.001));
    vec3 deep=key(vec3(.115,.055,.175),vec3(.070,.045,.130),vec3(.010,.018,.050));
    c=mix(c*vec3(.80,.70,.76), deep, smoothstep(.02,.46,d)*.62);
    vec3 shine=key(vec3(1.,.55,.32),vec3(.7,.38,.42),vec3(.30,.40,.70));
    float gl=noise(vec2(px*5.+uT*.1, ly*2.6-uT*.4));
    c+=shine*(smoothstep(.74,.95,gl)*.10*(1.-d*1.4)+max(0.,ring)*.10);
    c+=shine*.07*exp(-d*60.);
    // moonlight breaks into a glittering path
    float mx=(p.x-uRes.x/uRes.y*.27)/(.020+.13*d), mo=smoothstep(.45,.8,uNight);
    float gt=smoothstep(.50,.82,noise(vec2(px*4.+uT*.25, ly*3.4+uT*.7)));
    c+=vec3(.80,.86,1.)*mo*exp(-mx*mx)*(gt*.62+.05)*smoothstep(.0,.03,d);
    vec4 b=boat(vec2(p.x+w.x*.9, 2.*line-p.y+w.y),line);
    float under=step(p.y,line);
    c=c*(1.-b.a*.74*under)+b.rgb*.60*under;
  }
  if(p.y>line-.004){ vec4 b=boat(p,line)*smoothstep(line-.003,line+.001,p.y); c=c*(1.-b.a)+b.rgb; }
  // warmth of the lit lamp
  vec2 g=p-vec2(0.,.40); c+=vec3(1.,.48,.14)*.20*uLit*exp(-dot(g,g)*11.)*(1.-smoothstep(.0,.16,uNight));
  c+=(hash(gl_FragCoord.xy+fract(uT))-.5)/150.;
  o=vec4(c,1.);
}`;

const DIYA_V = `#version 300 es
in vec2 c; in vec4 d; uniform float uAsp; out vec2 q; out vec2 k;
void main(){ q=c; k=d.zw; vec2 p=d.xy+c*fract(d.z)*vec2(1.,1.); gl_Position=vec4(p.x/(uAsp*.5), p.y*2.-1., 0., 1.); }`;
const DIYA_F = `#version 300 es
precision highp float; in vec2 q; in vec2 k; uniform float uT; out vec4 o;
void main(){
  float seed=floor(k.x), a=k.y, fl=.86+.14*sin(uT*9.+seed*4.)*sin(uT*5.3+seed*2.1);
  vec3 add=vec3(0); float al=0.;
  // clay bowl
  float b=length(q/vec2(.40,.17)); float bowl=step(q.y,0.)*smoothstep(1.,.93,b);
  float lip=smoothstep(1.,.9,length(q/vec2(.40,.05)));
  vec3 clay=mix(vec3(.10,.035,.02),vec3(.40,.16,.06),lip*.8+.35*smoothstep(-.12,0.,q.y));
  al=max(bowl,lip); add=clay*al;
  // flame
  float sway=sin(uT*3.+seed)*.05; float t=clamp(q.y/(.80*fl),0.,1.);
  float wd=.155*pow(t+.02,.42)*pow(1.-t,.75)*1.75; float fx=abs(q.x-sway*t*t);
  float f=smoothstep(wd,wd*.55,fx)*step(0.,q.y)*step(q.y,.80*fl);
  vec3 fc=mix(vec3(1.,.97,.80),vec3(1.,.62,.16),smoothstep(.25,.95,t+fx*2.2));
  add=mix(add,fc,f); al=max(al,f);
  // halo and broken reflection
  float r=length((q-vec2(0.,.32))*vec2(1.,.95));
  float edge=smoothstep(2.4,1.3,length(q-vec2(0.,0.)));
  add+=vec3(1.,.44,.13)*(exp(-r*2.3)*.62+exp(-r*r*9.)*.22)*fl*edge;
  if(q.y<-.12){ float y=-q.y-.12; float wob=(sin(y*13.-uT*2.4+seed)*.07+sin(y*23.+uT*1.7+seed*3.)*.035)*(.4+y);
    float s=exp(-pow(abs(q.x+wob)/(.10+.10*y),2.))*exp(-y*1.05)*smoothstep(2.4,1.6,y); add+=vec3(1.,.50,.17)*s*.80*fl; }
  o=vec4(add,al)*a;
}`;

function program(gl, vs, fs){
  const p=gl.createProgram();
  for(const [t,s] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const h=gl.createShader(t); gl.shaderSource(h,s); gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
    gl.attachShader(p,h);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  return p;
}

const loadImage = src => new Promise((ok,no)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=no; i.src=src; });

async function create(canvas){
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});
  if(!gl) return null;
  const [boat,palms]=await Promise.all([loadImage(SCENE_ART.boat),loadImage(SCENE_ART.palms)]);
  const S=program(gl,VERT,SCENE), D=program(gl,DIYA_V,DIYA_F);
  const loc=(p,n)=>gl.getUniformLocation(p,n), u={};
  for(const n of ['uRes','uT','uNight','uLit','uPan','uBoatX','uBoatW','uBoat','uPalms','uTap']) u[n]=loc(S,n);
  const dAsp=loc(D,'uAsp'), dT=loc(D,'uT');

  const tex=(img,unit,wrap)=>{ const t=gl.createTexture(); gl.activeTexture(gl.TEXTURE0+unit); gl.bindTexture(gl.TEXTURE_2D,t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE); };
  tex(boat,0,gl.CLAMP_TO_EDGE); tex(palms,1,gl.REPEAT);

  const quad=gl.createVertexArray(); gl.bindVertexArray(quad);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const la=gl.getAttribLocation(S,'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);

  const MAX=140, inst=new Float32Array(MAX*4), dv=gl.createVertexArray(); gl.bindVertexArray(dv);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  const x=2.4; gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-x,-x,x,-x,-x,x,x,x]),gl.STATIC_DRAW);
  const lc=gl.getAttribLocation(D,'c'), ld=gl.getAttribLocation(D,'d');
  gl.enableVertexAttribArray(lc); gl.vertexAttribPointer(lc,2,gl.FLOAT,false,0,0);
  const ib=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,ib); gl.bufferData(gl.ARRAY_BUFFER,inst.byteLength,gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(ld); gl.vertexAttribPointer(ld,4,gl.FLOAT,false,0,0); gl.vertexAttribDivisor(ld,1);

  // lamps already on the lake: rows get wider apart towards the viewer
  let seed=11; const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const SPAN=3.2, field=[];
  for(const [d,n] of [[.040,26],[.078,18],[.135,14],[.215,11],[.315,8],[.425,7]])
    for(let i=0;i<n;i++) field.push({x:(i+.5+(rnd()-.5)*.62)/n*SPAN, d:d+(rnd()-.5)*d*.24, at:.10+rnd()*.62, s:Math.floor(rnd()*90)});
  field.sort((a,b)=>a.d-b.d);

  const me={ night:0, lit:0, boat:0, pan:0, floated:[], taps:[], aspect:1, H:.48,
    resize(q=1){ const w=canvas.clientWidth, h=canvas.clientHeight, r=Math.min(window.devicePixelRatio||1,1.5)*q;
      const W=Math.max(2,Math.round(w*r)), Hh=Math.max(2,Math.round(h*r));
      if(canvas.width!==W||canvas.height!==Hh){ canvas.width=W; canvas.height=Hh; } me.aspect=W/Hh; },
    tap(x,y,t){ me.taps.push([x,y,t]); if(me.taps.length>6) me.taps.shift(); },
    float(x,y,t){ me.floated.push({x,y,t,s:Math.floor(Math.random()*90)}); if(me.floated.length>30) me.floated.shift(); me.tap(x,y,t); },
    draw(t){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.disable(gl.BLEND); gl.useProgram(S); gl.bindVertexArray(quad);
      const asp=me.aspect, bw=Math.min(.80,Math.max(.62,asp*1.0));
      const from=-asp*.5-(asp<1?.02:-.10), to=asp*.5+bw*.62;
      gl.uniform2f(u.uRes,canvas.width,canvas.height); gl.uniform1f(u.uT,t%4000); gl.uniform1f(u.uNight,me.night); gl.uniform1f(u.uLit,me.lit);
      gl.uniform1f(u.uPan,me.pan); gl.uniform1f(u.uBoatW,bw); gl.uniform1f(u.uBoatX,from+(to-from)*me.boat);
      gl.uniform1i(u.uBoat,0); gl.uniform1i(u.uPalms,1);
      const tp=new Float32Array(18).fill(-1); me.taps.forEach(([a,b,s],i)=>tp.set([a,b,t-s],i*3)); gl.uniform3fv(u.uTap,tp);
      gl.drawArrays(gl.TRIANGLES,0,3);

      let n=0; const put=(x,y,d,s,a)=>{ if(n>=MAX||a<=.01||Math.abs(x)>asp*.5+.2) return;
        inst.set([x,y+Math.sin(t*.9+s)*.0016, s+Math.min(.09,.017+.115*d), a],n*4); n++; };
      const list=field.map(f=>{ let x=(f.x+t*.0035*(1+f.d*3)+me.pan*(1+f.d*2.5))%SPAN; if(x<0)x+=SPAN;
        return [x-SPAN/2,.48-f.d,f.d,f.s,Math.min(1,Math.max(0,(me.night-f.at)*9))]; });
      for(const f of me.floated){ const k=t-f.t; list.push([f.x+Math.sin(k*.15+f.s)*.012,f.y,.48-f.y,f.s,Math.min(1,k*2.2)]); }
      list.sort((a,b)=>a[2]-b[2]); for(const l of list) put(...l);
      if(n){ gl.enable(gl.BLEND); gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(D); gl.bindVertexArray(dv);
        gl.uniform1f(dAsp,asp); gl.uniform1f(dT,t%4000);
        gl.bindBuffer(gl.ARRAY_BUFFER,ib); gl.bufferSubData(gl.ARRAY_BUFFER,0,inst.subarray(0,n*4));
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n); }
    } };
  return me;
}
window.Lake={create};
})();
