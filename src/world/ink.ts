import * as THREE from 'three';

/** Shared by every surface and by the final pass, so the whole world changes light together. */
export const U = {
  uTime: { value: 0 }, uNight: { value: 0 }, uFog: { value: 0.0022 }, uLight: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() }, uSunAt: { value: new THREE.Vector3(0, 0.2, 1) },
  uShadow: { value: null as THREE.Texture | null }, uShadowMat: { value: new THREE.Matrix4() },
  uLamp: { value: new THREE.Vector3() }, uLampDir: { value: new THREE.Vector3(0, 0, -1) }, uFire: { value: new THREE.Vector3(0, -999, 0) }, uFireOn: { value: 0 },
  uSpan: { value: 1 }, // screen pixels per unit at distance 1, keeps hatching the same size at any distance
};

const VERT = `
out vec3 vPos; out vec3 vNor; out vec4 vCol; out float vZ; out vec2 vUv;
uniform float uTime; uniform float uFlap;
void main(){
  vec4 p=vec4(position,1.); vec3 n=normal; vUv=uv;
  #ifdef USE_INSTANCING
    p=instanceMatrix*p; n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*p;
  if(uFlap>0.){ w.y+=sin(uTime*5.+w.x*1.7+w.z*1.3)*uFlap*uv.y; w.x+=cos(uTime*4.+w.z*1.9)*uFlap*.7*uv.y; }
  vPos=w.xyz; vNor=normalize(mat3(modelMatrix)*n);
  vCol=vec4(1.);
  #ifdef USE_COLOR_ALPHA
    vCol=color;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vCol.rgb*=instanceColor;
  #endif
  vec4 v=viewMatrix*w; vZ=-v.z; gl_Position=projectionMatrix*v;
}`;

