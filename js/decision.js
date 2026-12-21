(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const en = document.documentElement.lang === 'en';
  const t = (th, english) => en ? english : th;
  const {cases, areas, codes, status} = JSON.parse($('#x-data').textContent);
  const image = $('#x-figure'), initial = image.getAttribute('src');
  const state = {index:0,dept:0,filter:'all'};
  const date = n => n + t(' ม.ค.', ' Jan');
  const group = $('.x-filter');
  const entry = (k, val) => {
    const p = document.createElement('div');
    const key = document.createElement('b');
    key.textContent = k;
    const copy = document.createElement('p');
    copy.textContent = val;
    p.append(key,copy);
    return p;
  };
  const flag = (el,s) => {
    el.className = 'x-flag is-' + s;
    el.textContent = status[s];
  };
  function links(update) {
    const here = new URL(location.href);
    if (update && here.protocol !== 'file:') {
      here.searchParams.set('case',codes[state.index]);
      here.searchParams.set('view',['law','accounts','hr'][state.dept]);
      history.replaceState(null, '', here);
    }
    all('.ed-lang a').forEach(a=>{
      const dest = new URL(a.href);
      dest.searchParams.set('case',codes[state.index]);
      dest.searchParams.set('view',['law','accounts','hr'][state.dept]);
      dest.hash = ['#report','#compare','#risk-map','#services','#insights'].includes(location.hash)?location.hash:'';
      a.href = dest.href;
    });
  }
  function focusArea(i,update=true) {
    state.dept = i;
    const record = cases[state.index].areas[i];
    all('[data-dept]').forEach((el,j) => el.setAttribute('aria-pressed',String(i===j)));
    all('.x-connector g').forEach((el,j) => el.classList.toggle('on',i===j));
    $('#x-area').textContent = areas[i];
    flag($('#x-status'),record.status);
    for (const field of ['topic','fact','source','action']) $('#x-'+field).textContent=record[field];
    links(update);
  }
  function filter(key) {
    state.filter = key;
    all('.x-filter button').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.state===key)));
    const rows = all('.x-list details');
    rows.forEach(el=>el.hidden = key!=='all' && key!==el.dataset.state);
    const n=rows.filter(el=>!el.hidden).length;
    $('#x-total').textContent = t(n+' จาก '+rows.length+' เรื่อง',n+' of '+rows.length+' items');
  }
  for (const [key,label] of Object.entries({all:t('ทั้งหมด','All'),...status})) {
    const button=document.createElement('button');
    button.type='button';
    button.textContent=label;
    button.dataset.state=key;
    button.addEventListener('click',()=>filter(key));
    group.appendChild(button);
  }
  function report(c) {
    $('#x-scenario').value=String(state.index);
    $('#x-decision').textContent=c.decision;
    const dateBlock = $('#x-date');
    dateBlock.replaceChildren();
    const title=document.createElement('b'),month=document.createElement('span');
    title.textContent=c.title;
    month.textContent=t('มกราคม 2570','January 2027');
    dateBlock.append(title,month);
    const list=$('.x-list');
    list.replaceChildren();
    c.areas.forEach((a,ix) => {
      const d=document.createElement('details');
      d.dataset.state=a.status;
      const sum=document.createElement('summary');
      sum.setAttribute('aria-label',[a.topic,areas[ix],a.owner,date(a.day),status[a.status]].join(' · '));
      sum.innerHTML='<span class="x-name"><b></b><small></small></span><span class="x-owner"></span><span class="x-day"></span><span class="x-flag"></span><span class="x-expand" aria-hidden="true"></span>';
      sum.querySelector('b').textContent=a.topic;
      sum.querySelector('small').textContent=areas[ix];
      sum.querySelector('.x-owner').textContent=a.owner;
      sum.querySelector('.x-day').textContent=date(a.day);
      flag(sum.querySelector('.x-flag'),a.status);
      const info=document.createElement('div');
      info.className='x-more';
      info.append(entry(t('ข้อมูลจาก','Source')+' · '+a.source,a.fact),entry(t('งานที่ต้องติดตาม','Follow-up'),a.action));
      const ref=document.createElement('a');
      ref.href='#risk-map';ref.className='x-link';
      ref.textContent=t('ดูในแผนภาพ','Show on map');
      ref.addEventListener('click',()=>focusArea(ix));
      info.appendChild(ref);
      d.append(sum,info);list.appendChild(d);
    });
    filter('all');
  }
  function choose(index, dept=-1, update=true) {
    state.index=index;
    const current=cases[index];
    all('[data-example]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    $('#x-question').textContent=current.question;
    image.src=initial.replace('branch.svg',codes[index]+'.svg');
    focusArea(dept===-1 ? current.areas.findIndex(x=>x.status==='decision') : dept,update);
    report(current);
  }
  all('[data-example]').forEach(button=>button.addEventListener('click',()=>choose(+button.dataset.example)));
  all('[data-dept]').forEach(button=>button.addEventListener('click',()=>focusArea(+button.dataset.dept)));
  $('#x-scenario').addEventListener('change',e=>choose(+e.target.value));
  const fromURL=()=>{
    const params=new URLSearchParams(location.search);
    choose(Math.max(0,codes.indexOf(params.get('case'))),['law','accounts','hr'].indexOf(params.get('view')),false);
  };
  function previousLinks(){
    const key=location.hash.slice(1);
    const area=['business-law','accounting-tax','employment-hr'].indexOf(key);
    if(area===-1&&key!=='delivery-example-question')return;
    choose(area===-1?2:0,area,false);
    $('#risk-map').scrollIntoView();
  }
  fromURL();previousLinks();
  window.addEventListener('hashchange',previousLinks);
  window.addEventListener('hashchange',()=>links(false));
  window.addEventListener('popstate',()=>{
    if(location.protocol==='file:')return;
    const p=new URLSearchParams(location.search);
    if(p.get('case')!==codes[state.index] && p.has('case'))fromURL();
    else links(false);
  });
  // The toolbar controls the screen only. A printed report always includes every row.
  let saved;
  function prepare() {
    if(saved)return;
    saved = all('.x-list details').map(el=>[el,el.hidden,el.open]);
    saved.forEach(([el])=>{el.hidden=false;el.open=true});
    document.body.classList.add('x-printing');
  }
  function restore(){
    if(!saved)return;
    saved.forEach(([el,h,o])=>{el.hidden=h;el.open=o});
    saved=null;document.body.classList.remove('x-printing');
  }
  $('#x-print').addEventListener('click',()=>{prepare(); window.print();});
  window.addEventListener('beforeprint',()=>{if(location.hash==='#report')prepare()});
  window.addEventListener('afterprint',restore);
  window.addEventListener('focus',()=>{if(saved&&!matchMedia('print').matches)restore()});
})();
