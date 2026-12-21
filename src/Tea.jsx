// Replay the storefront's rendered states without a cart, cookies or tracking.
export function setupTea(root){
 const options=root.querySelector('.store-options');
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
