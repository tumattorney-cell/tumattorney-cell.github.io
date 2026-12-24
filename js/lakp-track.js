/* LAKP • contact intent, consent and intake attribution • 2026-12-24 */
(function () {
  'use strict';
  window.dataLayer = window.dataLayer || [];

  var LINE_URL = 'https://line.me/R/ti/p/~lakp_k'; // set to the confirmed LAKP LINE link; button hidden while placeholder
  var hasLine = /^https:\/\/(lin\.ee|line\.me|page\.line\.me)\//.test(LINE_URL);
  var isEn = (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0;

  // An office-only source hint. Keep a category, never a click ID, referrer URL,
  // search term or free-text UTM. Never guess a paid source from fbclid alone.
  const sources = new Set(['GADS','META','SEARCH','MAPS','GOOGLE','FB','FBP','FB_PAGE','IG','LINE','AI','WEB']);
  const sourceKey = 'lakp_source_v1';
  const sentKey = 'lakp_counted_v1';
  const validId = id => typeof id === 'string' && /^[A-F0-9]{8}$/.test(id);
  let hint = '';
  let counted = [];
  function allowed() {
    try { return localStorage.getItem('lakp_cookie_consent') === 'accepted'; }
    catch (_) { return false; }
  }
  function read(key) {
    try { return sessionStorage.getItem(key) || ''; } catch (_) { return ''; }
  }
  function save(key, value) {
    try { sessionStorage.setItem(key, value); } catch (_) {}
  }
  function clear() {
    hint = '';
    counted = [];
    for (const key of [sourceKey, sentKey]) {
      try { sessionStorage.removeItem(key); } catch (_) {}
    }
  }
  function detect() {
    const params = new URLSearchParams(location.search);
    const get = k => (params.get(k) || '').trim().toLowerCase();
    const src = get('utm_source');
    const med = get('utm_medium');
    const paid = /^(cpc|ppc|paid|paid[_-]?social|paid[_-]?search|cpm|ads?)$/.test(med);
    if (['gclid','wbraid','gbraid'].some(k => /^[\w-]{5,256}$/.test(get(k)))) return 'GADS';
    if (/^(google|googleads|google_ads)$/.test(src) && paid) return 'GADS';
    if (/^(facebook|fb|instagram|ig|meta)$/.test(src) && paid) return 'META';
    if (/^(maps|google_maps|googlemaps|gbp|gmb)$/.test(src)) return 'MAPS';
    if (src === 'google') return med === 'organic' ? 'SEARCH' : 'GOOGLE';
    if (/^(facebook|fb)$/.test(src)) {
      if (med === 'organic_social') {
        if (get('utm_content') === 'profile') return 'FBP';
        if (get('utm_content') === 'office_page') return 'FB_PAGE';
      }
      return 'FB';
    }
    if (/^(instagram|ig)$/.test(src)) return 'IG';
    if (/^(line|line_oa|lineoa)$/.test(src)) return 'LINE';
    if (/^(chatgpt|chatgpt.com|gemini|perplexity|claude)$/.test(src)) return 'AI';
    let host;
    try { host = new URL(document.referrer).hostname.toLowerCase(); }
    catch (_) { return ''; }
    const match = root => host === root || host.endsWith('.' + root);
    if (!host || match('lakp.co.th')) return '';
    if (match('maps.google.com') || match('maps.google.co.th')) return 'MAPS';
    if (match('chatgpt.com') || match('perplexity.ai') || match('claude.ai') || match('gemini.google.com')) return 'AI';
    if (/^(www\.)?google\.(co\.th|com)$/.test(host)) return 'GOOGLE';
    if (match('instagram.com')) return 'IG';
    if (match('facebook.com') || match('fb.com')) return 'FB';
    if (match('line.me') || match('lin.ee')) return 'LINE';
    return 'WEB';
  }
  function source() {
    if (!allowed()) return 'UNKNOWN';
    const cached = read(sourceKey);
    if (!hint) hint = sources.has(cached) ? cached : detect();
    if (!sources.has(hint)) return 'UNKNOWN';
    if (cached !== hint) save(sourceKey, hint);
    return hint;
  }
  window.lakpIntakeSource = source;
  function syncConsent() {
    if (allowed()) source(); else clear();
  }
  syncConsent();
  window.addEventListener('lakp:consent', syncConsent);
  window.addEventListener('pageshow', syncConsent);
  // Also cover landing pages still using the previous banner script.
  document.addEventListener('click', e => {
    if (e.target && e.target.closest && e.target.closest('.lakp-consent-accept, .lakp-consent-decline')) syncConsent();
  });
  window.addEventListener('storage', e => {
    if (!e.key || e.key === 'lakp_cookie_consent') syncConsent();
  });

  function pagePath() {
    return location.pathname.replace(/\/index\.html$/i, '/').replace(/\.html$/i, '').replace(/\/+$/, '') || '/';
  }
  function push(eventName, channel, link) {
    if (!allowed()) return;
    const place = link && link.getAttribute('data-lakp-location');
    window.dataLayer.push({
      event: eventName, contact_channel: channel, page_path: pagePath(),
      link_location: ['hero','contact_details','mobile_bar','footer','header'].includes(place) ? place : '',
      lead_id: null, form_id: ''
    });
  }
  window.lakpTrack = function (eventName, params) {
    if (!allowed() || !params || params.form_id !== 'contact_form' ||
        !['form_start','form_email_open','generate_lead'].includes(eventName)) return;
    const data = {event: eventName, page_path: pagePath(), contact_channel: 'form',
      form_id: 'contact_form', link_location: '', lead_id: null};
    if (eventName === 'generate_lead') {
      const id = params.lead_id;
      if (!validId(id)) return;
      const prior = read(sentKey).split(',').filter(validId);
      if (counted.includes(id) || prior.includes(id)) return;
      counted = [...new Set(prior.concat(counted, id))].slice(-64);
      save(sentKey, counted.join(','));
      // Existing Ads order ID mapping gets a separate random event token.
      // Keep the office's reference, reported source and contact data out of tags.
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        data.lead_id = window.crypto.randomUUID();
      }
    }
    window.dataLayer.push(data);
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
