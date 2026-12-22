'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { fullscreen } from '@/lib/gl';
import { calm, clamp, currentTheme, mix, onTheme, pacer } from '@/lib/theme';

// Soft mountain ridges. uRise lifts them until the nearest one fills the screen,
// so the page background and the scene are the same thing.
const FRAGMENT = `
precision highp float;
varying vec2 v; uniform vec2 uSize; uniform float uTime,uRise,uNight,uScroll; uniform vec2 uMouse;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float wave(float x,float s){return sin(x*1.1+s)*.5+sin(x*2.3+s*2.7)*.27+sin(x*4.7+s*1.3)*.1+sin(x*9.1+s*4.1)*.035;}
vec3 pick(vec3 a,vec3 b){return mix(a,b,uNight);}
void main(){
  float asp=uSize.x/uSize.y; vec2 p=vec2((v.x-.5)*asp,v.y);
  p.x+=uMouse.x*.012;
  float lift=uRise*1.25;
  vec3 col=mix(pick(vec3(.985,.80,.66),vec3(.13,.10,.075)),pick(vec3(.90,.925,.935),vec3(.018,.022,.032)),smoothstep(.18,.95,v.y));
  // stars
  vec2 g=v*uSize/3.2; vec2 id=floor(g/9.); float h=hash(id); vec2 q=fract(g/9.)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7;
  col+=uNight*step(.86,h)*smoothstep(.13,.0,length(q))*(.45+.55*sin(uTime*(.6+h*2.)+h*40.))*smoothstep(.3,.7,v.y);
  // sun, then moon
  float R=asp>1.?.33:.185; vec2 c=vec2(0.,mix(.56,.58,uNight)-lift*.35); 
  float set=abs(uNight*2.-1.); c.y-=(1.-set)*.7; float d=length(vec2(p.x-c.x,p.y-c.y));
  vec3 sun=mix(vec3(1.,.30,.05),vec3(1.,.55,.22),smoothstep(-R,R,p.y-c.y));
  // an eclipse: dark face, bright edge that is hottest at the upper right
  float side=.5+.5*dot(normalize(vec2(p.x-c.x,p.y-c.y)+1e-4),vec2(.6,.8));
  vec3 moon=vec3(.022,.024,.031)+vec3(1.,.80,.46)*exp(-abs(d-R)*mix(210.,75.,side))*mix(.45,1.15,side);
  float night=step(.5,uNight);
  col+=mix(vec3(1.,.42,.14)*.32,vec3(.95,.66,.28)*mix(.22,.62,side),night)*exp(-max(d-R,0.)*mix(5.5,8.,night));
  col=mix(col,mix(sun,moon,night),smoothstep(.0025,-.0025,d-R));
  // ridges, far to near
  for(int i=0;i<6;i++){
    if(uRise>.985&&i<5) continue; // the nearest ridge already covers the screen
    float f=float(i)/5.; float s=f*21.+float(i)*3.1;
    float x=p.x*(asp<1.?1.9:1.)*mix(3.2,1.25,f)+uTime*mix(.012,.05,f)+uScroll*mix(.05,.3,f);
    float y=mix(.40,.02,f)+wave(x,s)*mix(.085,.12,f)+lift*mix(.55,1.35,f)+uMouse.y*.012*f;
    float k=y-p.y; if(k<-.004) continue;
    vec3 far=pick(vec3(.90,.70,.62),vec3(.125,.115,.11)); vec3 mid=pick(vec3(.76,.80,.84),vec3(.075,.08,.092)); vec3 near=pick(vec3(.945,.953,.949),vec3(.043,.051,.063));
    vec3 body=f<.5?mix(far,mid,f*2.):mix(mid,near,f*2.-1.);
    // long curved folds in the snow
    float fold=sin(k*mix(34.,15.,f)+wave(x*1.7,s+2.)*4.2+uTime*.12);
    float shade=smoothstep(-.2,1.,fold)*mix(.05,.035,f)*(1.-f*uNight*.7);
    body-=shade*pick(vec3(1.05,.85,.7),vec3(.35));
    body+=pick(vec3(.10,.075,.05),vec3(.62,.44,.17))*exp(-k*mix(70.,38.,f))*mix(1.,.38,f*uNight)*(1.-uRise*.75);
    if(i==5){ vec3 page=near; body=mix(body,page,smoothstep(.55,1.,uRise)*.72); }
    col=mix(col,body,smoothstep(-.0035,.0,k));
  }
  float n=p.y*5.+uScroll*1.6+wave(p.x*1.5+uTime*.035+p.y*.9,2.)*1.5+wave(p.y*2.2+uScroll*.7-uTime*.02,5.)*.7;
  float line=smoothstep(.022,.004,abs(fract(n)-.5));
  col=mix(col,pick(vec3(.80,.55,.42),vec3(.62,.45,.20)),line*smoothstep(.6,1.,uRise)*mix(.26,.24,uNight));
  col+=(hash(v*uSize+fract(uTime))-.5)/170.;
  gl_FragColor=vec4(col,1.);
}`;

