import { setupArtwork, setupSplash } from './effects.js';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label)=>/^https?:\/\//i.test(url||'')?`<a class="card-link" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:'';
const tags=a=>a?.length?`<div class="tags">${a.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:'';
const list=a=>a?.length?`<ul>${a.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'';
const section=(id,n,title,body)=>`<section id="${id}" class="port-section"><div class="section-heading"><span class="section-num">${n}</span><h2>${title}</h2></div>${body}</section>`;
let data,index=0;
const screenshot=p=>/^assets\/[a-zA-Z0-9_./-]+$/.test(p.cover?.image||'')&&!p.cover.image.includes('..')?`<img class="project-shot" src="${esc(p.cover.image)}" alt="${esc(p.title)} project screenshot">`:'';
const projectCard=(p,i)=>`<article class="card"><div class="card-head"><button class="project-title" data-project="${i}">${esc(p.title)} ↗</button><span class="meta">${esc(p.status)}</span></div><p>${esc(p.description)}</p>${tags(p.techStack)}</article>`;
function render(){
 const p=data.profile;
 $('#name').textContent=p.name;$('#name').dataset.text=p.name;
 document.title=p.name+' — Portfolio';
 $('#headline').textContent=p.headline;
 updateArtwork();
 $('#email').href='mailto:'+p.email;
 $('#linkedin').href=p.links.linkedin;
 $('#github').href = p.links.github;
 const exp=data.experience.map(x=>`<article class="card"><div class="card-head"><h3>${esc(x.role)} · ${esc(x.organisation)}</h3><span class="meta">${esc(x.startDate)} — ${esc(x.endDate)}</span></div><div class="meta">${esc(x.location)}</div>${list(x.description)}</article>`).join('');
 const profiles='<div class="profile-grid">'+data.codingProfiles.map(x=>`<article class="card"><h3>${esc(x.platform)}</h3><div class="meta">@${esc(x.username)}</div>${(x.stats||[]).map(s=>`<p>${esc(s.value)} · ${esc(s.label)}</p>`).join('')}${link(x.url,'View profile')}</article>`).join('')+'</div>';
 const skills=data.technicalSkills.map(g=>`<div class="skill-row"><h3>${esc(g.category)}</h3>${tags(g.items.map(t=>t.name+(t.level?' · '+t.level:'')))}</div>`).join('');
 const education=data.education.map(x=>`<article class="card"><div class="card-head"><h3>${esc(x.institution)}</h3><span class="meta">${x.startYear?esc(x.startYear)+' — '+esc(x.endYear):''}</span></div><p>${esc(x.degree)} · ${esc(x.field)} ${x.cgpa?' · CGPA '+esc(x.cgpa):''}</p><div class="meta">${esc(x.location)}</div>${(x.scores||[]).map(s=>`<p>${esc(s.label)} · ${esc(s.value)} · ${esc(s.note)}</p>`).join('')}</article>`).join('');
 const certificates=data.certifications.map(x=>`<article class="card"><h3>${esc(x.name)}</h3><div class="meta">${esc(x.issuer)} · ${esc(x.type)}</div>${link(x.credentialUrl,'Credential')}</article>`).join('');
 const extra=data.extracurriculars.map(x=>`<article class="card"><h3>${esc(x.organisation)}</h3><div class="meta">${esc(x.role)}</div>${x.description?`<p>${esc(x.description)}</p>`:''}</article>`).join('');
 $('#sections').innerHTML=[
 section('about','01','About',`<p class="about-text">${esc(p.intro)}</p>`),
 section('experience','02','Experience',exp),
 section('projects','03','Projects',data.projects.map(projectCard).join('')),
 section('profiles','04','Coding profiles',profiles),
 section('skills','05','Technical skills',skills),
 section('education','06','Education',education),
 section('certificates','07','Certificates',certificates),
 section('extracurriculars','08','Extracurriculars',extra),
 section('contact', '09', 'Contact', `
  <a class="card-link" href="mailto:${esc(p.email)}">
    ${esc(p.email)} ↗
  </a> ${link(p.links.linkedin,'LinkedIn')}`)
 ].join('');
 document.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{index=Number(b.dataset.project);showProject();$('#detail').showModal()});
 $('#copyright').textContent='© '+new Date().getFullYear()+' '+p.name;
 enableSectionMotion();
}
function showProject(){
 const p=data.projects[index];
 $('#detail-content').innerHTML=`<div class="detail-head"><span class="meta">PROJECT · ${index+1} / ${data.projects.length}</span><button id="detail-close" aria-label="Close project">×</button></div><h2>${esc(p.title)}</h2>${screenshot(p)}<p>${esc(p.description)}</p>${tags(p.techStack)}${list(p.details)}<div>${link(p.github,'Source code')} · ${link(p.demo,'Live demo')}</div><div class="detail-nav"><button id="prev">← Previous</button><button id="next">Next →</button></div>`;
 $('#detail-close').onclick=()=>$('#detail').close();
 $('#prev').onclick=()=>{index=(index+data.projects.length-1)%data.projects.length;showProject()};
 $('#next').onclick=()=>{index=(index+1)%data.projects.length;showProject()};
}
const print=(t,kind='')=>{const e=document.createElement('div');e.className=kind;e.textContent=t;$('#term-output').append(e);$('.term-body').scrollTop=99999};
function consoleOpen(){
 $('#term-output').textContent='';
 print("Portfolio terminal — type 'help' to see available commands.",'term-welcome');
 $('#terminal').showModal();$('#command').focus();
}
$('#command-open').onclick=consoleOpen;
$('#term-close').onclick=()=>$('#terminal').close();
$('#term-form').onsubmit=e=>{
 e.preventDefault();
 const cmd=$('#command').value.trim().toLowerCase();$('#command').value='';
 print('➜ '+cmd,'term-command');
 const ids=['about','experience','projects','profiles','skills','education','certificates','extracurriculars','contact'];
 if(cmd==='help')print('Available commands\n'+[...ids,'clear','exit'].map(x=>'  '+x.padEnd(18)+' '+({about:'short bio',experience:'view experience',projects:'browse projects',profiles:'coding profiles',skills:'technical skills',education:'education',certificates:'certificates',extracurriculars:'activities',contact:'contact details',clear:'clear terminal',exit:'close terminal'}[x]||'')).join('\n'),'term-help');
 else if(cmd==='clear')$('#term-output').textContent='';
 else if(cmd==='exit')$('#terminal').close();
 else if(ids.includes(cmd)){$('#terminal').close();location.hash=cmd}
 else if(cmd)print('Unknown command. Type help.');
};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key.toLowerCase()==='q'){e.preventDefault();if($('#detail').open)$('#detail').close();if($('#terminal').open)$('#terminal').close();else consoleOpen()}
 if($('#detail').open&&e.key==='ArrowRight')$('#next')?.click();
 if($('#detail').open&&e.key==='ArrowLeft')$('#prev')?.click();
});
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
function updateArtwork(){if(data)art.setSource(document.documentElement.dataset.theme==='dark'?(data.profile.portraitDark||data.profile.portrait):data.profile.portrait)}
const art=setupArtwork();
setupSplash();
function theme(t){document.documentElement.dataset.theme=t;document.querySelector('meta[name=theme-color]').content=t==='dark'?'#111612':'#f6f5ef';updateArtwork();$('#theme').textContent=t==='dark'?'☼':'☾';try{localStorage.setItem('portfolio-theme',t)}catch{}}
try{theme(localStorage.getItem('portfolio-theme')==='light'?'light':'dark')}catch{theme('dark')}
$('#theme').onclick=()=>theme(document.documentElement.dataset.theme==='dark'?'light':'dark');
fetch('./data.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>{data=d;render()}).catch(()=>{$('#error').hidden=false;$('#error').textContent='Could not load data.json. Start the site with node server.mjs.'});

/* Pointer-led colour reveal on the heading */
const nameHeading=$('#name');
const hoverDevice=window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
nameHeading.addEventListener('pointermove',e=>{
 if(!hoverDevice.matches||reducedMotion.matches)return;
 const r=nameHeading.getBoundingClientRect();
 nameHeading.style.setProperty('--mx',(e.clientX-r.left)+'px');
 nameHeading.style.setProperty('--my',(e.clientY-r.top)+'px');
});
nameHeading.addEventListener('pointerleave',()=>{
 nameHeading.style.removeProperty('--mx');
 nameHeading.style.removeProperty('--my');
});

/* Accessible mobile menu */
const menuButton=$('#menu-toggle');
const mainNav=$('#main-nav');
function setMenu(open){
 mainNav.classList.toggle('is-open',open);
 menuButton.setAttribute('aria-expanded',String(open));
 menuButton.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
}
menuButton.addEventListener('click',()=>setMenu(menuButton.getAttribute('aria-expanded')!=='true'));
mainNav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
$('#mobile-console').addEventListener('click',()=>{setMenu(false);consoleOpen()});
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.site-header'))setMenu(false);
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){
  setMenu(false);menuButton.focus();
 }
});
window.matchMedia('(max-width: 650px)').addEventListener('change',()=>setMenu(false));

/* Gentle, one-time section entrances */
function enableSectionMotion(){
 if(reducedMotion.matches||!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting){
    entry.target.classList.remove('section-waiting');
    observer.unobserve(entry.target);
   }
  }
 },{threshold:0,rootMargin:'0px 0px -16px 0px'});
 document.querySelectorAll('.port-section').forEach(section=>{
  if(section.getBoundingClientRect().top>window.innerHeight){
   section.classList.add('section-waiting');
   observer.observe(section);
  }
 });
}
