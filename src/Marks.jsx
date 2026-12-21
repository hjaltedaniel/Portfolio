// Small pen illustrations. The moving strokes belong to the subject of each essay.
const drawings={
 tea: <>
  <path d="M10 24h48c-1 16-9 23-24 23S12 39 10 24ZM58 26c19-8 16 11-4 12M4 48q29 8 61 0"/>
  <path class="steam" d="M24 18C15 9 31 11 24 3m11 15C26 9 42 11 35 3m11 15C37 9 53 11 46 3"/>
 </>,
 energy: <>
  <path d="M5 46c13 4 25-2 23-10-2-7-13-3-7 4 7 8 25-3 27-11M39 18l18 11-3 5q-5 8-14 3t-4-13zM38 18l2-4 20 12-3 4M45 16l5-9 3 2-5 9m5 3 6-10 3 2-6 10"/>
  <path class="spark" d="M68 8l-7 10 8-2-5 10 14-16-9 3 4-7zM29 12l-4-5m1 12-9-2m10 9-5 3M65 36l8 3m-14 2 4 6"/>
 </>,
 budget: <>
  <g class="slip"><path d="M22 48 13 10l5 2 3-5 6 3 3-5 6 2 4-4 7 30M19 18l19-5M21 23l8-2m5-1 5-1M23 29l8-2m5-1 5-1M24 35l17-4M25 42l10-2"/></g>
  <path d="M37 37c0-6 28-7 28-1s-28 7-28 1v10c1 6 27 5 28 0V36M37 42c2 5 25 4 28 0M43 40v3m5-2v3m8 2v3m4-4v3"/>
  <ellipse cx="62" cy="21" rx="8" ry="12" transform="rotate(32 62 21)"/><path d="m66 17-5 1 4 4-6 2m7-9-8 12"/>
 </>,
 dashboard: <>
  <path d="M12 37 8 7l45-3 1 10M10 15l42-3M15 11h1m4 0h1m4-1h1M28 49l-2-31 45-3 2 28-11 1M27 26l44-3M32 22h1m4 0h1m4 0h1M28 49l19-2M33 32l11-1M33 37l7-1"/>
  <path class="pointer" d="m50 32 4 18 4-5 5 7 4-3-6-6 7-2z"/>
 </>,
 discovery: <>
  <path d="M11 13l26-6 8 36-25 6zM17 19l11-3m-9 9 10-3m-9 9 7-2m-5 8 10-3M43 8l20 3-1 6"/>
  <g class="lens"><circle cx="49" cy="27" r="13"/><path d="M43 22q3-5 9-3M60 34l16 11-4 5-15-13"/></g>
 </>
};
export function Mark({name}){
 return <svg class="mark" data-ink={name} aria-hidden="true" viewBox="0 0 84 56" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{drawings[name]}</svg>;
}

export function Portrait({site,large=false}){
 const sizes=large?'(max-width: 700px) 100vw, 320px':'190px';
 return <figure class={large?'photo':'portrait'}>
  <picture>
   <source type="image/avif" srcset="/images/portrait-480.avif 480w, /images/portrait-800.avif 800w, /images/portrait-1086.avif 1086w" sizes={sizes}/>
   <img src="/images/portrait-800.webp" alt={site.portraitAlt} width="1086" height="1448" fetchpriority="high"/>
  </picture>
  {!large && <svg viewBox="0 0 240 240" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
   <path class="orbit" d="M197 54C156-5 39 5 20 101S103 250 178 203 226 22 120 18C33 14-16 128 55 193"/>
   <path d="M197 30l6-20m5 27 17-19m-9 30 18-5M31 188l-17 8m26 5-14 16"/>
  </svg>}
  {!large && <svg class="jersey" viewBox="0 0 32 28" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#fff" d="M12 1h8v1h4v2h2v2h2v4h2v5h2v6h-3v1h-4v-3h-2v8H9v-8H7v3H3v-1H0v-6h2v-5h2V6h2V4h2V2h4z"/>
 <path fill="#ef2847" d="M9 3h4v2h2v1h2V5h2V3h4v2h2v2h2v4h2v4h-5v-4h-2v10H10V11H8v4H3v-4h2V7h2V5h2zM10 24h12v2H10zM1 17h6v2H1zM25 17h6v2h-6z"/>
 <path fill="#070938" d="M13 1h6v2h-2v1h-2V3h-2zM11 22h10v1H11zM1 19h5v1H1zM26 19h5v1h-5z"/>
 <path fill="white" fill-rule="evenodd" d="M13 8h6v1h1v4h-1v1h1v5h-1v1h-6v-1h-1v-5h1v-1h-1V9h1zM15 10v3h2v-3zM15 15v3h2v-3z"/>
 </svg>}
 </figure>;
}
