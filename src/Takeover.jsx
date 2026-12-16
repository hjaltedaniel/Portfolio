import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { Portal } from 'solid-js/web';
import '@fontsource/pixelify-sans/latin-700.css';
import './takeover.css';

function Charlotte(){
 return <>
  {[13,22,17,31,16,24,12,8,14,9,16,22,34,48,29,18,37,22,26,12].map((h,i)=>
   <g transform={`translate(${16*i} ${38-h})`}>
    {h===48 && <path fill="#ffdb83" d="M1 0v-4h3v-4h2v-5h1v5h2v4h3v4z"/>}
    <path fill={i%2?'#253970':'#344e94'} d={`M0 0h14v${h}H0z`}/>
    <rect x="2" y="2" width="11" height={h-2} fill="url(#windows)"/>
   </g>)}
  <path fill="#182356" d="M0 38V28h24v4h52v-7h27v6h23v-5h29v6h37v-3h39v-7h18v6h38v-4h33v14z"/>
  <path fill="#86cafa" d="M0 36h320v1H0z"/>
 </>;
}

function Carolina(){
 return <>
  <path fill="#283c76" d="M0 8V5h320v3zM0 12h320v26H0z"/>
  {[42,90,218,266].map(x=><g transform={`translate(${x} -15)`}>
   <path fill="#ef3150" d="M0 0h12v19l-6-4-6 4z"/>
   <path fill="#111739" d="M3 2h6v5H3zm0 7h6v5H3z"/>
  </g>)}
  <path fill="url(#bulbs)" d="M0 5h320v2H0z"/>
  {Array.from({length:16},(_,i)=>
   <g transform={`translate(${20*i})`}>
    <g opacity=".65" class="fans" style={{'--wave':(15-i)*42+'ms'}}>
     <rect width="20" y="13" height="25" fill="url(#crowd)"/>
     <path fill={i%3?'#ff3656':'#fff'} d="M2 14v-4h2v-2h10v2h2v4h-2v-3H4v3z"/>
    </g>
   </g>)}
  <path fill="#e52b49" d="M0 35h320v3H0z"/>
  <path class="beam" fill="#b9eeff" opacity=".16" d="M38-21h7l75 56H63zm244 0h-7l-75 56h57z"/>
 </>;
}

function Scene({index}){
 return <g class="scene">
  <path fill="url(#night)" d="M0-28h320v66H0z"/>
  {index!==2 && <>
   <path fill="#ffe584" transform="translate(-197 -20)" d="M254 4h6v2h-4v3h-1v5h2v2h3v1h4v-2h2v3h-3v2h-9v-2h-3v-3h-2V9h2V6h3z"/>
   <path fill="#c1ecff" d="M54 3h1v2h2v1h-2v2h-1V6h-2V5h2zM110 20h1v1h-1zm-11-9h2v2h-2zm137 0h1v2h-1zm50-5h1v1h-1zM208 6h1v2h2v1h-2v2h-1V9h-2V8h2zM14 4h1v1h-1z"/>
   <path fill="#162858" d="M0 35h28v-4h16v3h23v-5h23v4h17v-2h22v5h47v-3h14v-3h26v-4h33v5h14v-4h57v17H0z"/>
   <path fill="url(#stars)" d="M0-25h320v50H0z"/>
  </>}
  {index===0 && <>
   <path fill="#314e88" d="M185 38V21h26v17zM180 21l18-13 18 13z"/>
   <path fill="#fff" d="M179 20l19-14 19 14h-5l-14-10-14 10z"/>
   <path fill="#ffda77" d="M189 25h5v6h-5zm12 0h5v6h-5z"/>
   {[5,21,32,49,92,102,120,174,222,230,242,276,291,306,316].map((x,i)=>
    <use href="#fir" transform={`translate(${x} 39) scale(${[1.38,.64,1,.48][i%4]}) translate(0 -26)`}/>)}
   <path class="snow" fill="url(#flakes)" d="M0-60h320v98H0z"/>
  </>}
  {index===1 && <Charlotte/>}
  {index===2 && <Carolina/>}
 </g>;
}

