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
form?.addEventListener('submit',e=>{e.preventDefault();const data=Object.fromEntries(new FormData(form));const subject='Заявка с proizv-kd.ru: '+data.topic;const body='Имя: '+data.name+'\nКонтакты: '+data.contact+'\n\nЗадача:\n'+data.message;status.textContent='Подготовлено письмо. Если почтовое приложение не открылось, отправьте данные напрямую на tolstov_1998@bk.ru.';window.location.href='mailto:tolstov_1998@bk.ru?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);});
