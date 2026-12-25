// Plays the clip as soon as it can, then holds its last frame until the film on the home page has drawn its first, which is the same picture. If it cannot play in time, or at all, or the connection is slow, the camp simply fades into the page. It works before React loads.
const run = `(function(d,s){if(!d.classList.contains('loading'))return;var b=s.parentNode,v=b.querySelector('video'),over=0;
function out(){d.classList.add('opening-out');setTimeout(function(){d.classList.remove('loading','opening-out')},320)}
function end(t){setTimeout(function w(n){var r=document.querySelector('.ride-pin');if(!r||r.matches('.live,.plain')||n>40)out();else setTimeout(w,50,(n||0)+1)},t)}
function skip(){if(over++)return;v.removeAttribute('src');v.load();end(0)}
var c=navigator.connection;if(c&&(c.saveData||/2g|3g/.test(c.effectiveType)))return skip();
v.muted=true;v.onplaying=function(){if(over++)return;v.style.opacity=1;end(2280)};v.onerror=skip;
v.oncanplaythrough=function(){v.oncanplaythrough=null;if(!over){var p=v.play();if(p)p.catch(skip)}};
v.src='/load/'+d.dataset.theme+'-'+(innerWidth<innerHeight?'tall':'wide')+'.mp4';v.preload='auto';v.load();setTimeout(skip,2400)})(document.documentElement,document.currentScript)`;

/** The opening: from the camp at night, the whole ride rewinds in two seconds while the sun comes up, and stops on the film's first shot. In the dark theme, day turns to night instead. */
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      {(['light', 'dark'] as const).map((t) => { const from = t === 'light' ? 'dark' : 'light'; return <picture key={t} className={`only-${t}`}><source media="(orientation: portrait)" srcSet={`/load/${from}-tall-camp.avif`} /><img src={`/load/${from}-wide-camp.avif`} alt="" loading="lazy" fetchPriority="high" /></picture>; })}
      <video muted playsInline preload="none" />
      <script dangerouslySetInnerHTML={{ __html: run }} />
    </div>
  );
}