export function Ridges() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const home = usePathname() === '/';

  useEffect(() => {
    const el = canvas.current!;
    const kit = fullscreen(el, FRAGMENT);
    if (!kit) return;
    const { gl, at } = kit;
    const still = calm();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let night = currentTheme() === 'dark' ? 1 : 0, goal = night, rise = -1, frame = 0, last = 0, time = 20, quality = 1;

    const size = () => {
      const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth < 800 ? 0.75 : 0.8) * quality;
      el.width = innerWidth * scale;
      el.height = innerHeight * scale;
      gl.viewport(0, 0, el.width, el.height);
      if (still) requestAnimationFrame(draw);
    };
    const pace = pacer((q) => { quality = q; size(); });
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!still) { pace(dt); time += dt; frame = requestAnimationFrame(draw); }
      const vh = innerHeight;
      const foot = document.querySelector('.foot')?.getBoundingClientRect().top ?? 1e6;
      const down = clamp((home ? 0 : 0.74) + scrollY / vh / 0.9);
      const target = mix(down, 0.12, clamp((vh - foot) / (vh * 0.9)));
      rise = rise < 0 || still ? target : mix(rise, target, 1 - Math.exp(-dt * 8));
      night = still ? goal : night + clamp(goal - night, -dt / 1.1, dt / 1.1);
      mouse.x = mix(mouse.x, mouse.tx, 0.05);
      mouse.y = mix(mouse.y, mouse.ty, 0.05);
      gl.uniform2f(at('uSize'), el.width, el.height);
      gl.uniform1f(at('uTime'), time);
      gl.uniform1f(at('uRise'), rise);
      gl.uniform1f(at('uNight'), night);
      gl.uniform1f(at('uScroll'), scrollY / vh);
      gl.uniform2f(at('uMouse'), mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const move = (e: PointerEvent) => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = 0.5 - e.clientY / innerHeight; };
    const run = () => { cancelAnimationFrame(frame); if (!document.hidden) { last = performance.now(); frame = requestAnimationFrame(draw); } };
    const off = onTheme((t) => { goal = t === 'dark' ? 1 : 0; if (still) requestAnimationFrame(draw); });

    size();
    run();
    addEventListener('resize', size);
    addEventListener('pointermove', move, { passive: true });
    if (still) addEventListener('scroll', run, { passive: true });
    document.addEventListener('visibilitychange', run);
    return () => {
      cancelAnimationFrame(frame);
      off();
      removeEventListener('resize', size);
      removeEventListener('pointermove', move);
      removeEventListener('scroll', run);
      document.removeEventListener('visibilitychange', run);
    };
  }, [home]);

  return <canvas ref={canvas} className="ridges" aria-hidden="true" />;
}
