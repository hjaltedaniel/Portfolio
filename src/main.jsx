import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/dm-serif-display/latin-400-italic.css';
import './style.css';
import { createSignal, onCleanup } from 'solid-js';
import { render } from 'solid-js/web';

function Clock(){
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Copenhagen',hour:'2-digit',minute:'2-digit'});
 const [time,setTime]=createSignal(format.format());
 const timer=setInterval(()=>setTime(format.format()),1000);
 onCleanup(()=>clearInterval(timer));
 const angle=()=>Number(time().slice(0,2))*30+Number(time().slice(3))*.5;
 return <time>
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
   <circle cx="10" cy="10" r="10" fill="var(--red)"/>
   <g stroke="var(--paper)" stroke-width="1.5" stroke-linecap="round">
    <path d="M10 10V6" transform={`rotate(${angle()} 10 10)`}/>
    <path d="M10 10V3" transform={`rotate(${Number(time().slice(3))*6} 10 10)`}/>
   </g>
  </svg>
  {time()}
 </time>;
}

const clock=document.querySelector('[data-clock]');
if(clock)render(Clock,clock);
const takeover=document.querySelector('[data-takeover]');
if(takeover){
 const {Takeover}=await import('./Takeover.jsx');
 render(()=><Takeover copy={JSON.parse(takeover.dataset.takeover)}/>,takeover);
}

const example=document.querySelector('[data-example]');
if(example){
 const {Reading}=await import('./Reading.jsx');
 const copy=JSON.parse(example.dataset.example);
 example.replaceChildren();
 render(()=><Reading copy={copy}/>,example);
}

const picker=document.querySelector('.collection');
if(picker){
 const {setupProjects}=await import('./Tinkerings.jsx');
 setupProjects(picker);
}
