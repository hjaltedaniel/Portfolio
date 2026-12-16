import { createEffect, createSignal, onCleanup } from 'solid-js';
import './quiz.css';

// The same chorus in two keys, with a plucked bass and a bell overtone.
function chorus(output,major,finished){
 const audio=output.context;
 const third=major?4:3;
 const beat=major ? .23 : .32;
 const start=audio.currentTime+.05;
 function note(step,pitch,level,length,ratio=1){
  const time=start+step*beat;
  const tone=audio.createOscillator(),gain=audio.createGain();
  tone.frequency.value=392*2**(pitch/12)*ratio;
  gain.gain.setValueAtTime(0,time);
  gain.gain.linearRampToValueAtTime(level,time+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,time+length);
  tone.connect(gain).connect(output);
  tone.start(time);
  tone.stop(time+length);
  return tone;
 }
 [third,third,third,null,third,third,third,null,third,7,0,2,third].forEach((pitch,i)=>{
  if(pitch===null)return;
  const step=i+(!major&&i%2 ? .28 : 0);
  note(step,pitch,.17,.92);
  note(step,pitch,.045,.36,2.01);
 });
 [0,7,0,7,0,7,0].forEach((pitch,i)=>note(i*2,pitch-24,.12,.64));
 note(12,7,.065,1.3).onended=finished;
}

export default function Quiz(props){
 const {copy}=props;
 const [revealed,setRevealed]=createSignal(false);
 const [major,setMajor]=createSignal(false);
 const [playing,setPlaying]=createSignal(false);
 const [guess,setGuess]=createSignal('');
 const [level,setLevel]=createSignal(0);
 let context,deck,frame;
 function stop(){
  cancelAnimationFrame(frame);
  setLevel(0);
  context?.close();
  context=undefined;
  setPlaying(false);
 }
 onCleanup(stop);
 createEffect(()=>{if(!props.active)stop();});
 function play(){
  if(playing())return stop();
  const audio=new AudioContext();
  context=audio;
  setPlaying(true);
  const meter=audio.createAnalyser();
  meter.connect(audio.destination);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   meter.fftSize=512;
   const samples=new Float32Array(meter.fftSize);
   function readMeter(){
    meter.getFloatTimeDomainData(samples);
    setLevel(Math.round(Math.max(...samples)*24));
    frame=requestAnimationFrame(readMeter);
   }
   readMeter();
  }
  const compare=revealed();
  function side(original){
   setMajor(original);
   chorus(meter,original,()=>{
    if(context!==audio)return;
    if(compare && !original)side(true);
    else stop();
   });
  }
  side(!!guess() && !compare);
  if(guess())setRevealed(true);
 }
 function answer(song){
  stop();
  setGuess(song);
  setRevealed(false);
  setMajor(false);
  deck.focus({preventScroll:true});
 }
 return <div class="turntable" classList={{spinning:playing(),bright:major()}}>
  <button ref={deck} class="deck" onClick={play}>
   <svg viewBox="0 0 300 196" aria-hidden="true" fill="var(--ink)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">
    <rect x="11" y="12" width="278" height="180" rx="13"/>
    <rect x="11" y="5" width="278" height="180" rx="13" fill="#eaba7a"/>
    <rect x="17" y="11" width="266" height="168" rx="9" fill="#f3d9aa" stroke-width="1"/>
    <circle cx="109" cy="95" r="80" fill="var(--paper)"/>
    <g class="disc">
     <circle cx="109" cy="95" r="76"/>
     <path d="M109 95 64 37Q83 22 109 22L109 95 154 153Q135 168 109 168Z" fill="#ffffff38" stroke="none"/>
     {[38,42,49,53,60,64,68,72].map(r=><circle cx="109" cy="95" r={r} fill="none" stroke="#fff4" stroke-width=".8"/>)}
     <circle class="label" cx="109" cy="95" r="31" fill="var(--red)" stroke="var(--paper)" stroke-width="1"/>
     <path d="M109 69v52m-22-39 44 26m0-26-44 26m16-34 6 6 6-6m0 42-6-6-6 6" stroke="var(--paper)" fill="none"/>
     <circle cx="109" cy="95" r="5" fill="var(--paper)"/>
    </g>
    <circle cx="239" cy="46" r="22"/>
    <g class="stylus">
     <path d="M239 26v88l-17 26" stroke-width="10" fill="none"/>
     <path d="M239 24v90l-17 26" stroke-width="6" stroke="var(--paper)" fill="none"/>
     <path d="m219 127 14 9-14 19-14-9z" fill="var(--red)"/>
     <circle cx="239" cy="46" r="10" fill="var(--paper)"/>
     <path d="m235 50 8-8"/>
    </g>
    <circle cx="262" cy="154" r="10" fill="var(--paper)"/>
    <path d="m262 154 5-7"/>
    <rect x="253" y="71" width="21" height="55" rx="3"/>
    {[0,1,2,3,4,5,6,7].map(i=><rect x="257" y={118-i*6} width="13" height="4" rx="1" stroke="none"
     fill={level()<=i?'#514947':i<5?'#99dfa0':i<7?'#ffcd58':'#ff5747'}/>)}
    <circle cx="198" cy="26" r="4" fill={playing()?'var(--red)':'var(--paper)'}/>
   </svg>
   <span>{playing()?copy.stop:revealed()?copy.both:guess()?copy.reveal:copy.play}</span>
  </button>
  <div class="song-options" aria-live="polite" aria-atomic="true">
   {revealed()?<>
    <strong>{guess()===copy.answer?copy.right:copy.wrong} {copy.answer}</strong>
    <button onClick={()=>answer('')}>{copy.again}</button>
   </>:guess()?<>
    <span>{copy.guess} · <strong>{guess()}</strong></span>
    <button onClick={()=>{setRevealed(true);deck.focus({preventScroll:true});}}>{copy.silent}</button>
   </>:copy.options.map(song=><button onClick={()=>answer(song)}>{song}</button>)}
  </div>
 </div>;
}
