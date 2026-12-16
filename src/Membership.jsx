import { createSignal } from 'solid-js';
import './membership.css';

export default function Membership({copy}){
 const [choice,setChoice]=createSignal(null);
 const winter=()=>choice()!==null;
 let renew,reset;
 function choose(value){
  setChoice(value);
  (winter()?reset:renew).focus({preventScroll:true});
 }
 return <div class="membership" classList={{winter:winter(),hitched:choice()===true}}>
  <div class="member-card">
   <strong>{copy.member}</strong>
   {copy.household}
   <svg viewBox="0 0 320 118" aria-hidden="true" fill="#fff6da" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
    <circle class="sun" cx="225" cy="40" r="29" fill="#e99c64" stroke="none"/>
    <path class="hill" d="M0 50Q64 18 179 56T320 36v52H0Z" fill="#b9c9ad"/>
    <path class="hill" d="M0 44Q67 70 150 61T320 46v42H0Z" fill="#819f85"/>
    {[29,84,252,297].map(x=><g transform={`translate(${x} 60)`}>
     <path d="M0 10V-15" stroke-width="4"/><path d="M0 0Q-16 0 0-35Q16 0 0 0" fill="#476e58"/>
    </g>)}
    <path d="M102 74V48h47v26M147 74V22l13-20 13 20v52M147 22h26M109 56v9m10-9v9m10-9v9m10-9v9" stroke-width="2"/>
    <path fill="#ad4835" d="M97 48l10-17h40v17zm48-26 15-20 15 20z"/>
    <circle cx="160" cy="34" r="7"/><path d="M160 29v5l4 2m-11 38V59a7 7 0 0 1 14 0v15" fill="#476e58"/>
    <path d="M187 74V55h26l14-12 14 12v19zM213 55v19m-17-12h8v6h-8zm28 12V61h7v13" />
    <path d="M183 55l14-12h30l-14 12z" fill="#ad4835"/>
    <path class="hill" d="M0 76Q70 58 154 73T320 63v56H0" fill="#476e58"/>
    <path d="M0 98h320v14H0" fill="#576459" stroke="none"/>
    <path d="M0 106h320" stroke="#fff6da" stroke-dasharray="14 12"/>
    <g class="trip">
     <path fill="#d99d57" d="M19 79h56v17H19zM75 94h17v-4"/>
     <path d="M21 84h52m-52 6h52M27 79v17m40-17v17" stroke-width="1"/>
     <path class="frost" fill="white" d="M18 80q0-5 10-4t16-1q8-2 17 1t15 4z"/>
     <g class="van">
      <path fill="#be4633" d="M91 96V70q0-5 6-5h35q5 0 9 6l7 10 10 3v12z"/>
      <path fill="#cde4e4" d="M97 70h22v11H97zm28 0h10l8 11h-18z"/>
      <path d="M122 66v29m4-10h5m-38 2h24"/>
      <path d="M153 87h5v5h-5z" fill="#ffe38d"/>
      <use href="#tyre" x="61"/>
      <use href="#tyre" x="96"/>
     </g>
     <g id="tyre">
      <circle cx="47" cy="97" r="8" fill="#22292b"/>
      <circle cx="47" cy="97" r="3" fill="#faf2d7"/>
     </g>
    </g>
    {winter() && <g class="flurries" fill="white" stroke="none">
     {Array.from({length:48},(_,i)=><circle cx={i*47%320} cy={i*31%107-33} r={i%3===0?2:1.2}/>)}
    </g>}
   </svg>
   <div>{copy.valid} <b>{choice()?2027:2026}</b></div>
   {winter() && <em>{choice()?copy.renewed:copy.expired}</em>}
  </div>
  <div class="benefit" role="status">{winter()?choice()?copy.yesMessage:copy.noMessage:copy.prompt}</div>
  <div class="renewal">
   <button ref={renew} hidden={winter()} onClick={()=>choose(true)}>{copy.renew}</button>
   <button hidden={winter()} onClick={()=>choose(false)}>{copy.lapse}</button>
   <button ref={reset} hidden={!winter()} onClick={()=>choose(null)}>{copy.reset}</button>
  </div>
 </div>;
}