function Rink({chapter,current,advance,busy,previous}){
 return <div class="ice" data-scene={chapter()} classList={{firing:busy(),arriving:previous()!==null}}>
  <svg viewBox="0 -28 320 84" shape-rendering="crispEdges" aria-hidden="true">
   <defs>
    <linearGradient id="night" x2="0" y2="1">
     <stop stop-color="#090e36"/><stop offset="1" stop-color="#384989"/>
    </linearGradient>
    <pattern id="stars" width="73" height="28" patternUnits="userSpaceOnUse">
     <path fill="#92d7ff" d="M12 5h1v1h-1zm31 14h1v1h-1zm23-7h2v1h-2z"/>
    </pattern>
    <pattern id="flakes" width="51" height="32" patternUnits="userSpaceOnUse">
     <path fill="#fff" d="M7 4h1v1H7zm29 17h1v1h-1zm-13 7h2v1h-2z"/>
    </pattern>
    <pattern id="windows" width="8" height="9" patternUnits="userSpaceOnUse">
     <path fill="#85ceff" d="M1 1h2v2H1zm4 4h2v2H5z"/>
     <path fill="#ffdb83" d="M5 1h2v2H5z"/>
    </pattern>
    <pattern id="bulbs" width="5" height="4" patternUnits="userSpaceOnUse">
     <path fill="#fffac4" d="M0 0h3v4H0z"/>
    </pattern>
    <pattern id="crowd" width="20" height="12" patternUnits="userSpaceOnUse">
     <path fill="#ffc996" d="M1 1h3v3H1zm5 0h3v3H6zm10 0h3v3h-3zM4 7h3v3H4zm10 0h3v3h-3z"/>
     <path fill="#ff3750" d="M0 4h5v3H0zm15 0h5v3h-5zM8 9h5v3H8z"/>
     <path fill="#deeaff" d="M5 4h5v3H5zm8 6h5v2h-5zM11 1h3v3h-3z"/>
    </pattern>
    <g id="fir">
     <path fill="#213972" d="M0 0h2v3h2v4h2v3H4v2h3v3h2v3H6v2h3v3h2v3H-9v-3h2v-3h3v-2h-3v-3h2v-3h3v-2h-2V7h2V3h2z"/>
     <path fill="#769dc7" d="M0 0h2v4h2v3H2V6H0v2h-2V4h2zM-2 12v2h-2v2h-2v-2h1v-2z"/>
    </g>
    <pattern id="mesh" width="4" height="4" patternUnits="userSpaceOnUse">
     <path fill="#6c91af" d="M0 0h1v4H0zM1 0h3v1H1z"/>
    </pattern>
   </defs>
   <Show when={previous()!==null}><Scene index={previous()}/></Show>
   <Show when={chapter()+1} keyed>{n=><Scene index={n-1}/>}</Show>
   <path fill="#ccf3ff" d="M0 38h320v18H0z"/>
   <path fill="#89c9e6" d="M0 39h320v2H0zM4 50h37v1H4zm64 3h35v1H68zm41-9h21v1h-21zm85 6h28v1h-28zm85-6h36v1h-36zm-27 9h42v1h-42z"/>
   <path fill="#447cac" d="M58 48h29v2H58zm177 0h40v2h-40z"/>
   <g class="net">
    <path class="lamp" fill="#ff384e" d="M248 27v-5h6v5z"/>
    <path class="lamp" fill="#fff5af" d="M249 23h2v2h-2z"/>
    <path fill="url(#mesh)" d="M242 29h16l10 18h-26z"/>
    <path fill="#de2746" d="M241 48V27h19v4h3v6h3v5h3v6h-12V30h-13v18zm19-3h6v-3h-3v-5h-3z" fill-rule="evenodd"/>
   </g>
   <g transform="translate(59 9)">
    <g class="skater">
     <path fill="#121633" d="M4 26h15v6h2v5h4v2h-9v-6h-6v3H6v3h-9v-3h5v-6h2z"/>
     <g class="torso">
      <path fill="#f43154" d="M4 12h13v3h4v4h4v7h-7v4H2V19H0v-4h4z"/>
      <path fill="#ffb57e" d="M10 4h10v4h2v2h-3v3h-9z"/>
      <path fill="#fc3450" d="M7 3h3V0h9v2h2v5h-9v4H7z"/>
      <path fill="#fff" d="M8 4h11v1H8zM3 25h15v2H3zm5-10h6v8H8zm2 1v2h2v-2zm0 4v2h2v-2z" fill-rule="evenodd"/>
      <path fill="#151a42" d="M17 7h1v2h-1zm5 15h5v5h-5z"/>
      <path class="stick" fill="#482754" d="M20 17h2v3h2v4h2v4h2v4h2v4h8v3H28v-5h-2v-4h-2v-4h-2v-5h-2z"/>
     </g>
    </g>
   </g>
   <g class="puck">
    <path class="trail" fill="#fff" d="M66 46h32v1H66zm12 2h20v1H78z"/>
    <rect x="98" y="45" width="6" height="4" fill="#121633"/>
   </g>
   <path class="burst" fill="#ffe468" d="M245 24v-9h3v9zm7 0 4-11 3 2-5 9zm8 1 7-5 2 3-8 4z"/>
   <Show when={chapter()===2 && previous()!==null}>
    {Array.from({length:46},(_,i)=>
     <rect class="confetti" x={i*7} y={-28+i*17%30} width="2" height="3"
      fill={['#ff4266','#fff','#ffde62'][i%3]} style={{'--delay':i%7*46+'ms'}}/>)}
   </Show>
  </svg>
  <span class="landing" aria-hidden="true"/>
  <div class="board">
   <span>{current().place} · {chapter()+1}/3</span>
   <button type="button" class="shoot" aria-disabled={busy()} onClick={advance}>{current().action}</button>
  </div>
 </div>;
}

