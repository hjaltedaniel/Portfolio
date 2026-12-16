import { createSignal } from 'solid-js';

export function Reading({copy,fallback}){
 const [zero,setZero]=createSignal(false);
 return <>
  <svg class="plot" viewBox="0 0 400 164" aria-hidden="true" classList={{assumed:zero()}}>
   <path d="M64 32H362M64 116H362" stroke="currentColor" stroke-opacity=".22"/>
   <g fill="currentColor">
    <text x="0" y="37">2 kWh</text><text x="0" y="121">0 kWh</text>
    <text x="64" y="152" text-anchor="middle">13:00</text><text x="213" y="152" text-anchor="middle">14:00</text><text x="362" y="152" text-anchor="middle">15:00</text>
   </g>
   <g fill="var(--red)">
    <path class="trace" d="M64 32L213 116 362 32" fill="none" stroke="var(--red)" stroke-width="3" pathLength="1"/>
    <circle cx="64" cy="32" r="5"/><circle cx="362" cy="32" r="5"/>
    <circle class="sample" cx="213" cy="116" r="5"/>
    <text x="213" y="69" text-anchor="middle">{zero()?copy.zero:copy.gap}</text>
   </g>
  </svg>
  <span class="sr">13:00 · 2 kWh / 14:00 · {zero()?copy.zero:copy.gap} / 15:00 · 2 kWh</span>
  {fallback ? <p>{copy.recorded} {copy.fallback}</p> : <>
  <button type="button" onClick={()=>setZero(!zero())}>{zero()?copy.restore:copy.assume}</button>
  <p class="result" aria-live="polite">{zero()?copy.estimated:copy.recorded}</p>
  </>}
 </>;
}
