(()=>{
'use strict';
const $=(sel,node=document)=>node.querySelector(sel);
const all=(sel,node=document)=>Array.from(node.querySelectorAll(sel));
const tt=(a,b)=>document.documentElement.lang==='en'?b:a;
const storeKey='lakp.insights.';
const load=k=>{try{return JSON.parse(localStorage.getItem(storeKey+k)||'null')}catch{return null}};
const put=(k,v)=>{try{localStorage.setItem(storeKey+k,JSON.stringify(v));return true}catch{return false}};
let timer;
function note(s){$('.ed-toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('.ed-toast').textContent='',2600)}
const menu=$('#ed-nav'), burger=$('.ed-burger'), drops=all('.ed-fly');
function closeMenu(){menu.classList.remove('open');burger.setAttribute('aria-expanded','false');drops.forEach(d=>d.open=false)}
burger.onclick=()=>{const show=!menu.classList.contains('open');closeMenu();menu.classList.toggle('open',show);burger.setAttribute('aria-expanded',String(show))};
drops.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)drops.forEach(n=>{if(n!==d)n.open=false})}));
document.addEventListener('click',e=>{if(!e.target.closest('.ed-top')||e.target.closest('#ed-nav a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const back=menu.classList.contains('open')?burger:$('.ed-fly[open] summary');closeMenu();back?.focus()}});
matchMedia('(max-width:990px)').addEventListener('change',closeMenu);
all('.print-button').forEach(el=>el.onclick=()=>window.print());
all('.ed-dialog').forEach(d=>{
 $('[data-close]',d).onclick=()=>d.close();
 d.onclick=e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()};
});
const query=$('#find'),dialog=$('#search-dialog');
function find(){
 const words=query.value.trim().toLowerCase().split(/\s+/);
 let n=0;all('a',dialog).forEach(a=>{const s=[a.textContent,a.dataset.words,a.href.split('/').pop()].join(' ').toLowerCase();a.hidden=!words.every(w=>s.includes(w));n+=!a.hidden});
 $('#nothing').hidden=n>0;
}
$('[data-search]').onclick=()=>{closeMenu();query.value='';find();dialog.showModal();query.focus()};
dialog.addEventListener('click',e=>{if(e.target.closest('a'))dialog.close()});
query.oninput=find;
query.onkeydown=e=>{if(e.key==='Enter')$('a:not([hidden])',dialog)?.click()};
let saved=new Set(load('saved')||[]);
function bookmarks(){
 all('[data-save]').forEach(b=>{
  const on=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(on));
  const phrase=on?tt('บันทึกแล้ว','Saved'):tt('บันทึกไว้อ่าน','Save article');
  if($('span',b))$('span',b).textContent=phrase;
  b.title=on?tt('นำออกจากรายการ','Remove bookmark'):phrase;
  b.setAttribute('aria-label',b.title+' '+(b.closest('.ed-item')?.querySelector('h3')?.textContent||$('h1').textContent));
 })
}
const filters=all('[data-filter]');
function filter(){
 if(!filters.length)return;
 let topic=new URLSearchParams(location.search).get('topic')||'all';
 if(!filters.some(b=>b.dataset.filter===topic))topic='all';
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===topic)));
 let shown=0;
 all('article[data-slug]').forEach(c=>{
   c.hidden=topic==='saved'?!saved.has(c.dataset.slug):topic!=='all'&&!c.dataset.topics.split(' ').includes(topic);
   shown+=!c.hidden;
 });
 $('#empty-saved').hidden=shown>0;
 all('.ed-lang a').forEach(a=>a.search=topic==='all'?'':'?topic='+encodeURIComponent(topic));
}
filters.forEach(b=>b.onclick=()=>{history.pushState(null,'',location.pathname+(b.dataset.filter==='all'?'':'?topic='+b.dataset.filter));filter()});
window.addEventListener('popstate',filter);
function refresh(){saved=new Set(load('saved')||[]);bookmarks();filter()}
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',refresh);
all('[data-save]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.save;
 if(saved.has(id))saved.delete(id);else saved.add(id);
 const ok=put('saved',[...saved]);bookmarks();filter();
 note(ok?(saved.has(id)?tt('บันทึกไว้ในเบราว์เซอร์นี้แล้ว','Saved on this browser'):tt('นำออกจากรายการแล้ว','Removed from saved articles')):tt('เบราว์เซอร์นี้ไม่อนุญาตให้บันทึก','Storage is disabled'));
});
bookmarks();filter();
const brief=$('#briefing');
if(brief){
 const choices=all('input',brief);
 function update(){
   const values=choices.filter(c=>c.checked).map(c=>c.value);
   all('[data-tags]',brief).forEach(a=>a.hidden=!a.dataset.tags.split(' ').some(v=>values.includes(v)));
   $('#keep-topics').disabled=values.length===0;
   return values;
 }
 $('[data-open-brief]').onclick=()=>{const prefs=load('brief')||['0'];choices.forEach(c=>c.checked=prefs.includes(c.value));update();brief.showModal()};
 choices.forEach(c=>c.onchange=update);
 $('#keep-topics').onclick=()=>{const ok=put('brief',update());brief.close();note(ok?tt('บันทึกหัวข้อในเบราว์เซอร์นี้แล้ว','Topics saved on this browser'):tt('เบราว์เซอร์นี้ไม่อนุญาตให้บันทึก','Storage is disabled'))};
}
const feature=$('.ed-feature');
if(feature){
 const cards=all('.ed-lead'),back=all('.ed-back'),steps=all('.ed-step'),toggle=$('.ed-toggle');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let pos=0,paused=motion.matches,clock,visible=true,touch;
 function schedule(){
   clearTimeout(clock);
   if(!paused&&visible&&!document.hidden&&!$('.ed-dialog[open]')&&!menu.classList.contains('open')&&!$('.ed-fly[open]'))clock=setTimeout(()=>{if(!$('.ed-dialog[open]')&&!menu.classList.contains('open')&&!$('.ed-fly[open]'))select(pos+1)},12000);
 }
 function stop(p){
   paused=p;toggle.classList.toggle('paused',p);
   toggle.setAttribute('aria-label',p?tt('เล่นสไลด์','Play slideshow'):tt('หยุดการเปลี่ยนเรื่องอัตโนมัติ','Pause slideshow'));schedule();
 }
 function select(n,manual=false){
   pos=(n+cards.length)%cards.length;
   cards.forEach((c,i)=>{const active=pos===i;c.classList.toggle('active',active);back[i].classList.toggle('active',active);
     c.inert=!active;c.setAttribute('aria-hidden',String(!active));steps[i].setAttribute('aria-pressed',String(active))});
   $('#position').textContent=String(pos+1).padStart(2,'0');
   if(manual)stop(true);else schedule()
 }
 steps.forEach((b,i)=>b.onclick=()=>select(i,true));
 all('[data-move]').forEach(b=>b.onclick=()=>select(pos+Number(b.dataset.move),true));
 toggle.onclick=()=>stop(!paused);
 feature.addEventListener('focusin',e=>{if(e.target.matches('a'))stop(true)});
 feature.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(pos+(e.key==='ArrowLeft'?-1:1),true);if(e.target.matches('a'))$('.ed-lead.active a').focus()}});
 feature.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
 feature.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(dx)>55&&Math.abs(dx)>1.8*Math.abs(dy))select(pos+(dx>0?-1:1),true);touch=null},{passive:true});
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(feature);
 drops.forEach(d=>d.addEventListener('toggle',schedule));
 all('dialog').forEach(d=>{d.addEventListener('close',schedule);d.addEventListener('toggle',schedule)});
 burger.addEventListener('click',schedule);
 document.addEventListener('click',e=>{if(!menu.contains(e.target)&&!paused)schedule()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')schedule()});
 motion.addEventListener('change',()=>stop(motion.matches));
 stop(paused);
}
})();
