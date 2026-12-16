function Record(){
 return <>
  <g transform="rotate(-9 60 48)">
   <rect x="14" y="18" width="92" height="68" rx="7" fill="#a73323"/>
   <rect x="14" y="13" width="92" height="67" rx="7" fill="#e6ac73"/>
   <rect x="18" y="17" width="84" height="59" rx="5" fill="#f8d598"/>
   <g class="vinyl">
    <circle cx="49" cy="46" r="26" fill="#232629"/>
    {[23,20,17,14].map(r=><circle cx="49" cy="46" r={r} stroke="#62605a" stroke-width=".9"/>)}
    <path d="M49 46L31 31l9-5zm0 0 18 15-9 5z" fill="#aaa9a1" stroke="none"/>
    <circle cx="49" cy="46" r="10" fill="#ec5238" stroke="#fff8e4"/>
    <circle cx="49" cy="46" r="2" fill="#fff8e4"/>
   </g>
   <circle cx="89" cy="28" r="6" fill="#232629"/>
   <g class="needle">
    <path d="M89 25v24l-11 13" stroke-width="6"/>
    <path d="M89 25v24l-11 13" stroke="#fff8e4"/>
    <rect x="74" y="58" width="8" height="9" fill="#ec5238"/>
   </g>
   <circle cx="93" cy="67" r="4" fill="#fff8e4"/>
  </g>
  <g class="notes" fill="#232629">
   <path d="M88 12L87 3l12-1v6" stroke-width="2.6" fill="none"/>
   <circle cx="85" cy="12" r="3"/><circle cx="97" cy="8" r="3"/>
  </g>
 </>;
}

function Weights(){
 return <>
  <g class="lift">
   <g transform="rotate(-21 60 47)">
    <rect x="7" y="42" width="106" height="12" rx="3" fill="#fff8e4"/>
    <path d="M41 50l5-6m4 6 5-6m5 6 5-6m5 6 5-6" stroke="#8b8b7d"/>
    {[false,true].map(right=><g transform={right?'translate(120 0) scale(-1 1)':undefined}>
     <rect x="16" y="26" width="12" height="44" rx="4" fill="#4382be"/>
     <rect x="26" y="18" width="13" height="60" rx="4" fill="#4382be"/>
     <path d="M20 31v21m11-28v34" stroke="#a9d8e2"/>
     <path d="M27 72h11v3H27z" fill="#232629"/>
     <rect x="11" y="38" width="5" height="20" rx="2" fill="#f5b433"/>
    </g>)}
   </g>
  </g>
  <path class="effort" d="M16 21l-5-7m14 4-1-10m-15 20-6-3M98 76l4 9m2-16 9 5" stroke="#ec5238" stroke-width="3"/>
 </>;
}

function Village(){
 return <>
  <circle class="sunrise" cx="82" cy="34" r="21" fill="#f5b433" stroke="none"/>
  <path fill="#378063" d="M5 72l7-10H7l9-23 10 23h-4l6 10zM86 72l9-12h-8l13-35 13 35h-7l10 12z"/>
  <path fill="#fff8e4" d="M22 76V53h40V26h17v50Z"/>
  <path fill="#ec5238" d="M17 53l12-16h33v16zm42-27L70 5l12 21z"/>
  <circle cx="70" cy="36" r="5"/>
  <path d="M70 33v4l3 1M30 61v6m9-6v6m9-6v6" stroke-width="2.6"/>
  <path fill="#4382be" d="M65 76V61q5-10 10 0v15z"/>
  <path fill="#378063" d="M6 80q40-11 107-1-18 10-98 5z"/>
  <g class="trailer">
   <rect x="78" y="66" width="23" height="11" rx="2" fill="#f5b433"/>
   <path d="M101 75h7v-2"/>
   <circle cx="89" cy="78" r="4" fill="#fff8e4" stroke-width="3"/>
  </g>
 </>;
}

function Letter(){
 return <g transform="rotate(8 60 50)">
  <path fill="#254f42" d="M17 36 59 9l44 27v45H17Z"/>
  <g class="letter">
   <rect x="26" y="20" width="67" height="44" rx="2" fill="#fff8e4"/>
   <path d="M34 28h23M34 34h31M34 40h21" stroke="#4382be" stroke-width="1.5"/>
   <path fill="#ec5238" stroke="none" d="M79 24q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8"/>
  </g>
  <path fill="#378063" d="M17 36l43 26 43-26v45H17z"/>
  <path fill="#40896c" d="M17 81l43-29 43 29z"/>
  <path d="M25 78l35-22 35 22" stroke="#f5b433" stroke-width="1.2"/>
  <g class="seal">
   <circle cx="60" cy="58" r="11" fill="#a73323"/>
   <circle cx="60" cy="56" r="10" fill="#ec5238"/>
   <path fill="#fff8e4" stroke="none" d="M60 49q1 6 5 7-4 1-5 7-1-6-5-7 4-1 5-7"/>
  </g>
 </g>;
}

const artwork={record:Record,weights:Weights,village:Village,gift:Letter};

export function ProjectArt({project,number}){
 if(project.illustration)return <img class="plate" alt="" width="120" height="96" src={project.illustration}/>;
 const Drawing=Object.hasOwn(artwork,project.id) && artwork[project.id];
 return <svg class="plate" viewBox="0 0 120 96" fill="none" stroke="#232629" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {Drawing?<Drawing/>:<g transform="rotate(-9 60 48)">
   <rect x="29" y="11" width="64" height="77" rx="4" fill="#fff8e4"/>
   <rect x="29" y="7" width="64" height="76" rx="4" fill={['#f5b433','#378063','#4382be','#ec5238'][number%4]}/>
   <path d="M40 8v74M82 8v74"/>
   <rect x="46" y="24" width="30" height="27" rx="2" fill="#fff8e4"/>
   <text x="61" y="44" text-anchor="middle" fill="#232629" stroke="none">{String(number).padStart(2,'0')}</text>
  </g>}
 </svg>;
}
