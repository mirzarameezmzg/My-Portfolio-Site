export const contact='https://wa.me/923470000040';
export function makeDraft({service,details,timeline,budget}){
  return ['Hello Mirza, I would like to discuss a project.','Service: '+service.trim(),'Project brief: '+details.trim(),
    ...(timeline.trim()?['Preferred timeline: '+timeline.trim()]:[]),...(budget.trim()?['Budget range: '+budget.trim()]:[])].join('\n');
}
export function setupWhatsApp(dialog){
  const form=dialog.querySelector('#guide-wa-form');
  const review=dialog.querySelector('#guide-wa-review');
  const summary=dialog.querySelector('#guide-wa-summary');
  const confirm=dialog.querySelector('#guide-wa-confirm');
  const link=dialog.querySelector('#guide-wa-open');
  function reset(){
    review.hidden=true;summary.textContent='';confirm.checked=false;
    link.hidden=true;link.removeAttribute('href');
  }
  form.addEventListener('input',()=>{form.elements.details.setCustomValidity('');reset()});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    form.elements.details.setCustomValidity(form.elements.details.value.trim().length>=10?'':'Enter at least 10 characters.');
    if(!form.reportValidity())return;
    summary.textContent=makeDraft(Object.fromEntries(new FormData(form)));
    review.hidden=false;confirm.focus();
  });
  confirm.addEventListener('change',()=>{
    link.hidden=!(confirm.checked&&!review.hidden&&summary.textContent);
    if(link.hidden)link.removeAttribute('href');
    else link.href=contact+'?text='+encodeURIComponent(summary.textContent);
  });
  dialog.addEventListener('close',()=>{
    form.reset();form.elements.details.setCustomValidity('');reset();
    dialog.querySelector('#guide-wa').open=false;
  });
}
