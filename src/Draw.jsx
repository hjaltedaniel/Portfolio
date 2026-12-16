import { createSignal } from 'solid-js';
import './draw.css';

export default function Draw({copy}){
 const [recipient,setRecipient]=createSignal('');
 const [last,setLast]=createSignal('');
 const names=[...copy.names];
 // A shuffled circle gives everyone one recipient and keeps repeat visits consistent.
 for(let i=names.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [names[i],names[j]]=[names[j],names[i]];
 }
 let opener,close;
 function open(event,name){
  opener=event.currentTarget;
  setLast(name);
  setRecipient(names[(names.indexOf(name)+1)%names.length]);
  close.focus({preventScroll:true});
 }
 function fold(){
  setRecipient('');
  opener.focus({preventScroll:true});
 }
 return <div class="santa" classList={{unsealed:!!recipient()}}>
  <div class="envelope">
   <div class="flap" aria-hidden="true">
    <svg viewBox="0 0 56 56">
     <circle cx="28" cy="28" r="26" fill="#9e221c"/>
     <circle cx="28" cy="27" r="23" fill="var(--red)" stroke="#d45441" stroke-width="2"/>
     <g stroke="#ffe6b4" stroke-width="1.6" stroke-linecap="round" fill="none">
      {[0,60,120,180,240,300].map(angle=><path transform={'rotate('+angle+' 28 27)'} d="M28 27V10m-5 5 5 4 5-4"/>)}
     </g>
    </svg>
   </div>
   <div class="santa-slip" aria-live="polite" aria-atomic="true">
    {recipient() && <>{copy.reveal} <strong>{recipient()}</strong></>}
   </div>
   <svg class="pocket" viewBox="0 0 240 144" aria-hidden="true">
    <path d="M0 0l132 82L0 144z" fill="#36594d"/>
    <path d="M240 0L108 82l132 62z" fill="#315247"/>
    <path d="M0 144l120-78 120 78" fill="#426456" stroke="#1b382e"/>
    <path d="M7 133l113-74 113 74M7 137h226" stroke="#dbbd84" fill="none" stroke-dasharray="3 3"/>
    <g fill="none" stroke="#f6ddb0" stroke-linecap="round" stroke-linejoin="round">
     <path d="M120 101l-6 10h4l-8 9h6l-9 9h26l-9-9h6l-8-9h4zM120 129v5"/>
     <path d="M80 111v8m-4-4h8m70-4v8m-4-4h8M30 74v6m-3-3h6m177-3v6m-3-3h6"/>
    </g>
   </svg>
  </div>
  <div hidden={!!recipient()}>
   {last()?<button class="reopen" onClick={event=>open(event,last())}>{copy.reopen.replace('{name}',last())}</button>:copy.prompt}
   <div class="santa-names">
    {copy.names.map(name=><button onClick={event=>open(event,name)}>{name}</button>)}
   </div>
  </div>
  <div hidden={!recipient()}>
   <button ref={close} onClick={fold}>{copy.hide}</button>
  </div>
 </div>;
}
