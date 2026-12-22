// Replay the storefront's rendered states without a cart, cookies or tracking.
export function setupTea(root){
 const profile=root.querySelector('.tea-profile');
 if(profile){
  const buttons=[...profile.querySelectorAll('button')];
  const rule=profile.querySelector('input');
  const status=profile.querySelector('.profile-order');
  const grid=root.querySelector('.illustrated-ranking');
  const [box,caddy]=grid.children;
  let selected=0;
  function rank(){
   const boost=selected===1 && rule.checked;
   profile.querySelector('strong').textContent=buttons[selected].dataset.segment;
   status.textContent=boost?status.dataset.active:status.dataset.inactive;
   const first=boost?caddy:box;
   if(grid.firstElementChild!==first)reorder(grid,()=>grid.prepend(first));
  }
  buttons.forEach((button,index)=>button.onclick=()=>{
   selected=index;
   buttons.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)));
   rank();
  });
  rule.onchange=rank;
  profile.hidden=false;
  rank();
  return;
 }

 const options=root.querySelector('.store-head .store-options');
 if(options){
  const buttons=[...options.querySelectorAll('button')];
  const views=root.querySelectorAll('.store-view');
  function select(index){
   buttons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
    views[i].hidden=i!==index;
   });
  }
  buttons.forEach((button,i)=>button.onclick=()=>select(i));
  root.querySelector('[data-clear]')?.addEventListener('click',event=>{
   event.preventDefault();
   select(0);
   buttons[0].focus();
  });
  options.hidden=false;
  return;
 }

 const flight=root.querySelector('.tasting-flight');
 const cups=[...flight.querySelectorAll('.cups a')];
 const editor=root.querySelector('.flight-editor');
 const menu=flight.querySelector('.cups');
 function updateEditor(){
  if(!editor)return;
  const first=menu.firstElementChild;
  editor.querySelector('strong').textContent=first.textContent;
  editor.querySelector('[data-promote]').disabled=first.getAttribute('aria-pressed')==='true';
  editor.querySelector('[data-reset]').disabled=cups.every((cup,i)=>menu.children[i]===cup);
 }
 if(editor){
  menu.after(editor);
  editor.hidden=false;
  editor.querySelector('[data-promote]').onclick=()=>{
   const selected=menu.querySelector('[aria-pressed=true]');
   reorder(menu,()=>menu.prepend(selected));
   updateEditor();
   selected.focus({preventScroll:true});
  };
  editor.querySelector('[data-reset]').onclick=()=>{
   reorder(menu,()=>menu.append(...cups));
   cups[0].click();
   updateEditor();
   cups[0].focus({preventScroll:true});
  };
  updateEditor();
 }
 const photos=flight.querySelectorAll('.flight-photo');
 const picks=flight.querySelectorAll('.pick');
 // Same circular reveal as Blendid's Client/flight.tsx.
 cups.forEach((cup,index)=>{
  cup.onkeydown=event=>{
   if(event.key===' '){event.preventDefault();cup.click();}
  };
  cup.onclick=event=>{
   event.preventDefault();
   const previous=flight.dataset.taste;
   if(previous===cup.className)return;
   flight.dataset.taste=cup.className;
   cups.forEach((item,i)=>{
    item.setAttribute('aria-pressed',String(i===index));
    picks[i].hidden=i!==index;
    photos[i].getAnimations().forEach(animation=>animation.cancel());
    photos[i].style.zIndex=i===index?'2':item.className===previous?'1':'0';
   });
   updateEditor();
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    photos[index].animate([
     {clipPath:'circle(0% at 49% 46%)',transform:'scale(1.09)'},
     {clipPath:'circle(80% at 49% 46%)',transform:'scale(1)'}
    ],{duration:650,easing:'cubic-bezier(.16,1,.3,1)'});
    picks[index].animate([{transform:'translateY(12px)',opacity:.2},{}],{duration:330,easing:'ease-out'});
   }
  };
 });
}

function reorder(list,move){
 const positions=[...list.children].map(item=>[item,item.getBoundingClientRect()]);
 move();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 for(const [item,from] of positions){
  const to=item.getBoundingClientRect();
  item.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px)`},{transform:'none'}],
   {duration:380,easing:'cubic-bezier(.16,1,.3,1)'});
 }
}