const FRAG = `
precision highp float; precision highp sampler2D;
in vec3 vPos; in vec3 vNor; in vec4 vCol; in float vZ; in vec2 vUv;
layout(location=0) out vec4 oCol; layout(location=1) out vec4 oGeo;
uniform float uTime,uNight,uSpan,uGlow,uRoad,uFlat,uFireOn; uniform vec3 uLight,uLamp,uLampDir,uFire; uniform sampler2D uShadow; uniform mat4 uShadowMat; uniform float uTex; uniform sampler2D uMap;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
// Pen strokes of a steady width on screen: the pattern doubles in density as you come closer
float strokes(float h,vec2 q,float w){
  float lod=log2(max(vZ,.5)*7./uSpan), k=exp2(-floor(lod)), f=fract(lod);
  float wob=noise(q*k*.35)*1.3;
  float a=abs(fract(h*k+wob)-.5)*2., b=abs(fract(h*k*.5+wob)-.5)*2.;
  float s=fwidth(h*k)*2.2+.02;
  float la=smoothstep(1.-w-s,1.-w+s,a), lb=smoothstep(1.-w*.5-s*.5,1.-w*.5+s*.5,b);
  float gap=smoothstep(.12,.34,noise(q*k*.9+h*k*.13));
  return mix(la,lb,smoothstep(.55,1.,f))*gap;
}
float shade(vec3 p){
  vec4 c=uShadowMat*vec4(p,1.); vec3 q=c.xyz/c.w*.5+.5;
  float out1=max(max(step(q.x,.01),step(.99,q.x)),max(max(step(q.y,.01),step(.99,q.y)),step(1.,q.z))), s=0.; for(int i=0;i<4;i++){ vec2 o=(vec2(i&1,i>>1)-.5)/1024.*1.4; s+=step(q.z-.0022,textureLod(uShadow,q.xy+o,0.).r); } return max(s*.25,out1);
}
vec2 octo(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z); vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return e*.5+.5;}
void main(){
  vec3 N=normalize(vNor); if(uFlat>.5) N=normalize(cross(dFdx(vPos),dFdy(vPos))); if(!gl_FrontFacing&&uFlat<.5) N=-N;
  vec3 base=pow(vCol.rgb,vec3(.4545)); float ao=vCol.a, glow=max(uGlow>1.5?uNight*.8:uGlow,step(.985,vCol.r)*step(.6,vCol.g)*step(vCol.b,.6));
  if(uTex>.5){ vec4 t=texture(uMap,vUv); if(uTex>1.5){ if(t.a<.35) discard; } base=mix(base,t.rgb,t.a); }
  if(uRoad>.5){ // tar, a worn edge line and dashes down the middle
    float x=vUv.x, y=vUv.y, worn=noise(vPos.xz*3.)*.5+noise(vPos.xz*11.)*.5;
    float dash=step(abs(x),.028)*step(fract(y/7.),.45), side=step(abs(abs(x)-.90),.02);
    base=mix(base*(.93+.1*worn),vec3(.95,.9,.8),max(dash,side)*step(.34,worn));
  }
  float sun=dot(N,uLight)*.5+.5, shd=shade(vPos+N*.05);
  float t=min(sun,mix(.3,1.,shd))*mix(.45,1.,ao);
  vec2 q=vPos.xz+vPos.y*.7; float h1=dot(vPos,vec3(.62,1.25,.5)), h2=dot(vPos,vec3(-.95,.9,.75));
  float d1=smoothstep(.60,.24,t), d2=smoothstep(.40,.16,t);
  float s1=strokes(h1,q,.10+.42*d1)*step(.02,d1), s2=strokes(h2,q.yx+9.,.08+.36*d2)*step(.02,d2);
  // Day: ink on paper
  vec3 day=base*mix(vec3(.80,.70,.66),vec3(1.06,1.03,.97),smoothstep(.36,.50,t));
  vec3 ink=vec3(.13,.075,.05);
  day=mix(day,mix(ink,base*.42,.3),max(s1*.74,s2*.70)*(1.-glow));
  // Night: the same drawing on scratchboard, where light is what gets scratched out
  float r=length(uLamp-vPos); vec3 L=(vPos-uLamp)/max(r,.01);
  float beam=smoothstep(.80,.97,dot(L,uLampDir))*(1./(1.+r*r*.0035))*step(.4,r)*(.35+.65*max(dot(N,-L),0.));
  float rf=length(uFire-vPos); float camp=uFireOn*(.86+.14*sin(uTime*11.)*sin(uTime*7.3))/(1.+rf*rf*.028)*(.30+.70*max(dot(N,normalize(uFire-vPos)),0.));
  float moon=smoothstep(.42,.95,t);
  float lit=clamp(moon*.55+beam*1.25+camp*1.3,0.,1.);
  vec3 dark=base*vec3(.105,.115,.16)+base*vec3(1.,.72,.40)*(beam*.62+camp*.72);
  float n1=strokes(h1,q,.06+.40*lit)*step(.10,lit), n2=strokes(h2,q.yx+9.,.03+.34*max(lit-.45,0.))*step(.5,lit);
  vec3 scratch=mix(vec3(.46,.50,.60),vec3(1.,.76,.44),clamp(beam*2.+camp*2.,0.,1.))*(.45+.55*base);
  dark=mix(dark,scratch,max(n1,n2)*(.34+.5*lit));
  vec3 col=mix(day,dark,uNight); col=mix(col,base*mix(1.,1.12,uNight),glow);
  oCol=vec4(col,1.);
  float z=clamp(log2(1.+vZ)/12.,0.,.9999)*255.; vec3 V=N; oGeo=vec4(octo(V),floor(z)/255.,fract(z));
}`;

const blank = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1);
blank.needsUpdate = true;

interface Options { glow?: number; road?: boolean; flat?: boolean; flap?: number; map?: THREE.Texture; cut?: boolean; both?: boolean }
export function ink(o: Options = {}) {
  return new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, vertexColors: true, side: o.both === false ? THREE.FrontSide : THREE.DoubleSide,
    uniforms: { ...U, uGlow: { value: o.glow ?? 0 }, uRoad: { value: o.road ? 1 : 0 }, uFlat: { value: o.flat ? 1 : 0 }, uFlap: { value: o.flap ?? 0 }, uTex: { value: o.map ? (o.cut ? 2 : 1) : 0 }, uMap: { value: o.map ?? blank } },
  });
}

