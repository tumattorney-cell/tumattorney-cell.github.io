(()=>{'use strict';const en=document.documentElement.lang==='en';const button=document.querySelector('.menu-button');const menu=document.getElementById('mobile-menu');function closeMenu(){if(!button||!menu)return;menu.hidden=true;button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',en?'Open menu':'เปิดเมนู')}if(button&&menu){button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')==='true';menu.hidden=open;button.setAttribute('aria-expanded',String(!open));button.setAttribute('aria-label',en?(open?'Open menu':'Close menu'):(open?'เปิดเมนู':'ปิดเมนู'))});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){closeMenu();button.focus()}});menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));window.addEventListener('resize',()=>{if(window.innerWidth>1000)closeMenu()})}document.querySelectorAll('.print-button').forEach(button=>button.addEventListener('click',()=>window.print()))})();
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
