const pages=[...document.querySelectorAll('.page')],menu=document.querySelector('#menu'),nav=document.querySelector('#nav');
function route(){let id=location.hash.slice(1);if(!pages.some(p=>p.id===id))id='accueil';pages.forEach(p=>p.hidden=p.id!==id);document.querySelectorAll('[data-nav]').forEach(a=>{let active=a.dataset.nav===id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});nav.classList.remove('open');menu.setAttribute('aria-expanded','false');window.scrollTo(0,0);document.title=(document.querySelector('[data-nav="'+id+'"]')?.textContent||'Mentions légales')+' — Severograd | Univers de fiction'}
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));let activeTransition=null;let routeVersion=0;
function navigate(){
 const version=++routeVersion;
 if(activeTransition){activeTransition.skipTransition();activeTransition=null}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduced&&typeof document.startViewTransition==='function'){
  document.documentElement.classList.add('sev-switching');
  const transition=document.startViewTransition(()=>{if(version===routeVersion){route();document.dispatchEvent(new Event('sev:route'))}});
  activeTransition=transition;
  transition.finished.catch(()=>{}).finally(()=>{if(version===routeVersion){activeTransition=null;document.documentElement.classList.remove('sev-switching')}});
 }else{
  document.documentElement.classList.remove('sev-switching');
  route();
  const page=document.querySelector('.page:not([hidden])');
  if(page&&!reduced){page.classList.remove('route-enter');void page.offsetWidth;page.classList.add('route-enter')}
  document.dispatchEvent(new Event('sev:route'));
 }
}
window.addEventListener('hashchange',navigate);route();
const fmt=(n,d=2)=>n.toLocaleString('fr-FR',{maximumFractionDigits:d});
const year=document.querySelector('#year'),chart=document.querySelector('#chart');document.querySelector('#cumulated').textContent=fmt(production.reduce((s,r)=>s+r.total,0))+' TWh';
for(const r of production){let o=document.createElement('option');o.value=r.year;o.textContent=r.year;year.append(o);let b=document.createElement('button');b.style.height=Math.max(.5,r.total/70.08*100)+'%';b.title=r.year+' : '+fmt(r.total)+' TWh';b.setAttribute('aria-label',b.title);b.dataset.year=r.year;if(r.year===2023)b.classList.add('record');b.addEventListener('click',()=>{year.value=r.year;showYear()});chart.append(b)}
function showYear(){const r=production.find(r=>r.year===+year.value);if(!r)return;chart.querySelectorAll('button').forEach(b=>b.classList.toggle('selected',+b.dataset.year===r.year));document.querySelector('#yearDetail').innerHTML='<h3 style="margin-top:18px">'+r.year+' · '+fmt(r.total,3)+' TWh</h3><div class="year-units">'+r.units.map((v,i)=>'<div>R'+(i+1)+'<b>'+fmt(v,3)+' TWh</b></div>').join('')+'</div>'}year.value='2023';year.addEventListener('change',showYear);showYear();
let archiveRecords=typeof archives!=='undefined'?archives:[];
const search=document.querySelector('#search'),theme=document.querySelector('#theme'),sort=document.querySelector('#archiveSort');
const count=document.querySelector('#archiveCount'),list=document.querySelector('#archiveList'),prev=document.querySelector('#archivePrev'),next=document.querySelector('#archiveNext'),pageLabel=document.querySelector('#archivePage');
const normalize=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
let archivePage=1;const pageSize=20;
function setThemes(){
 const previous=theme.value;theme.replaceChildren(new Option('Tous les fonds',''));
 for(const t of [...new Set(archiveRecords.map(a=>a.theme))].sort((a,b)=>a.localeCompare(b,'fr'))) theme.add(new Option(t,t));
 theme.value=[...theme.options].some(o=>o.value===previous)?previous:'';
 count.textContent=archiveRecords.length;
}
function showArchives(){
 const terms=normalize(search.value.trim()).split(/\s+/).filter(Boolean);
 let rows=archiveRecords.filter(a=>(!theme.value||theme.value===a.theme)&&terms.every(q=>normalize([a.titre,a.ref,a.date,a.theme,a.type,a.service,a.texte].join(' ')).includes(q)));
 rows.sort((a,b)=>sort.value==='title'?a.titre.localeCompare(b.titre,'fr'):sort.value==='new'?b.date.localeCompare(a.date)||b.ref.localeCompare(a.ref):a.date.localeCompare(b.date)||a.ref.localeCompare(b.ref));
 const maxPage=Math.max(1,Math.ceil(rows.length/pageSize));archivePage=Math.min(Math.max(archivePage,1),maxPage);
 const start=(archivePage-1)*pageSize, end=Math.min(start+pageSize,rows.length);
 document.querySelector('#resultsCount').textContent=rows.length+' pièce(s) trouvée(s)'+(rows.length?' · '+(start+1)+'–'+end:'');
 list.replaceChildren();prev.disabled=archivePage===1;next.disabled=archivePage===maxPage;pageLabel.textContent='Page '+archivePage+' / '+maxPage;
 if(!rows.length){let empty=document.createElement('p');empty.className='archive-empty';empty.textContent='Aucun document ne correspond à cette recherche.';list.append(empty);return;}
 for(const a of rows.slice(start,end)){
   const row=document.createElement('article');row.className='archive-row';
   const meta=document.createElement('div');meta.textContent=a.date;const ref=document.createElement('small');ref.textContent=a.ref;meta.append(ref);
   const desc=document.createElement('div'),title=document.createElement('strong'),sub=document.createElement('small');title.textContent=a.titre;sub.textContent=a.theme+' · '+a.type;desc.append(title,sub);
   const link=document.createElement('a');link.textContent='Consulter le PDF ↗';link.href='documents/Archives_Severograd/'+a.fichier.split('/').map(encodeURIComponent).join('/');link.target='_blank';link.rel='noopener noreferrer';
   row.append(meta,desc,link);
   if(a.texte){const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');summary.textContent='Lire la notice';p.textContent=a.texte;details.append(summary,p);row.append(details);}
   list.append(row);
 }
}
function filterArchives(){archivePage=1;showArchives();}
function scrollCatalog(){document.querySelector('#archiveCatalog').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
search.addEventListener('input',filterArchives);theme.addEventListener('change',filterArchives);sort.addEventListener('change',filterArchives);
document.querySelector('#archiveReset').addEventListener('click',()=>{search.value='';theme.value='';sort.value='old';filterArchives();});
prev.addEventListener('click',()=>{archivePage--;showArchives();scrollCatalog();});next.addEventListener('click',()=>{archivePage++;showArchives();scrollCatalog();});
document.querySelectorAll('[data-archive-theme]').forEach(button=>button.addEventListener('click',()=>{theme.value=button.dataset.archiveTheme;search.value='';filterArchives();scrollCatalog();}));
setThemes();showArchives();
(async()=>{try{const r=await fetch('documents/Archives_Severograd/Registre_archives.json');if(r.ok){const full=await r.json();if(Array.isArray(full)&&full.length){archiveRecords=full;setThemes();showArchives();}}}catch{}})();
function fallback(img){if(img.dataset.fallback)return;img.dataset.fallback='1';const box=document.createElement('div');box.className='missing-photo';box.textContent=img.alt+' — illustration non disponible';if(img.parentElement.tagName==='A'){img.parentElement.removeAttribute('href')}img.replaceWith(box)}
document.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>fallback(img));if(img.complete&&!img.naturalWidth)fallback(img)});
const heroTest=new Image();heroTest.onerror=()=>{document.querySelector('.hero-credit').textContent='Vue générale · Illustration non disponible'};heroTest.src='assets/hero.webp';

