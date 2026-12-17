(function () {
  'use strict';

  var PIXEL_ID = '2088886171824070';
  var STORAGE_KEY = 'lakp_cookie_consent';
  var pixelStarted = false;

  var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
  var isEn = lang.indexOf('en') === 0;
  var copy = isEn
    ? {
        label: 'Cookie consent',
        text: 'This website uses cookies to measure visits and improve advertising (Meta Pixel). You can accept or decline.',
        accept: 'Accept',
        decline: 'Decline'
      }
    : {
        label: 'ความยินยอมคุกกี้',
        text: 'เว็บไซต์นี้ใช้คุกกี้เพื่อวัดผลการเข้าชมและปรับปรุงการโฆษณา (Meta Pixel) คุณเลือกยอมรับหรือปฏิเสธได้',
        accept: 'ยอมรับ',
        decline: 'ปฏิเสธ'
      };

  function readChoice() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value ? String(value).trim() : '';
    } catch (error) {
      return '';
    }
  }

  function writeChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (error) {}
  }

  function loadPixel() {
    if (pixelStarted) return;
    pixelStarted = true;
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = !0;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = !0;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  var choice = readChoice();
  if (choice === 'accepted') {
    loadPixel();
    return;
  }
  if (choice === 'declined') return;

  var css = [
    '.lakp-consent{position:fixed;z-index:30;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:16px;width:auto;max-width:720px;margin-inline:auto;padding:14px 16px;box-sizing:border-box;background:#fff;color:#183b2b;border:1px solid #d4dacb;box-shadow:0 10px 28px rgb(24 59 43 / 14%);font-family:inherit;font-size:14px;line-height:1.65}',
    '.lakp-consent p{margin:0;flex:1 1 auto;color:inherit;font-size:inherit;line-height:inherit}',
    '.lakp-consent-actions{display:flex;flex:0 0 auto;gap:8px}',
    '.lakp-consent button{appearance:none;-webkit-appearance:none;box-sizing:border-box;margin:0;min-height:44px;padding:8px 16px;border-radius:0;font-family:inherit;font-size:14px;font-weight:600;line-height:1.4;cursor:pointer}',
    '.lakp-consent-decline{background:transparent;color:#385623;border:1px solid #385623}',
    '.lakp-consent-decline:hover{background:#f0f2e9}',
    '.lakp-consent-accept{background:#385623;color:#fff;border:1px solid #385623}',
    '.lakp-consent-accept:hover{background:#233d16;border-color:#233d16}',
    '.lakp-consent button:focus-visible{outline:3px solid #9b7427;outline-offset:3px}',
    '.lakp-consent-dark{background:#143b55;color:#f4f6f4;border-color:#425f73;box-shadow:0 12px 32px rgb(0 0 0 / 35%)}',
    '.lakp-consent-dark .lakp-consent-decline{color:#f4f6f4;border-color:#7396a6;background:transparent}',
    '.lakp-consent-dark .lakp-consent-decline:hover{background:#0c2c49}',
    '.lakp-consent-dark .lakp-consent-accept{background:#eed8ab;color:#122d45;border-color:#eed8ab}',
    '.lakp-consent-dark .lakp-consent-accept:hover{background:#f9eccd;border-color:#f9eccd;color:#122d45}',
    '@media(max-width:700px){.lakp-consent{flex-direction:column;align-items:stretch;gap:12px;padding:12px 14px}.lakp-consent-actions{display:grid;grid-template-columns:1fr 1fr}.lakp-consent button{width:100%}}',
    '@media print{.lakp-consent{display:none!important}}'
  ].join('');

  function isDarkTheme() {
    var style = getComputedStyle(document.documentElement);
    var scheme = (style.colorScheme || '').toLowerCase();
    if (scheme.indexOf('dark') !== -1) return true;
    return (style.getPropertyValue('--bg') || '').replace(/\s/g, '').toLowerCase() === '#0c2c49';
  }

  function showBanner() {
    if (document.querySelector('.lakp-consent')) return;
    var style = document.createElement('style');
    style.id = 'lakp-consent-style';
    style.textContent = css;
    document.head.appendChild(style);

    var region = document.createElement('div');
    region.className = 'lakp-consent' + (isDarkTheme() ? ' lakp-consent-dark' : '');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', copy.label);

    var text = document.createElement('p');
    text.textContent = copy.text;

    var actions = document.createElement('div');
    actions.className = 'lakp-consent-actions';

    var decline = document.createElement('button');
    decline.type = 'button';
    decline.className = 'lakp-consent-decline';
    decline.textContent = copy.decline;

    var accept = document.createElement('button');
    accept.type = 'button';
    accept.className = 'lakp-consent-accept';
    accept.textContent = copy.accept;

    var cleanups = [];

    function closeBanner() {
      cleanups.forEach(function (cleanup) { cleanup(); });
      cleanups = [];
      if (region.parentNode) region.parentNode.removeChild(region);
      if (style.parentNode) style.parentNode.removeChild(style);
    }

    decline.addEventListener('click', function () {
      writeChoice('declined');
      closeBanner();
    });

    accept.addEventListener('click', function () {
      writeChoice('accepted');
      closeBanner();
      loadPixel();
    });

    actions.appendChild(decline);
    actions.appendChild(accept);
    region.appendChild(text);
    region.appendChild(actions);
    document.body.insertBefore(region, document.body.firstChild);

    var dock = document.querySelector('.contact-dock');

    function placeBanner() {
      var lift = 10;
      if (dock) {
        var height = dock.getBoundingClientRect().height;
        if (height > 0) lift = Math.ceil(height) + 10;
      }
      region.style.bottom = 'max(' + lift + 'px, env(safe-area-inset-bottom))';
    }

    placeBanner();
    window.addEventListener('resize', placeBanner);
    window.addEventListener('scroll', placeBanner, { passive: true });
    cleanups.push(function () {
      window.removeEventListener('resize', placeBanner);
      window.removeEventListener('scroll', placeBanner);
    });
    if (dock && 'MutationObserver' in window) {
      var observer = new MutationObserver(placeBanner);
      observer.observe(dock, { attributes: true, attributeFilter: ['hidden', 'style', 'class'] });
      cleanups.push(function () { observer.disconnect(); });
    }
    if (dock && 'ResizeObserver' in window) {
      var resizeObserver = new ResizeObserver(placeBanner);
      resizeObserver.observe(dock);
      cleanups.push(function () { resizeObserver.disconnect(); });
    }
  }

  if (document.body) showBanner();
  else document.addEventListener('DOMContentLoaded', showBanner);
})();
