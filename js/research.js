(()=>{'use strict';const en=document.documentElement.lang==='en';const button=document.querySelector('.menu-button');const menu=document.getElementById('mobile-menu');function closeMenu(){if(!button||!menu)return;menu.hidden=true;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',en?'Open menu':'เปิดเมนู')}if(button&&menu){button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')==='true';menu.hidden=open;button.setAttribute('aria-expanded',String(!open));button.setAttribute('aria-label',en?(open?'Open menu':'Close menu'):(open?'เปิดเมนู':'ปิดเมนู'))});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();button.focus()}});menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));window.addEventListener('resize',()=>{if(window.innerWidth>1000)closeMenu()})}const form=document.getElementById('contact-form');if(form){const service=new URLSearchParams(location.search).get('service');if(['Project','Retainer','Setup'].includes(service))form.elements.topic.value=service;form.addEventListener('submit',event=>{event.preventDefault();if(!form.reportValidity())return;const val=name=>form.elements[name].value.trim();const body=en?['Name: '+val('name'),'Email or phone for reply: '+val('reply'),'Support: '+val('topic'),'Known deadline: '+val('deadline'),'','Brief overview:',val('msg')].join('\n'):['ชื่อ: '+val('name'),'อีเมลหรือเบอร์ติดต่อกลับ: '+val('reply'),'ประเภทงาน: '+val('topic'),'กำหนดสำคัญที่ทราบ: '+val('deadline'),'','ภาพรวม:',val('msg')].join('\n');const subject=(en?'LAKP inquiry — ':'ติดต่อ LAKP — ')+val('topic');document.getElementById('form-status').textContent=en?'Email-app opening requested. Review and send the message in your email app. This page cannot confirm delivery to the office.':'ระบบได้เรียกเปิดโปรแกรมอีเมล กรุณาตรวจสอบข้อความและส่งด้วยตนเอง หน้านี้ไม่สามารถยืนยันการรับเรื่องของสำนักงานได้';window.location.href='mailto:center@lakp.co.th?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)})}document.querySelectorAll('.print-button').forEach(button=>button.addEventListener('click',()=>window.print()))})();
(()=>{const f=document.getElementById('contact-form');if(!f)return;const q=new URLSearchParams(location.search).get('matter');const en=document.documentElement.lang==='en';const labels=en?['Contract review or drafting','Disputes or approaching deadlines','Continuing legal support','Planning your legal priorities']:['ตรวจสอบหรือจัดทำสัญญา','ข้อพิพาทหรือเรื่องที่มีกำหนดเร่งด่วน','ที่ปรึกษากฎหมายต่อเนื่องสำหรับธุรกิจ','วางแผนและจัดลำดับงานกฎหมาย'];if(/^[1-4]$/.test(q||'')&&!f.elements.msg.value)f.elements.msg.value=labels[Number(q)-1]+': ';})();

(()=>{if(!document.getElementById('contact-form'))return;const source=new URLSearchParams(location.search);document.querySelectorAll('.language a').forEach(a=>{const u=new URL(a.href);const service=source.get('service'),matter=source.get('matter');if(['Project','Retainer','Setup'].includes(service))u.searchParams.set('service',service);if(/^[1-4]$/.test(matter||''))u.searchParams.set('matter',matter);a.href=u.pathname+u.search;});})();

(() => {
  const primaryAction = document.getElementById("hero-consultation");
  const dock = document.querySelector(".contact-dock");
  const header = document.querySelector(".header");
  if (!primaryAction || !dock || !header) return;

  const mobile = window.matchMedia("(max-width: 700px)");

  function updateDock() {
    // The sticky header marks the top of the visible reading area.
    const shouldHide = !mobile.matches ||
      primaryAction.getBoundingClientRect().bottom > Math.max(0, header.getBoundingClientRect().bottom);
    if (dock.hidden === shouldHide) return;

    if (shouldHide && dock.contains(document.activeElement)) {
      primaryAction.focus({ preventScroll: true });
    }
    dock.hidden = shouldHide;
  }

  window.addEventListener("scroll", updateDock, { passive: true });
  window.addEventListener("resize", updateDock);
  window.addEventListener("pageshow", updateDock);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(updateDock);
    observer.observe(primaryAction.closest(".client-hero") || primaryAction);
    observer.observe(header);
  }
  updateDock();
})();
