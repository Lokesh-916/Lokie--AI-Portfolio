// Hands the canvas to a worker (public/load/relief.js), then lets the layers open once the page behind them is ready. It works before React loads.
const run = `(function(d,s){if(!d.classList.contains('loading'))return;var c=s.previousElementSibling,over=0,q=Math.min(devicePixelRatio||1,innerWidth<800?2:1.5);
function out(){if(over++)return;d.classList.add('opening-out');setTimeout(function(){d.classList.remove('loading','opening-out','relief')},260)}
function ready(n){var r=document.querySelector('.ride-pin');return document.readyState!=='loading'&&(!r||r.matches('.live,.plain'))||n>24}
try{var w=new Worker('/load/relief.js?v=4'),o=c.transferControlToOffscreen();w.onerror=out;
w.onmessage=function(e){if(e.data==='on'){clearTimeout(late);setTimeout(out,3800);d.classList.add('relief');(function wait(n){if(ready(n))w.postMessage('open');else setTimeout(wait,50,n+1)})(0)}else{if(e.data==='done')over++,d.classList.remove('loading','relief');else out();w.terminate()}};
w.postMessage({canvas:o,w:Math.round(innerWidth*q),h:Math.round(innerHeight*q),dark:d.dataset.theme==='dark'},[o]);var late=setTimeout(function(){w.terminate();out()},2500)}catch(e){out()}})(document.documentElement,document.currentScript)`;

/** The opening: a paper relief of mountains rises out of a map, one road climbs to the pass, and the layers peel away to show the page. */
export function Loader() {
  return <div className="loader" aria-hidden="true"><canvas /><script dangerouslySetInnerHTML={{ __html: run }} /></div>;
}
