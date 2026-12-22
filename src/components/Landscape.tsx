'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { fullscreen } from '@/lib/gl';
import { scene } from '@/lib/scene';
import { calm, clamp, currentTheme, mix, onTheme, pacer } from '@/lib/theme';

// A valley you can fly through: far snow peaks, then forested ridges that come closer as uTravel grows.
// uRise lifts a snow bank in the page colour until it covers the screen, so page and scene are one thing.
const FRAGMENT = `
precision highp float;
varying vec2 v; uniform vec2 uSize; uniform float uTime,uRise,uNight,uScroll,uTravel,uFog,uSun; uniform vec2 uMouse;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float mist(vec2 p){return noise(p)*.6+noise(p*2.3+7.)*.4;}
float wave(float x,float s){return sin(x*1.1+s)*.5+sin(x*2.3+s*2.7)*.27+sin(x*4.7+s*1.3)*.1;}
float peak(float x){float h=0.,a=.56,f=2.6;for(int i=0;i<5;i++){float t=x*f+float(i)*9.7,c=floor(t);h+=mix(hash(vec2(c,4.)),hash(vec2(c+1.,4.)),t-c)*a;a*=.46;f*=2.17;}return h;}
vec3 pick(vec3 a,vec3 b){return mix(a,b,uNight);}
void main(){
  float asp=uSize.x/uSize.y; vec2 p=vec2((v.x-.5)*asp,v.y); float px=1.5/uSize.y;
  vec3 page=pick(vec3(.945,.953,.949),vec3(.043,.051,.063));
  float bank=mix(asp<1.?.285:.15,1.32,uRise)+wave(p.x*(asp<1.?2.4:1.25)+uScroll*.35+uTime*.02,3.)*.045;
  vec3 col;
  if(v.y<bank-.35&&uRise>.5){col=page;}
  else{
  vec3 low=pick(vec3(.992,.80,.65),vec3(.165,.12,.075)),high=pick(vec3(.86,.905,.93),vec3(.016,.021,.034));
  col=mix(low,high,smoothstep(.34,.98,v.y));
  vec2 g=v*uSize/27.; vec2 id=floor(g); float h=hash(id); vec2 q=fract(g)-.5-(vec2(hash(id+3.),hash(id+7.))-.5)*.7;
  col+=uNight*step(.86,h)*smoothstep(.13,.0,length(q))*(.45+.55*sin(uTime*(.6+h*2.)+h*40.))*smoothstep(.4,.75,v.y);
  // sun, or an eclipse at night
  float R=(asp>1.?.29:.175)*uSun; vec2 c=vec2(0.,.63); c.y-=(1.-abs(uNight*2.-1.))*.7; vec2 e=p-c; float d=length(e);
  float side=.5+.5*dot(normalize(e+1e-4),vec2(.6,.8)),night=step(.5,uNight);
  vec3 sun=mix(vec3(1.,.29,.05),vec3(1.,.56,.23),smoothstep(-R,R,e.y));
  vec3 moon=vec3(.02,.022,.03)+vec3(1.,.80,.46)*exp(-abs(d-R)*mix(210.,75.,side))*mix(.45,1.15,side);
  col+=mix(vec3(1.,.42,.14)*.32,vec3(.95,.66,.28)*mix(.22,.62,side),night)*exp(-max(d-R,0.)*mix(5.5,8.,night));
  col=mix(col,mix(sun,moon,night),smoothstep(px*2.,-px*2.,d-R));
  vec3 haze=pick(vec3(.965,.86,.78),vec3(.155,.125,.095));
  // snow peaks, always far away
  float mx=p.x*.95+uMouse.x*.01+3.7+uTravel*.02, ph=peak(mx), top=.295+ph*.31;
  if(p.y<top){
    // spurs run down and outward from the crest, one side lit by the sun
    float deep=top-p.y; vec2 q=vec2(mx*8.5,deep*9.); q.x+=(noise(q*.8+3.)-.5)*2.6; q.y+=noise(q*1.7)*.8;
    float relief=0.,amp=.6; vec2 w=q; for(int i=0;i<3;i++){ float n0=1.-abs(noise(w)*2.-1.),n1=1.-abs(noise(w+vec2(.22,.10))*2.-1.); relief+=(n0-n1)*amp; amp*=.55; w=w*2.1+5.; }
    float snow=smoothstep(.0,.07,p.y-.445+(noise(q*1.4+9.)-.5)*.12+relief*.05);
    float lit=smoothstep(-.20,.24,relief);
    vec3 rock=mix(pick(vec3(.47,.50,.56),vec3(.045,.048,.058)),pick(vec3(.77,.66,.60),vec3(.12,.10,.082)),lit);
    vec3 ice=mix(pick(vec3(.70,.77,.85),vec3(.13,.14,.165)),pick(vec3(1.,.965,.93),vec3(.62,.53,.39)),lit);
    vec3 m=mix(rock,ice,snow); m=mix(m,haze,smoothstep(.50,.33,p.y)*.8+.12);
    col=mix(col,m,smoothstep(0.,px*2.,top-p.y));
  }
  // forested ridges, far to near
  float step_=floor(uTravel),part=uTravel-step_;
  for(int i=0;i<6;i++){
    float d=(float(i)+part)/6.,k=float(i)-step_,s=.36/(1.10-d);
    float seed=fract(k*.618)*19.;
    float x=(p.x-uMouse.x*.03*d)/s*.62+seed*3.+uTime*.004;
    float hill=.405+(wave(x,seed)*.17-.175)*s;
    float y=(p.y-hill)/s;
    if(y>.24) continue;
    float a=step(y,0.);
    float size=smoothstep(.0,.45,d);
    if(y>-.02&&size>.05){
      for(int j=0;j<2;j++){
        float w=j==0?.070:.046, cx=x/w+float(j)*.5, cell=floor(cx), r=hash(vec2(cell,k+float(j)*31.));
        float grove=smoothstep(.35,.6,noise(vec2(cell*w*2.1,k*3.7)));
        float th=(.07+.10*r)*(j==0?1.:.72)*size*grove; if(th<.012) continue;
        float t=(y+.012)/th; if(t>1.) continue;
        float dx=(fract(cx)-.5-(r-.5)*.2)*w-sin(uTime*.9+cell*1.7)*.0022*t*t;
        float tier=fract(t*mix(5.,7.,r));
        float half_=th*.165*(1.-t)*(1.12-.5*tier)+.0008;
        a=max(a,smoothstep(px/s,-px/s,abs(dx)-half_));
      }
    }
    if(a<.004) continue;
    vec3 body=d<.5?mix(pick(vec3(.70,.66,.63),vec3(.085,.077,.066)),pick(vec3(.36,.45,.43),vec3(.045,.052,.052)),d*2.):mix(pick(vec3(.36,.45,.43),vec3(.045,.052,.052)),pick(vec3(.085,.155,.14),vec3(.014,.019,.021)),d*2.-1.);
    body+=pick(vec3(.10,.06,.02),vec3(.17,.115,.04))*exp(-abs(y)*13.)*(1.-d)*.9;
    // valley mist gathers under every ridge
    float m=mist(vec2(p.x/s*1.4+seed+uTime*.035*(1.+d),p.y*5./s-uTime*.01));
    float low_=smoothstep(.02,-.30,y);
    float f=low_*(.35+m*.9)*(1.-d*.72)+uFog*(.35+m*.65)*(1.-d*.35);
    body=mix(body,haze,clamp(f,0.,.97));
    col=mix(col,body,a*smoothstep(1.,.93,d));
  }
  float veil=mist(vec2(p.x*1.6+uTime*.05,p.y*2.6-uTravel*.4));
  col=mix(col,haze,uFog*smoothstep(.25,.8,veil+uFog*.25)*.72);
  }
  // the snow bank
  float k=bank-p.y;
  if(k>-.01){
    vec3 b=page; float lip=exp(-max(k,0.)*26.)*(1.-smoothstep(.6,1.,uRise));
    b+=pick(vec3(.05,.035,.02),vec3(.42,.30,.12))*lip;
    b-=pick(vec3(.075,.05,.035),vec3(-.012))*smoothstep(-.1,1.,sin(k*22.+wave(p.x*2.+2.,5.)*3.6))*(1.-uRise)*.8;
    float n=p.y*5.+uScroll*1.6+wave(p.x*1.5+uTime*.035+p.y*.9,2.)*1.5+wave(p.y*2.2+uScroll*.7-uTime*.02,5.)*.7;
    b=mix(b,pick(vec3(.80,.55,.42),vec3(.62,.45,.20)),smoothstep(.022,.004,abs(fract(n)-.5))*smoothstep(.6,1.,uRise)*mix(.24,.22,uNight));
    col=mix(col,b,smoothstep(-px,px,k));
  }
  col+=(hash(v*uSize+fract(uTime)*61.)-.5)/150.;
  gl_FragColor=vec4(col,1.);
}`;