// V1.4 — animation à l'apparition, contenu toujours visible sans JS.
(()=>{
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const seen=new WeakSet();
 const countSeen=new WeakSet();
 const format=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
 function count(el){
  if(countSeen.has(el)||reduced.matches)return;
  countSeen.add(el);
  const original=el.textContent;
  const target=Number(original.replace(/\s/g,''));
  if(!Number.isFinite(target)||target<100)return;
  const start=performance.now();
  function frame(now){
   if(reduced.matches||!el.isConnected){el.textContent=original;return}
   const t=Math.min((now-start)/1400,1);
   el.textContent=t===1?original:format.format(Math.round(target*(t*t*(3-2*t))));
   if(t<1)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
 }
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   observer.unobserve(el);
   if(reduced.matches||seen.has(el))continue;
   seen.add(el);
   if(!document.documentElement.classList.contains('sev-switching'))el.classList.add('reveal-now');
   el.addEventListener('animationend',()=>el.classList.remove('reveal-now'),{once:true});
   if(el.classList.contains('stats'))el.querySelectorAll('strong').forEach(count);
   if(el.classList.contains('chartbox')){
    const chart=el.querySelector('.chart');
    if(chart){chart.querySelectorAll('button').forEach((b,i)=>b.style.setProperty('--sev-delay',Math.min(i*15,450)+'ms'));chart.classList.add('chart-enter');}
   }
  }
 },{threshold:0.08}):null;
 function observePage(){
  if(!observer)return;
  observer.disconnect();
  if(reduced.matches)return;
  const page=document.querySelector('.page:not([hidden])');
  if(!page)return;
  page.querySelectorAll('.stats,.sectionhead,.story,.unit,.metrics article,.timeline article,.feature,.split,.chartbox').forEach((el,i)=>{
   if(seen.has(el))return;
   el.style.setProperty('--sev-delay',Math.min(i%3*110,220)+'ms');
   observer.observe(el);
  });
 }
 document.addEventListener('sev:route',observePage);
 observePage();
 const detail=document.querySelector('#yearDetail');
 if(detail&&'MutationObserver' in window){
  new MutationObserver(()=>{
   if(reduced.matches)return;
   detail.classList.remove('detail-enter');
   void detail.offsetWidth;
   detail.classList.add('detail-enter');
  }).observe(detail,{childList:true});
 }
})();