export const shadowOnly = new THREE.ShaderMaterial({
  vertexShader: `void main(){vec4 p=vec4(position,1.);
  #ifdef USE_INSTANCING
    p=instanceMatrix*p;
  #endif
  gl_Position=projectionMatrix*modelViewMatrix*p;}`,
  fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide,
});

/** Outlines, sky, fog, paper and the ink blot between day and night. */
export const FINAL = `
precision highp float; precision highp sampler2D;
in vec2 v; out vec4 o; uniform sampler2D tCol,tGeo; uniform vec2 uRes; uniform float uTime,uNight,uFog,uPen,uBlot,uFire2; uniform mat4 uRay; uniform vec3 uEye,uSunAt; uniform float uHaze;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return noise(p)*.55+noise(p*2.1+4.)*.3+noise(p*4.3+9.)*.15;}
vec3 un(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float far(vec4 g){return exp2((floor(g.z*255.+.5)+g.w)/255.*12.)-1.;}
vec3 sky(vec3 d){
  float y=max(d.y,0.); vec3 s=normalize(uSunAt); float a=acos(clamp(dot(d,s),-1.,1.));
  vec3 day=mix(vec3(.985,.80,.60),vec3(.93,.915,.87),smoothstep(0.,.32,y)); day=mix(day,vec3(.70,.80,.82),smoothstep(.25,.9,y)*.75);
  vec3 night=mix(vec3(.155,.115,.085),vec3(.032,.038,.062),smoothstep(0.,.36,y));
  vec3 c=mix(day,night,uNight);
  vec2 p=d.xz/(d.y+.30)*1.25+vec2(3.,8.);
  float w=fbm(p*1.1+vec2(uTime*.008,0.)), cloud=smoothstep(.46,.62,w)*smoothstep(.02,.16,y);
  c=mix(c,mix(vec3(1.,.97,.90),vec3(.11,.105,.12),uNight),cloud*.75);
  // wind drawn as long pen lines that curl round the clouds
  float f=w*8.+fbm(p*.6+7.)*4., l=abs(fract(f)-.5)*2., wd=fwidth(f)*2.; 
  float line=smoothstep(1.-wd*1.4-.02,1.-.01,l)*smoothstep(.35,.6,fbm(p*2.+uTime*.01))*smoothstep(.03,.2,y);
  c=mix(c,mix(vec3(.55,.33,.20),vec3(.72,.56,.32),uNight),line*.42);
  float R=.105, e=fwidth(a)+1e-4, disc=smoothstep(R+e,R-e,a);
  float ring=smoothstep(e*2.2,e*.6,abs(a-R*(1.0+.012*sin(atan(d.y-s.y,d.x-s.x+d.z-s.z)*7.))));
  vec3 sun=vec3(.99,.33,.07); float rule=abs(fract((d.y-s.y)*110.+noise(p*6.)*.5)-.5)*2.; sun=mix(sun,vec3(.72,.15,.03),smoothstep(.45,.75,rule)*smoothstep(R*.55,-R,d.y-s.y)*.8);
  c+=mix(vec3(.22,.05,-.05),vec3(.55,.36,.13),uNight)*exp(-max(a-R,0.)*mix(5.,9.,uNight));
  c=mix(c,mix(sun,vec3(.018,.018,.026),smoothstep(.4,.6,uNight)),disc); c=mix(c,mix(vec3(.25,.09,.04),vec3(1.,.80,.46),uNight),ring*mix(.75,1.,uNight));
  vec2 g=vec2(atan(d.x,-d.z)*26.,d.y*30.), id=floor(g); vec2 q=fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.6; float h=hash(id);
  float star=step(.80,h)*(smoothstep(.06,.0,length(q))+smoothstep(.02,.0,abs(q.x))*smoothstep(.16,.0,abs(q.y))*.8*step(.95,h)+smoothstep(.02,.0,abs(q.y))*smoothstep(.16,.0,abs(q.x))*.8*step(.95,h));
  c+=uNight*star*(1.-disc)*vec3(1.,.88,.66)*(.5+.5*sin(uTime*(1.+h*2.)+h*50.))*smoothstep(.05,.3,y);
  return c;
}
void main(){
  vec2 px=1./uRes, boil=(vec2(noise(v*uRes*.018+floor(uTime*5.)*3.1),noise(v*uRes*.018+floor(uTime*5.)*5.7+20.))-.5)*px*2.6*uPen;
  vec2 u=v+boil; float w=uPen*(.62+.75*noise(v*uRes*.011));
  vec4 r4=uRay*vec4(v*2.-1.,1.,1.); vec3 ray=normalize(r4.xyz/r4.w-uEye);
  vec4 g0=textureLod(tGeo,u,0.); float z0=far(g0), zs=far(textureLod(tGeo,v,0.)); vec3 n0=un(g0.xy);
  float ed=0.,en=0.,zmin=z0; 
  for(int i=0;i<2;i++){ vec2 k=(i==0?vec2(1.,.35):vec2(-.35,1.))*px*w; vec4 a=textureLod(tGeo,u+k,0.),b=textureLod(tGeo,u-k,0.); float za=far(a),zb=far(b); zmin=min(zmin,min(za,zb));
    ed=max(ed,abs(1./(za+.1)+1./(zb+.1)-2./(z0+.1))*zmin); en=max(en,max(1.-dot(n0,un(a.xy)),1.-dot(n0,un(b.xy)))*step(max(za,zb),3000.)); }
  float line=max(smoothstep(.035,.10,ed),smoothstep(.22,.55,en)*(1.-smoothstep(70.,260.,zmin)));
  float isSky=step(3300.,zs); vec3 S=sky(ray); vec3 c=mix(textureLod(tCol,v,0.).rgb,S,isSky);
  float fog=1.-exp(-zmin*uFog); vec3 flatRay=normalize(vec3(ray.x,.035,ray.z)); vec3 fc=mix(vec3(.965,.835,.695),vec3(.10,.082,.075),uNight);
  float inkFade=1.-fog*.9;
  c=mix(c,mix(vec3(.125,.07,.045),vec3(.96,.74,.42),uNight),line*inkFade*mix(.92,.62,uNight));
  float fz=1.-exp(-min(zs,2500.)*uFog); c=mix(c,fc,fz*(1.-isSky)*.93);
  if(uHaze>.001){ vec2 hp=ray.xy*3.; float m=fbm(vec2(atan(ray.x,-ray.z)*4.+uTime*.06,ray.y*7.-uTime*.03)); float near=1.-exp(-min(zs,400.)*.05*uHaze); vec3 hc=mix(vec3(.90,.87,.82),vec3(.15,.15,.16),uNight);
    c=mix(c,hc*(.94+.12*m),clamp(near*(.75+.5*m),0.,1.)*uHaze); float hl=abs(fract(m*7.+ray.y*5.)-.5)*2.; c=mix(c,vec3(.5,.43,.38),smoothstep(.93,.99,hl)*uHaze*.35); }
  float grain=noise(v*uRes*.55)*.5+hash(floor(v*uRes*.8))*.5; c*=1.+(grain-.5)*mix(.075,.10,uNight);
  c*=1.-.16*smoothstep(.55,1.05,length((v-.5)*vec2(1.,.9)*1.35));
  if(uBlot>0.){ vec2 a=(v-.5)*vec2(uRes.x/uRes.y,1.); float b=length(a)*.75+(fbm(a*3.2+3.)-.5)*.55+(noise(a*13.)-.5)*.07; float k=uBlot*1.75-.35; c=mix(c,vec3(.035,.032,.04),smoothstep(k+.006,k-.006,b)); }
  o=vec4(c,1.);
}`;
