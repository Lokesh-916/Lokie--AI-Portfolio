/* eslint-disable @next/next/no-img-element */
// The timing lives in CSS. An inline script in the layout ends it, so it works before React loads.
export function Loader() {
  return (
    <div className="loader" aria-hidden="true">
      <div className="diorama">
        {(['peak', 'falls', 'trees'] as const).map((n) => <img key={n} className={n} src={`/load/${n}.webp`} alt="" loading="lazy" />)}
        <i className="tarmac" />
        <img className="dog" src="/load/dog.webp" alt="" loading="lazy" /><img className="bike" src="/load/bike.webp" alt="" loading="lazy" />
      </div>
    </div>
  );
}