export function Landscape() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const home = usePathname() === '/';

  useEffect(() => {
    const el = canvas.current!;
    const kit = fullscreen(el, FRAGMENT);
    if (!kit) return;
    const { gl, at } = kit;
    const still = calm();
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let night = currentTheme() === 'dark' ? 1 : 0, goal = night, frame = 0, last = 0, time = 20, quality = 1;
    let now_: { travel: number; fog: number; rise: number; sun: number } | null = null;

    const size = () => {
      const scale = Math.min(devicePixelRatio, 1.5) * (innerWidth < 800 ? 0.72 : 0.8) * quality;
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
      const foot = clamp((vh - (document.querySelector('.foot')?.getBoundingClientRect().top ?? 1e6)) / (vh * 0.8));
      const want = scene.drive ?? { travel: 0.3, fog: 0, rise: clamp((home ? 0 : 0.8) + scrollY / vh / 0.9), sun: 1 };
      const aim = { ...want, rise: mix(want.rise, -0.12, foot), fog: mix(want.fog, 0.05, foot), sun: mix(want.sun, 1, foot) };
      const k = 1 - Math.exp(-dt * 8);
      now_ = !now_ || still ? aim : { travel: mix(now_.travel, aim.travel, k), fog: mix(now_.fog, aim.fog, k), rise: mix(now_.rise, aim.rise, k), sun: mix(now_.sun, aim.sun, k) };
      night = still ? goal : night + clamp(goal - night, -dt / 1.1, dt / 1.1);
      mouse.x = mix(mouse.x, mouse.tx, 0.05);
      mouse.y = mix(mouse.y, mouse.ty, 0.05);
      gl.uniform2f(at('uSize'), el.width, el.height);
      gl.uniform1f(at('uTime'), time);
      gl.uniform1f(at('uRise'), now_.rise);
      gl.uniform1f(at('uTravel'), now_.travel);
      gl.uniform1f(at('uFog'), now_.fog);
      gl.uniform1f(at('uSun'), now_.sun);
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

  return <canvas ref={canvas} className="landscape" aria-hidden="true" />;
}
