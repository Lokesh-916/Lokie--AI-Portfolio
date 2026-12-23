export const VERTEX = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; v.y = 1.-v.y; gl_Position = vec4(p,0.,1.); }`;

// A and B are neighbouring frames, or the two sides of a scene change.
export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uA, uB, uC, uK, uN;
uniform vec4 uFitA, uFitB;            // offset and scale of the crop
uniform vec2 uRes, uDrift, uTip;      // canvas size, pointer drift, top of the hammer
uniform float uMix, uBurn, uTime, uCharge, uFlash, uBolt, uSeed, uName, uSnow, uDust, uNight, uRoll, uRise;
uniform vec3 uInk;
uniform vec4 uDrop;                    // centre, radius and strength of the water drop
uniform float uSwap;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y); }
float fbm(vec2 p){ return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*9.1)*.08; }
vec2 fit(vec4 f, vec2 u){ return f.xy+u*f.zw; }

// Flakes in a few sheets, nearer ones larger, softer and faster
float flakes(vec2 p, float size, float speed, float dens, float seed){
  p.y-=uTime*speed+uRoll*speed*6.; p.x+=sin(uTime*.35+seed)*.03+uTime*speed*.22;
  vec2 g=p/size, c=floor(g); vec2 f=fract(g)-.5; float r=h(c+seed);
  if(r>dens) return 0.;
  vec2 off=(vec2(h(c+seed+3.1),h(c+seed+8.7))-.5)*.62; off.x+=sin(uTime*.9+r*60.)*.08;
  float s=.045+.075*h(c+seed+1.7);
  return smoothstep(s,s*.25,length(f-off))*(.45+.55*h(c+5.));
}
float bolt(vec2 p, float seed, float from, vec2 tip, float lean){
  float t=clamp((p.y-from)/(tip.y-from),0.,1.); float w=sin(t*3.1416);
  float x=tip.x+lean*(1.-t)+(ns(vec2(t*5.,seed))-.5)*.20*w+(ns(vec2(t*15.,seed+4.))-.5)*.08*w+(ns(vec2(t*46.,seed+9.))-.5)*.022*w;
  float d=abs(p.x-x)*.8; float on=step(from,p.y)*step(p.y,tip.y+.004);
  return on*(.0034/(d+.0013)+.020/(d+.05)*(1.-pow(t,9.)));
}
void main(){
  float asp=uRes.x/uRes.y; vec2 q=vec2(v.x*asp,v.y);
  vec2 ua=fit(uFitA,v)+uDrift, ub=fit(uFitB,v)+uDrift;
  vec3 a=texture(uA,ua).rgb, c;
  if(uCharge>.001){ vec3 g=texture(uC,ua).rgb; a=mix(a,g,uCharge); }
  if(uBurn<0.) c=mix(a,texture(uB,ub).rgb,uMix);
  else {
    // The old scene burns away from the middle of the new one
    float n=fbm(q*2.6+3.)*.72+length((v-vec2(.62,.5))*vec2(asp,1.))*.36;
    float e=uBurn*1.62-.30, d=e-n;
    vec3 b=texture(uB,ub).rgb; float on=smoothstep(0.,.012,d);
    float rim=exp(-abs(d)*46.)*step(.001,uBurn)*step(uBurn,.999);
    float ash=smoothstep(-.17,0.,d)*(1.-on);
    a*=1.-ash*.82; c=mix(a,b,on);
    c+=vec3(1.,.36,.07)*rim*1.35+vec3(1.,.8,.4)*pow(rim,5.)*.9;
    float sp=flakes(q*1.0+vec2(0.,uTime*.62),.030,.02,.20,41.)*exp(-abs(d+.05)*9.)*sin(3.1416*uBurn); c+=vec3(1.,.5,.13)*sp*1.7;
  }
  if(uName>.001){
    float k=texture(uK,ua).r; vec2 nu=vec2(v.x,v.y-uRise);
    float t=texture(uN,nu).a*uName*(1.-k); float sheen=.93+.14*fbm(q*3.+uTime*.05);
    c=mix(c,uInk*sheen+mix(vec3(1.,.66,.24),vec3(.35,.6,1.),uNight)*(uFlash+uCharge*.25)*.5*(.3+.7*uNight),t);
  }
  if(uDrop.w>.001){
    // A drop is a lens: the web turns upside down near its rim, and the project sits in the middle
    vec2 d=(v-uDrop.xy)*vec2(asp,1.); float an=atan(d.y,d.x), R=uDrop.z*(1.+.012*sin(an*3.+uTime*1.3)+.010*sin(an*2.-uTime*.9)+.02*sin(an)), r=length(d)/R;
    c*=1.-.55*uDrop.w*smoothstep(1.55,1.,length(d-vec2(.0,.12)*R)/R)*step(1.,r);
    if(r<1.){
      vec2 n=d/R; float z=sqrt(1.-r*r);
      vec2 back=uDrop.xy-n*vec2(1./asp,1.)*(.10+.34*r*r);
      vec3 sc=texture(uA,fit(uFitA,back)).rgb*1.25+.02;
      vec2 pu=.5+n*(.36+.16*r*r*r); vec3 pic=texture(uC,pu+n*.010*sin(uTime+r*9.)).rgb; pic=mix(pic,texture(uC,pu*1.012-.006).rgb,.5);
      vec3 w=mix(pic*(.50+.62*z)*uSwap+sc*(1.-uSwap),sc,smoothstep(.66,.95,r));
      w*=1.-.72*smoothstep(.80,1.,r)*(.55+.45*(-n.y)); w+=vec3(.75,.88,1.)*smoothstep(.72,.97,r)*smoothstep(-.1,1.,n.y)*.50;
      vec2 hp=(n-vec2(-.40,-.52))*mat2(.85,.52,-.52,.85); float hl=smoothstep(.20,.10,abs(hp.x))*smoothstep(.10,.045,abs(hp.y+hp.x*hp.x*.9)); w+=vec3(1.)*hl*.85;
      w+=vec3(1.)*smoothstep(.075,.02,length(n-vec2(.47,.55)))*.5;
      c=mix(c,w,uDrop.w*smoothstep(1.,.985,r));
    }
  }
  c+=c*uFlash*vec3(.75,.95,1.35)+uFlash*vec3(.03,.05,.09);
  if(uBolt>.001){
vec2 k=vec2(uTip.x*asp,uTip.y); float b=bolt(q,uSeed,-.02,k,-.34)+.5*bolt(q,uSeed+21.,-.02,k+vec2(.20,.03),.12)+.4*bolt(q,uSeed+37.,.10,k+vec2(-.62,-.16),-.02);
    float g=clamp(b*uBolt,0.,1.); c=mix(c,mix(vec3(.93,.52,.06),vec3(1.,.95,.78),smoothstep(.35,1.,g)),g*(1.-uNight))+vec3(.55,.78,1.)*b*uBolt*uNight;
  }
  if(uSnow>.001){
    float s=flakes(q,.055,.035,.42,1.)*.5+flakes(q+.3,.10,.07,.42,2.)*.62+flakes(q+.7,.19,.13,.36,3.)*.55+flakes(q+.1,.42,.24,.20,4.)*.30;
    c=mix(c,mix(vec3(1.),vec3(.80,.87,.98),uNight),min(s*uSnow,.9));
  }
  if(uDust>.001){
    vec2 u=vec2(q.x,-q.y); float s=flakes(u,.16,.010,.30,11.)*.42+flakes(u+.4,.30,.017,.24,12.)*.24;
    c+=mix(vec3(-.10,-.10,-.09),vec3(.62,.55,.42),uNight)*s*uDust;
  }
  c+=(h(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.013;
  o=vec4(c,1.);
}`;
