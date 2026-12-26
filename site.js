/* Header, lights, sharing, filters and sign-up. The room lives in room.js. */
{
const root=document.documentElement,sw=document.querySelectorAll('.lights'),save=v=>{try{localStorage.setItem('ff-lights',v)}catch(e){}};
const paint=()=>sw.forEach(b=>b.setAttribute('aria-pressed',root.classList.contains('lit')));
sw.forEach(b=>b.addEventListener('click',()=>{root.classList.toggle('lit');save(root.classList.contains('lit')?'on':'off');paint()}));paint();
const dlg=document.querySelector('dialog');document.querySelectorAll('[data-menu]').forEach(b=>b.addEventListener('click',()=>dlg.open?dlg.close():dlg.showModal()));
document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{const url=b.dataset.share,was=b.textContent;try{if(navigator.share){await navigator.share({url,title:document.title});return}}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);b.textContent='Link copied'}catch(e){b.textContent='Copy failed'}setTimeout(()=>b.textContent=was,1800)}));
/* reviews page: filter by genre, sort by newest or score */
const g=document.querySelector('[data-grid]');if(g){const all=[...g.children],chips=[...document.querySelectorAll('.chips button')];let genre='',top=false;const run=()=>{all.forEach(a=>a.hidden=!!genre&&a.dataset.genre!==genre);[...all].sort((a,b)=>top?b.dataset.score-a.dataset.score||b.dataset.date.localeCompare(a.dataset.date):b.dataset.date.localeCompare(a.dataset.date)).forEach(a=>g.append(a))};
 chips.forEach(c=>c.addEventListener('click',()=>{if('sort' in c.dataset){top=!top;c.setAttribute('aria-pressed',top)}else{genre=c.dataset.genre;chips.forEach(o=>'sort' in o.dataset||o.setAttribute('aria-pressed',o===c))}run()}))}
/* sign-up goes to Buttondown on the real address; previews only say so */
document.querySelectorAll('[data-signup]').forEach(f=>f.addEventListener('submit',e=>{const n=f.parentNode.querySelector('.note');if(location.hostname!==f.dataset.signup){e.preventDefault();n.textContent='Sign-ups start working once this is on '+f.dataset.signup+'.'}else n.textContent='Check your email to confirm.'}));
}
