/* LAKP consent + tags (24 Dec 2026)
   - Google Consent Mode v2, Basic mode: defaults denied BEFORE GTM loads; GTM loads only after the visitor accepts.
   - Meta Pixel 2088886171824070 kept exactly as before (loads only after accept).
   - Placeholders: GTM-K42BDD59 (e.g. GTM-XXXXXXX). If left as placeholder, GTM is not loaded. */
(function () {
  'use strict';

  var PIXEL_ID = '2088886171824070';
  var GTM_ID = 'GTM-K42BDD59';
  var STORAGE_KEY = 'lakp_cookie_consent';
  var pixelStarted = false;
  var gtmStarted = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  // Consent Mode v2 defaults: denied until the visitor chooses.
  gtag('consent', 'default', {
    ad_storage: 'denied',
    analytics_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);

  var lang = (document.documentElement.getAttribute('lang') || '').toLowerCase();
  var isEn = lang.indexOf('en') === 0;
  var copy = isEn
    ? {
        label: 'Cookie consent',
        textBefore: 'This website uses cookies to measure visits and improve advertising (Google Analytics, Google Ads and Meta Pixel). You can accept or decline. ',
        privacyLabel: 'Privacy policy',
        privacyHref: '/en/privacy.html',
        accept: 'Accept',
        decline: 'Decline',
        withdrawNote: 'If you decline now, measurement and advertising tags will stop from the next page.'
      }
    : {
        label: 'ความยินยอมคุกกี้',
        textBefore: 'เว็บไซต์นี้ใช้คุกกี้เพื่อวัดผลการเข้าชมและปรับปรุงการโฆษณา (Google Analytics, Google Ads และ Meta Pixel) คุณเลือกยอมรับหรือปฏิเสธได้ ',
        privacyLabel: 'อ่านนโยบายความเป็นส่วนตัว',
        privacyHref: '/privacy.html',
        accept: 'ยอมรับ',
        decline: 'ปฏิเสธ',
        withdrawNote: 'หากปฏิเสธตอนนี้ แท็กวัดผลและโฆษณาจะหยุดตั้งแต่หน้าที่เปิดถัดไป'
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

  function clearChoice() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {}
  }

  function grantConsent() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      analytics_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted'
    });
  }

  function denyConsent() {
    gtag('consent', 'update', {
      ad_storage: 'denied',
      analytics_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
  }

  function loadGTM() {
    if (gtmStarted) return;
    if (!/^GTM-[A-Z0-9]+$/.test(GTM_ID)) return; // placeholder not replaced yet
    gtmStarted = true;
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var j = document.createElement('script');
    j.async = true;
    j.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(j);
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

  function enableTags() {
    grantConsent();
    loadGTM();
    loadPixel();
  }

  var css = [
    '.lakp-consent{position:fixed;z-index:30;left:max(10px,env(safe-area-inset-left));right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:16px;width:auto;max-width:720px;margin-inline:auto;padding:14px 16px;box-sizing:border-box;background:#fff;color:#183b2b;border:1px solid #d4dacb;box-shadow:0 10px 28px rgb(24 59 43 / 14%);font-family:inherit;font-size:14px;line-height:1.65}',
    '.lakp-consent-copy{flex:1 1 auto;min-width:0}',
    '.lakp-consent p{margin:0;color:inherit;font-size:inherit;line-height:inherit}',
    '.lakp-consent a{color:#385623;font-weight:600;text-decoration:underline;text-underline-offset:3px}',
    '.lakp-consent-note{margin-top:8px}',
    '.lakp-consent-actions{display:flex;flex:0 0 auto;gap:8px}',
    '.lakp-consent button{appearance:none;-webkit-appearance:none;box-sizing:border-box;margin:0;min-height:44px;padding:8px 16px;border-radius:0;font-family:inherit;font-size:14px;font-weight:600;line-height:1.4;cursor:pointer}',
    '.lakp-consent-decline{background:transparent;color:#385623;border:1px solid #385623}',
    '.lakp-consent-decline:hover{background:#f0f2e9}',
    '.lakp-consent-accept{background:#385623;color:#fff;border:1px solid #385623}',
    '.lakp-consent-accept:hover{background:#233d16;border-color:#233d16}',
    '.lakp-consent button:focus-visible,.lakp-consent a:focus-visible{outline:3px solid #9b7427;outline-offset:3px}',
    '.lakp-consent-dark{background:#143b55;color:#f4f6f4;border-color:#425f73;box-shadow:0 12px 32px rgb(0 0 0 / 35%)}',
    '.lakp-consent-dark a{color:#eed8ab}',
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

  function showBanner(options) {
    options = options || {};
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', function () { showBanner(options); });
      return;
    }
    var existing = document.querySelector('.lakp-consent');
    if (existing) {
      existing.focus();
      return;
    }

    var style = document.createElement('style');
    style.id = 'lakp-consent-style';
    style.textContent = css;
    document.head.appendChild(style);

    var region = document.createElement('div');
    region.className = 'lakp-consent' + (isDarkTheme() ? ' lakp-consent-dark' : '');
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', copy.label);
    region.tabIndex = -1;

    var copyWrap = document.createElement('div');
    copyWrap.className = 'lakp-consent-copy';

    var text = document.createElement('p');
    text.appendChild(document.createTextNode(copy.textBefore));
    var privacy = document.createElement('a');
    privacy.href = copy.privacyHref;
    privacy.textContent = copy.privacyLabel;
    text.appendChild(privacy);
    copyWrap.appendChild(text);

    if (options.prior === 'accepted') {
      var note = document.createElement('p');
      note.className = 'lakp-consent-note';
      note.textContent = copy.withdrawNote;
      copyWrap.appendChild(note);
    }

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
      denyConsent();
      window.dispatchEvent(new Event('lakp:consent'));
      closeBanner();
      // If tags were already running earlier on this page, reload so they stop immediately.
      if (gtmStarted || pixelStarted) window.location.reload();
    });

    accept.addEventListener('click', function () {
      writeChoice('accepted');
      window.dispatchEvent(new Event('lakp:consent'));
      closeBanner();
      enableTags();
    });

    actions.appendChild(decline);
    actions.appendChild(accept);
    region.appendChild(copyWrap);
    region.appendChild(actions);
    document.body.insertBefore(region, document.body.firstChild);

    var dock = document.querySelector('.contact-dock, .lakp-contact-bar');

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
      var resizeObserver = new ResizeObserver(dock ? placeBanner : function () {});
      resizeObserver.observe(dock);
      cleanups.push(function () { resizeObserver.disconnect(); });
    }
    region.focus();
  }

  document.addEventListener('click', function (event) {
    var trigger = event.target && event.target.closest ? event.target.closest('[data-lakp-manage-cookies]') : null;
    if (!trigger) return;
    event.preventDefault();
    var prior = readChoice();
    clearChoice();
    window.dispatchEvent(new Event('lakp:consent'));
    showBanner({ prior: prior });
  });

  var choice = readChoice();
  if (choice === 'accepted') enableTags();
  else if (choice !== 'declined') showBanner();
})();
