'use strict';
const menu=document.querySelector('.menu-toggle'), nav=document.getElementById('nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});
nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');}));
const request=document.getElementById('requestModal'), imageModal=document.getElementById('imageModal'), form=document.getElementById('requestForm'), status=document.getElementById('formStatus');
document.querySelectorAll('[data-request]').forEach(btn=>btn.addEventListener('click',()=>{document.getElementById('topic').value=btn.dataset.request;document.getElementById('modalTitle').textContent=btn.dataset.request;status.textContent='';request.showModal();}));
document.querySelectorAll('[data-close]').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
for(const dialog of [request,imageModal])dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
document.querySelectorAll('img.zoom').forEach(img=>{const show=()=>{const target=imageModal.querySelector('img');target.src=img.currentSrc||img.src;target.alt=img.alt;imageModal.showModal();};img.addEventListener('click',show);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}});});
function expandAnchor(){if(!location.hash)return;const id=location.hash.slice(1);const target=document.getElementById(id);if(!target)return;if(target.tagName==='DETAILS')target.open=true;const parent=target.parentElement?.closest('details');if(parent)parent.open=true;}
expandAnchor();window.addEventListener('hashchange',expandAnchor);
// Web3Forms public form alias, deliberately browser-visible per official service documentation:
// https://docs.web3forms.com/getting-started/faq . It is the existing public alias from the prior website.
if(form){
const submit=form.querySelector('button[type="submit"]');submit.disabled=false;
let busy=false;
form.addEventListener('submit',async e=>{
 e.preventDefault();if(busy||!form.reportValidity()||!form.elements.consent.checked||form.elements.botcheck.checked)return;
 const data=Object.fromEntries(new FormData(form));
 busy=true;submit.disabled=true;submit.textContent='Отправка…';status.textContent='Отправляем заявку…';
 const payload={access_key:'d329c283-33a6-4d23-875a-447b474f77fa',subject:'Новая заявка с сайта proizv-kd.ru: '+data.topic,from_name:'Сайт proizv-kd.ru',name:data.name.trim(),contact:data.contact.trim(),topic:data.topic,message:data.message.trim(),consent:'Дано',consent_version:'2026-12-28',consent_timestamp:new Date().toISOString(),consent_url:'https://proizv-kd.ru/consent.html',botcheck:false};
 try{
  const response=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(payload)});
  const result=await response.json();if(!response.ok||!result.success)throw new Error('delivery');
  const topic=data.topic;form.reset();document.getElementById('topic').value=topic;
  status.textContent='Спасибо! Заявка принята. Свяжусь с вами по указанным контактам.';
 }catch{status.textContent='Не удалось подтвердить отправку. Попробуйте ещё раз или напишите напрямую: kirilltolstov46@gmail.com.';}
 finally{busy=false;submit.disabled=false;submit.textContent='Отправить заявку';}
});
}
