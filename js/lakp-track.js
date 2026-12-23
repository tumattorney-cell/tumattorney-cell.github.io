/* LAKP tracking + mobile contact bar (prepared 23 Dec 2026, NOT deployed)
   Pushes intent events to dataLayer only. No names, phone numbers, emails or message text are sent.
   GTM maps these events to GA4 events and Google Ads Secondary conversions. */
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];

  var LINE_URL = 'https://line.me/R/ti/p/~lakp_k'; // set to the confirmed LAKP LINE link; button hidden while placeholder
  var hasLine = /^https:\/\/(lin\.ee|line\.me|page\.line\.me)\//.test(LINE_URL);
  var isEn = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0;

  function pagePath() { return location.pathname; }

  function push(eventName, channel, link) {
    window.dataLayer.push({
      event: eventName,
      contact_channel: channel,
      page_path: pagePath(),
      link_location: link && link.getAttribute('data-lakp-location') || ''
    });
  }

  window.lakpTrack = function (eventName, params) {
    var payload = { event: eventName, page_path: pagePath() };
    if (params) Object.keys(params).forEach(function (k) { payload[k] = params[k]; });
    window.dataLayer.push(payload);
  };

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = (a.getAttribute('href') || '').trim();
    if (/^tel:/i.test(href)) push('click_phone', 'phone', a);
    else if (/^mailto:/i.test(href)) push('click_email', 'email', a);
    else if (/^https:\/\/(lin\.ee|line\.me|page\.line\.me)\//i.test(href)) push('click_line', 'line', a);
  }, true);

  // Mobile sticky contact bar: Call | LINE (if confirmed) | Request
  function addBar() {
    if (document.querySelector('.lakp-contact-bar')) return;
    var css = document.createElement('style');
    css.textContent = [
      '.lakp-contact-bar{display:none}',
      '@media(max-width:760px){',
      '.lakp-contact-bar{position:fixed;left:0;right:0;bottom:0;z-index:25;display:grid;grid-auto-flow:column;grid-auto-columns:1fr;background:#0c2c49;border-top:1px solid #425f73;padding-bottom:env(safe-area-inset-bottom)}',
      '.lakp-contact-bar a{display:flex;align-items:center;justify-content:center;min-height:52px;color:#f4f6f4;text-decoration:none;font-size:15px;font-weight:600;border-right:1px solid #425f73}',
      '.lakp-contact-bar a:last-child{border-right:0;background:#eed8ab;color:#122d45}',
      'body{padding-bottom:calc(52px + env(safe-area-inset-bottom))}',
      '}',
      '@media print{.lakp-contact-bar{display:none!important}}'
    ].join('');
    document.head.appendChild(css);

    var bar = document.createElement('nav');
    bar.className = 'lakp-contact-bar';
    bar.setAttribute('aria-label', isEn ? 'Contact LAKP' : 'ติดต่อ LAKP');

    var call = document.createElement('a');
    call.href = 'tel:+66949844984';
    call.textContent = isEn ? 'Call' : 'โทร';
    call.setAttribute('data-lakp-location', 'mobile_bar');
    bar.appendChild(call);

    if (hasLine) {
      var line = document.createElement('a');
      line.href = LINE_URL;
      line.target = '_blank';
      line.rel = 'noopener noreferrer';
      line.textContent = 'LINE';
      line.setAttribute('data-lakp-location', 'mobile_bar');
      bar.appendChild(line);
    }

    var req = document.createElement('a');
    req.href = isEn ? '/en/contact.html#request-form' : '/contact.html#request-form';
    req.textContent = isEn ? 'Request' : 'ขอปรึกษา';
    req.setAttribute('data-lakp-location', 'mobile_bar');
    bar.appendChild(req);

    document.body.appendChild(bar);
  }

  // LINE link in contact page details, only when confirmed
  function addContactLine() {
    if (!hasLine) return;
    var details = document.querySelector('.contact-details');
    if (!details || details.querySelector('[data-lakp-line]')) return;
    var a = document.createElement('a');
    a.href = LINE_URL;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.setAttribute('data-lakp-line', '');
    a.setAttribute('data-lakp-location', 'contact_details');
    a.textContent = isEn ? 'LINE: chat with LAKP' : 'LINE: ทักแชตกับ LAKP';
    var mail = details.querySelector('a[href^="mailto:"]');
    if (mail && mail.nextSibling) details.insertBefore(a, mail.nextSibling); else details.appendChild(a);
  }

  // Hero buttons on home pages: add Call (+ LINE) next to existing CTAs
  function addHeroButtons() {
    var box = document.getElementById('start-a-conversation');
    if (!box || box.querySelector('[data-lakp-hero-call]')) return;
    var call = document.createElement('a');
    call.className = 'sv-text';
    call.href = 'tel:+66949844984';
    call.setAttribute('data-lakp-hero-call', '');
    call.setAttribute('data-lakp-location', 'hero');
    call.textContent = isEn ? 'Call 094 984 4984' : 'โทร 094 984 4984';
    box.appendChild(call);
    if (hasLine) {
      var line = document.createElement('a');
      line.className = 'sv-text';
      line.href = LINE_URL;
      line.target = '_blank';
      line.rel = 'noopener noreferrer';
      line.setAttribute('data-lakp-location', 'hero');
      line.textContent = isEn ? 'Chat on LINE' : 'ทัก LINE';
      box.appendChild(line);
    }
  }

  function init() { addBar(); addContactLine(); addHeroButtons(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
