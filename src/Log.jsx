import { createEffect, createSignal } from 'solid-js';
import './log.css';

export default function Log(props){
 const {copy}=props;
 const [history,setHistory]=createSignal([10,12,12,14,16]);
 const [weight,setWeight]=createSignal(16);
 const [sessions,setSessions]=createSignal(0);
 const [playing,setPlaying]=createSignal(false);
 let video;

 createEffect(()=>{if(!props.active)video.pause();});

 function log(){
  setHistory([...history().slice(1),weight()]);
  setSessions(sessions()+1);
 }

 return <div class="squat">
  <div class="squat-ledger">
   <button class="squat-film" aria-label={playing()?copy.pause:copy.play} onClick={()=>video.paused?video.play():video.pause()}>
    <video ref={video} muted playsinline preload="none" poster="/squat.jpg" src="/squat.mp4"
     onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} aria-hidden="true"/>
    <svg viewBox="0 0 32 32" aria-hidden="true">
     <circle cx="16" cy="16" r="15" fill="var(--ink)"/>
     <path fill="var(--paper)" d={playing()?'M11 10h3v12h-3zm7 0h3v12h-3z':'M12 9l11 7-11 7z'}/>
    </svg>
   </button>
   <div aria-live="polite" aria-atomic="true">
    {copy.last}
    <strong>{history().at(-1)} {copy.unit}</strong>
    <div class="squat-chart" aria-hidden="true">
     {history().map(value=><div>{value}<svg width="12" height={value*2}><rect width="100%" height="100%" fill="currentColor"/></svg></div>)}
    </div>
   </div>
  </div>
  <div class="squat-step">
   <button aria-label={copy.down} disabled={weight()<=2} onClick={()=>setWeight(weight()-2)}>−</button>
   <output>{weight()} {copy.unit}</output>
   <button aria-label={copy.up} disabled={weight()>=32} onClick={()=>setWeight(weight()+2)}>+</button>
  </div>
  <button class="primary" onClick={log}>{copy.save}</button>
  <div class="logged" role="status">{sessions()>0 && `✓ ${copy.saved} #${sessions()} · ${history().at(-1)} ${copy.unit}`}</div>
 </div>;
}
