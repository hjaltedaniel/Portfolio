export const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;

export function showDialog(dialog,trigger){
 const entering=!dialog.open;
 if(entering)dialog.showModal();
 dialog.scrollTop=0;
 for(const animation of dialog.getAnimations())animation.cancel();
 if(motion()){
  const source=trigger.getBoundingClientRect(),box=dialog.getBoundingClientRect();
  dialog.style.transformOrigin=entering?`${source.x+source.width/2-box.x}px ${source.y+source.height/2-box.y}px`:'center';
  dialog.animate([{opacity:.25,transform:entering?'scale(.8)':'translateY(12px)'},{opacity:1,transform:'none'}],
   {duration:320,easing:'cubic-bezier(.2,.8,.2,1)'});
 }
}
