(()=>{
const original=document.querySelector('section.content').outerHTML;
function theme(t){document.getElementById('setstyle').href=t==='white'?'stylesroot_white.css':'stylesroot.css';localStorage.setItem('schedule-theme',t);document.querySelectorAll('[data-theme]').forEach(a=>a.classList.toggle('active',a.dataset.theme===t));}
theme(localStorage.getItem('schedule-theme')||'dark');
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(!a)return;
 if(a.dataset.theme){e.preventDefault();theme(a.dataset.theme);return;}
 if(a.closest('.ptitle')){e.preventDefault();history.pushState({},'','index.html');showHome();return;}
 if(a.matches('.uselect > a')){e.preventDefault();const p=a.parentElement;p.classList.toggle('active');p.querySelector('.hidden').style.display=p.classList.contains('active')?'block':'none';}
});
function showHome(){document.querySelector('section.content').outerHTML=original;document.querySelectorAll('.hidden').forEach(x=>x.style.display='none');document.querySelectorAll('input[name=date]').forEach(x=>{x.type='date';x.removeAttribute('id');x.setAttribute('aria-label','Дата расписания');});}
document.addEventListener('input',e=>{
 if(!e.target.matches('.jsearch'))return;
 const q=e.target.value.toLocaleLowerCase();const ul=e.target.closest('.hidden').querySelector('ul');let count=0;
 ul.querySelectorAll('li:not(.empty)').forEach(li=>{const match=li.textContent.toLocaleLowerCase().includes(q);li.hidden=!match;li.style.display=match?'':'none';if(match)count++;});
 ul.querySelector('.empty')?.remove();if(!count){const li=document.createElement('li');li.className='empty';li.textContent='Нет совпадений';ul.append(li);}
});
document.addEventListener('change',e=>{const i=e.target;if(!i.matches('.uselect input:not(.jsearch)'))return;const select=i.closest('.uselect');select.classList.remove('active');select.querySelector('.hidden').style.display='none';select.querySelector('a > span').textContent=i.type==='date'?i.value.split('-').reverse().join('.'):i.parentElement.querySelector('span').textContent;if(i.name==='period')i.closest('form').querySelector('input[name=date]').value='';});
function dateOf(card){const m=card.querySelector('.top1 b')?.textContent.match(/(\d{2})\.(\d{2})\.(\d{4})/);return m?`${m[3]}-${m[2]}-${m[1]}`:'';}
function render(params,push=false){
 const kind=params.has('instructor')?'instructor':'group';const id=params.get(kind)||'47190';const entry=window.SCHEDULE_DATA[kind+':'+id];
 if(!entry){showHome();return;}
 const temp=document.createElement('div');temp.innerHTML=entry.html;const section=temp.querySelector('section');
 section.querySelectorAll('a').forEach(a=>{if(a.closest('.ptitle')){a.removeAttribute('onclick');a.href='index.html';}});
 const period=params.get('period')||'2';let start=params.get('date')||'2026-12-21';
 if(/^\d{2}\.\d{2}\.\d{4}$/.test(start))start=start.split('.').reverse().join('-');
 const begin=new Date(start+'T12:00:00');const end=new Date(begin);end.setDate(end.getDate()+(period==='3'?30:period==='2'?6:0));const finish=end.toISOString().slice(0,10);
 const cards=[...section.querySelectorAll('.resItem')];cards.forEach(c=>{const d=dateOf(c);if(d<start||d>finish)c.remove();});
 if(!section.querySelector('.resItem')){const p=document.createElement('p');p.textContent='На выбранный период расписание отсутствует.';section.append(p);}
 document.querySelector('section.content').replaceWith(section);
 if(push)history.pushState({},'','?'+params.toString());window.scrollTo(0,0);
}
document.addEventListener('submit',e=>{if(!e.target.matches('form.get'))return;e.preventDefault();const form=e.target;const fd=new FormData(form);if(!fd.get('group')&&!fd.get('instructor')){const err=form.querySelector('.error');err.style.display='block';err.textContent='Выберите '+(form.querySelector('[name=group]')?'группу':'преподавателя');return;}const params=new URLSearchParams();for(const [k,v]of fd)if(v)params.set(k,v);if(!params.has('period'))params.set('period','2');render(params,true);});
window.addEventListener('popstate',()=>{const p=new URLSearchParams(location.search);if(p.has('group')||p.has('instructor'))render(p);else showHome();});
const params=new URLSearchParams(location.search);if(params.has('group')||params.has('instructor'))render(params);else render(new URLSearchParams('group=47190&period=1&date=2026-12-21'));
})();