export function Takeover({copy}){
 // Keep the story on this history entry only. A fresh visit opens the reading view.
 const returning=performance.getEntriesByType('navigation')[0]?.type==='back_forward';
 const [chapter,setChapter]=createSignal(returning ? history.state?.chapter ?? null : null);
 const [previous,setPrevious]=createSignal(null);
 const [busy,setBusy]=createSignal(false);
 const active=()=>chapter()!==null;
 const current=()=>copy.chapters[chapter()];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let control,impact,finish;
 const change=index=>{
  history.replaceState({...history.state,chapter:index},'');
  setChapter(index);
 };
 const reset=()=>{
  clearTimeout(impact);
  clearTimeout(finish);
  setPrevious(null);
  setBusy(false);
 };
 const advance=()=>{
  if(busy())return;
  const next=(chapter()+1)%copy.chapters.length;
  if(reduced.matches || next===0){
   change(next);
   return;
  }
  setBusy(true);
  // The puck hits the net 380ms after the 180ms wind-up.
  impact=setTimeout(()=>{
   setPrevious(chapter());
   change(next);
  },560);
  finish=setTimeout(reset,1650);
 };
 const toggle=()=>{
  reset();
  const next=active()?null:0;
  if(document.startViewTransition && !reduced.matches)
   document.startViewTransition(()=>change(next));
  else change(next);
 };
 const escape=event=>{
  if(active() && event.key==='Escape'){
   control.focus();
   toggle();
  }
 };
 onMount(()=>document.addEventListener('keydown',escape));
 onCleanup(()=>{
  reset();
  document.removeEventListener('keydown',escape);
 });
 return <>
  <Show when={active()}>
   <span class="memories" role="status" aria-atomic="true">
    {copy.chapters.map((item,i)=><span aria-hidden={chapter()!==i}>
     <span class="sr">{item.place}, {i+1} of 3. </span>{item.story}
    </span>)}
   </span>
  </Show>
  <button ref={control} type="button" class="rewind" aria-expanded={active()} aria-controls="rink" onClick={toggle}>
   {active()?copy.exit:copy.enter}
  </button>{' '}
  <Show when={active()}>
   <Portal mount={document.getElementById('rink')}>
    <Rink chapter={chapter} current={current} advance={advance} busy={busy} previous={previous}/>
   </Portal>
  </Show>
 </>;
}
