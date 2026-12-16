import { createSignal, onCleanup, onMount, Show } from 'solid-js';
import { render } from 'solid-js/web';
import './tinkerings.css';

const demos={
 record:()=>import('./Quiz.jsx'),
 weights:()=>import('./Log.jsx'),
 village:()=>import('./Membership.jsx'),
 gift:()=>import('./Draw.jsx')
};

const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function Icon({path}){
 return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d={path}/></svg>;
}

function Tools({copy,links,picker}){
 const [list,setList]=createSignal(false);
 const [empty,setEmpty]=createSignal(false);
 const entries=links.map(link=>{
  const story=document.getElementById(link.hash.slice(1));
  const demo=story.querySelector('[data-demo]');
  const label=demo?JSON.parse(demo.dataset.copy).label:'';
  return {link,text:[link.querySelector('strong').textContent,story.textContent,label].join(' ').toLowerCase()};
 });
 let input;
 function search(){
  const query=input.value.toLowerCase().trim();
  for(const {link,text} of entries)link.hidden=!text.includes(query);
  setEmpty(links.every(link=>link.hidden));
 }
 function layout(rows){
  if(rows===list())return;
  const plates=motion()?[...picker.querySelectorAll('a:not([hidden]) .plate')]:[];
  const before=plates.map(el=>el.getBoundingClientRect());
  setList(rows);
  picker.classList.toggle('rows',rows);
  const after=plates.map(el=>el.getBoundingClientRect());
  plates.forEach((el,i)=>{
   const a=before[i],b=after[i];
   if(Math.min(a.top,b.top)>innerHeight)return;
   const x=a.x-b.x+(a.width-b.width)/2,y=a.y-b.y+(a.height-b.height)/2;
   el.animate([{transform:`translate(${x}px,${y}px) scale(${a.width/b.width})`},{transform:'none'}],
    {duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
  });
 }
 return <>
  <div class="tools">
   <label><Icon path="M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5"/>
    <input ref={input} type="search" aria-label={copy.search} placeholder={copy.search} onInput={search}/>
   </label>
   <button aria-label={copy.gallery} aria-pressed={!list()} onClick={()=>layout(false)}>
    <Icon path="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>
   </button>
   <button aria-label={copy.list} aria-pressed={list()} onClick={()=>layout(true)}>
    <Icon path="M4 5h1m4 0h12M4 12h1m4 0h12M4 19h1m4 0h12"/>
   </button>
  </div>
  <Show when={empty()}>
   <div role="status">{copy.empty} <button onClick={()=>{input.value='';search();input.focus();}}>{copy.clear}</button></div>
  </Show>
 </>;
}

function Viewer({copy,links,stories}){
 const [current,setCurrent]=createSignal(null);
 const [items,setItems]=createSignal(links);
 const loads=Object.create(null);
 let dialog,heading,opener;
 async function show(link){
  const entering=!dialog.open;
  setCurrent(link);
  if(!link){
   if(!dialog.open)return;
   dialog.close();
   opener?.focus({preventScroll:true});
   opener=null;
   return;
  }
  const article=document.getElementById(link.hash.slice(1));
  const visible=link.hidden?links:links.filter(item=>!item.hidden);
  setItems(visible);
  const previousFocus=document.activeElement;
  const movingFocus=stories.contains(previousFocus);
  for(const story of stories.children)story.hidden=story!==article;
  heading.replaceChildren(link.querySelector('.plate').cloneNode(true),
   `${String(visible.indexOf(link)+1).padStart(2,'0')} / ${visible.length}　${link.querySelector('strong').textContent}`);
  if(entering)dialog.showModal();
  if(movingFocus)heading.focus({preventScroll:true});
  dialog.scrollTop=0;
  if(motion()){
   const source=link.getBoundingClientRect(),box=dialog.getBoundingClientRect();
   dialog.style.transformOrigin=entering?`${source.x+source.width/2-box.x}px ${source.y+source.height/2-box.y}px`:'center';
   dialog.animate([{opacity:.25,transform:entering?'scale(.8)':'translateY(12px)'},{opacity:1,transform:'none'}],
    {duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
  }
  const root=article.querySelector('[data-demo]');
  if(root && !root.hasChildNodes() && Object.hasOwn(demos,article.id)){
   // Share pending imports. Retrying after a CSS failure can mount an unstyled demo.
   loads[article.id]??=demos[article.id]().then(module=>module.default,()=>null);
   const Demo=await loads[article.id];
   if(!Demo)root.remove();
   if(current()!==link || root.hasChildNodes())return;
   if(Demo){
    const demo=JSON.parse(root.dataset.copy);
    render(()=><>
     <strong>{demo.label}</strong>
     <Demo copy={demo} active={current()===link}/>
    </>,root);
   }
  }
  // WebKit can clear focus as it lays out the new story after a stylesheet failure.
  if(movingFocus)requestAnimationFrame(()=>{
   if(current()!==link || !dialog.open)return;
   const focused=document.activeElement;
   if(focused===previousFocus || focused===dialog || !dialog.contains(focused)){
    heading.focus({preventScroll:true});
   }
  });
 }
 function sync(){
  let hash;
  try{hash=decodeURIComponent(location.hash);}
  catch{hash='';}
  show(links.find(link=>link.hash===hash));
 }
 function close(){
  if(history.state?.project)history.back();
  else{
   history.replaceState(null,'',location.pathname+location.search);
   show(null);
  }
 }
 function step(delta){
  const visible=items();
  if(visible.length<2)return;
  const next=visible[(visible.indexOf(current())+delta+visible.length)%visible.length];
  history.replaceState(history.state,'',next.hash);
  show(next);
 }
 function tilt(event){
  if(event.pointerType!=='mouse' || !motion())return;
  const link=event.currentTarget;
  const box=link.getBoundingClientRect();
  link.style.setProperty('--angle',((event.clientX-box.x)/box.width-.5)*16+'deg');
 }
 function open(event){
  if(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
  event.preventDefault();
  opener=event.currentTarget;
  history.pushState({project:true},'',opener.hash);
  show(opener);
 }
 onMount(()=>{
  for(const link of links){
   link.setAttribute('aria-haspopup','dialog');
   link.addEventListener('click',open);
   link.addEventListener('pointermove',tilt);
  }
  window.addEventListener('hashchange',sync);
  sync();
 });
 onCleanup(()=>{
  window.removeEventListener('hashchange',sync);
  for(const link of links){
   link.removeEventListener('click',open);
   link.removeEventListener('pointermove',tilt);
  }
 });
 return <dialog ref={dialog} aria-label={current()?.querySelector('strong').textContent} onCancel={e=>{e.preventDefault();close();}}
  onClick={e=>{if(e.target===dialog)close();}}
  onKeyDown={e=>{
   if(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
   if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();
    step(e.key==='ArrowRight'?1:-1);
   }
  }}>
  <section>
   <div class="controls">
    <button onClick={close}><Icon path="M5 5l14 14m0-14L5 19"/>{copy.close}</button>
    <Show when={items().length>1}>
     <button aria-label={copy.previous} onClick={()=>step(-1)}><Icon path="M19 12H5m7-7-7 7 7 7"/></button>
     <button aria-label={copy.next} onClick={()=>step(1)}><Icon path="M5 12h14m-7-7 7 7-7 7"/></button>
    </Show>
   </div>
   <header ref={heading} tabindex="-1" aria-live="polite"></header>
   {stories}
  </section>
 </dialog>;
}

export function setupProjects(picker){
 const links=[...picker.querySelectorAll('a')];
 const tools=document.querySelector('[data-tools]');
 const copy=JSON.parse(tools.dataset.tools);
 const stories=document.querySelector('.project-stories');
 render(()=><Tools copy={copy} links={links} picker={picker}/>,tools);
 // Reuse the static, linkable stories so they also work without JavaScript.
 render(()=><Viewer copy={copy} links={links} stories={stories}/>,picker.parentElement);
}
