(()=>{
 document.querySelectorAll('.material-dialog').forEach(dialog=>{
  let previousOverflow='',opener=null;
  document.querySelectorAll('.resource-dialog-trigger').forEach(trigger=>{
   if(trigger.getAttribute('aria-controls')!==dialog.id)return;
   trigger.addEventListener('click',()=>{
    opener=trigger;previousOverflow=document.body.style.overflow;
    dialog.showModal();dialog.scrollTop=0;document.body.style.overflow='hidden';
   });
  });
  dialog.querySelector('.textbook-dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;if(opener)opener.focus();});
 });
})();
