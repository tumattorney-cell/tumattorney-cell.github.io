(() => {
  'use strict';

  const form = document.getElementById('contact-form');
  if (!form) return;
  const english = document.documentElement.lang === 'en';
  const label = (th, en) => english ? en : th;
  const purpose = form.elements.namedItem('purpose');
  const engagement = form.elements.namedItem('topic');
  const summary = form.elements.namedItem('msg');
  const packageField = document.getElementById('request-package');
  const heading = document.getElementById('request-heading');
  const introduction = document.getElementById('email-explanation');
  const defaultHeading = heading.textContent;
  const defaultIntroduction = introduction.textContent;
  const areaBoxes = Array.from(form.querySelectorAll('input[name="area"]'));
  const areaError = document.getElementById('area-error');
  const areaHint = document.getElementById('area-hint');
  const status = document.getElementById('form-status');
  const copyButton = document.getElementById('request-copy');
  const manual = document.getElementById('request-manual');
  const manualText = document.getElementById('request-draft');
  const mailAction = form.getAttribute('action');
  const recipient = mailAction.slice('mailto:'.length);
  const languageLinks = Array.from(document.querySelectorAll('.language a'));
  const query = new URLSearchParams(location.search);
  const matter = query.get('matter');
  const requestedEngagement = query.get('service');
  const cameFromService = ['Project', 'Retainer', 'Setup'].includes(requestedEngagement);
  const categories = new Map(areaBoxes.map(box => [box.value, box.labels[0].textContent.trim()]));
  const previousMatters = new Map([
    ['1', label('ตรวจสอบหรือจัดทำสัญญา', 'Contract review or drafting')],
    ['2', label('ข้อพิพาทหรือเรื่องที่มีกำหนดเร่งด่วน', 'Disputes or approaching deadlines')],
    ['3', label('ที่ปรึกษากฎหมายต่อเนื่องสำหรับธุรกิจ', 'Continuing legal support')],
    ['4', label('วางแผนและจัดลำดับงานกฎหมาย', 'Planning your legal priorities')]
  ]);
  const originalMatterLabel = previousMatters.get(matter) || categories.get(matter);
  const originalPrefix = originalMatterLabel ? originalMatterLabel + ': ' : '';
  const selectedAreas = () => areaBoxes.filter(box => box.checked);
  const value = name => form.elements.namedItem(name).value.trim();

  if (['info', 'quote'].includes(query.get('request'))) purpose.value = query.get('request');
  if (cameFromService) engagement.value = requestedEngagement;
  const incomingAreas = new Set(query.getAll('area'));
  if (categories.has(matter)) incomingAreas.add(matter);
  areaBoxes.forEach(box => { box.checked = incomingAreas.has(box.value); });
  if (purpose.value === 'consult' && !summary.value) summary.value = originalPrefix;

  function updateLanguageLinks() {
    for (const link of languageLinks) {
      const url = new URL(link.href);
      for (const key of ['request', 'area', 'matter', 'service']) url.searchParams.delete(key);
      if (purpose.value !== 'consult') url.searchParams.set('request', purpose.value);
      if (!engagement.disabled && engagement.value !== 'Unsure') url.searchParams.set('service', engagement.value);
      if (purpose.value === 'consult' && (previousMatters.has(matter) || selectedAreas().some(box => box.value === matter))) {
        url.searchParams.set('matter', matter);
      }
      for (const box of selectedAreas()) url.searchParams.append('area', box.value);
      url.hash = location.hash === '#request-form' ? 'request-form' : '';
      link.href = url.pathname + url.search + url.hash;
    }
  }

  function refreshFields() {
    const specificRequest = purpose.value !== 'consult';
    const packageQuote = purpose.value === 'quote';
    packageField.hidden = specificRequest && !packageQuote;
    engagement.disabled = packageField.hidden;
    const retainerQuote = packageQuote && engagement.value === 'Retainer';
    heading.textContent = (retainerQuote && heading.dataset.retainer) || defaultHeading;
    introduction.textContent = (retainerQuote && introduction.dataset.retainer) || defaultIntroduction;
    areaHint.textContent = specificRequest
      ? label('เลือกอย่างน้อยหนึ่งด้าน และเลือกได้มากกว่าหนึ่งด้าน', 'Choose one or more services.')
      : label('เลือกได้มากกว่าหนึ่งด้าน หรือขอให้สำนักงานแนะนำ', 'Select any that apply, or leave this open for the office to advise.');
    const needsArea = specificRequest && selectedAreas().length === 0;
    areaBoxes[0].setCustomValidity(needsArea ? areaError.textContent : '');
    if (!needsArea) {
      areaError.hidden = true;
      areaBoxes[0].removeAttribute('aria-invalid');
    }
    updateLanguageLinks();
  }

  const sourceCodes = new Set(["REF","RETURN","GOOGLE","SEARCH","MAPS","GADS","FB","FBP","FB_PAGE","IG","META","LINE","AI","WEB","OTHER","UNKNOWN"]);
  const pick = v => sourceCodes.has(v) ? v : 'UNKNOWN';
  function accepted() {
    try { return localStorage.getItem('lakp_cookie_consent') === 'accepted'; }
    catch (_) { return false; }
  }
  function intake() {
    const field = form.elements.namedItem('source');
    const answer = pick(field && field.value);
    let hint = 'UNKNOWN';
    try { if (accepted() && window.lakpIntakeSource) hint = pick(window.lakpIntakeSource()); }
    catch (_) { /* Analytics must never block a request. */ }
    return { answer, hint, code: 'LAKP|' + answer + '|' + hint };
  }
  function measure(event, id) {
    if (!accepted() || typeof window.lakpTrack !== 'function') return;
    try {
      window.lakpTrack(event, {form_id: 'contact_form', contact_channel: 'form', lead_id: id || null});
    } catch (_) { /* A tag failure cannot turn a delivered request into an error. */ }
  }
  let requestKey = '';
  function key() {
    if (!requestKey && window.crypto && typeof window.crypto.randomUUID === 'function') {
      requestKey = window.crypto.randomUUID();
    }
    return requestKey;
  }

  function buildRequest() {
    const currentPurpose = purpose.options[purpose.selectedIndex].text;
    const serviceNames = selectedAreas().map(box => categories.get(box.value)).join(', ');
    const quotedEngagement = purpose.value === 'quote' && !engagement.disabled && engagement.value !== 'Unsure'
      ? engagement.options[engagement.selectedIndex].text : '';
    const subject = purpose.value === 'consult'
      ? label('ติดต่อ LAKP — ', 'LAKP inquiry — ') + engagement.value
      : [currentPurpose, quotedEngagement, 'LAKP', serviceNames].filter(Boolean).join(' — ');
    const rows = [[label('ความประสงค์', 'Request'), currentPurpose]];
    if (serviceNames) rows.push([label('บริการที่สนใจ', 'Services'), serviceNames]);
    if (purpose.value === 'consult') rows.push([label('ประเภทงาน', 'Support'), engagement.value]);
    if (quotedEngagement) rows.push([label('รูปแบบการดูแล', 'Engagement'), quotedEngagement]);
    rows.push([label('ชื่อผู้ติดต่อ', 'Contact name'), value('name')],
      [label('ชื่อกิจการ', 'Company'), value('company')],
      [label('อีเมลหรือเบอร์ติดต่อกลับ', 'Reply email or phone'), value('reply')],
      [label('กำหนดสำคัญ', 'Deadline'), value('deadline')]);
    const lines = rows.filter(([, answer]) => answer).map(([field, answer]) => field + ': ' + answer);
    if (value('msg')) lines.push('', label('ลักษณะงานโดยย่อ', 'Brief description'), value('msg'));
    lines.push('', intake().code);
    const body = lines.join('\r\n');
    return {
      href: mailAction + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body),
      text: label('ถึง', 'To') + ': ' + recipient + '\r\n' + label('เรื่อง', 'Subject') + ': ' + subject + '\r\n\r\n' + body
    };
  }

  form.addEventListener('invalid', event => {
    if (event.target === areaBoxes[0]) {
      areaError.hidden = false;
      areaBoxes[0].setAttribute('aria-invalid', 'true');
    }
  }, true);
  form.addEventListener('input', () => {
    requestKey = '';
    status.textContent = '';
    manual.hidden = true;
    manualText.value = '';
  });
  form.addEventListener('change', event => {
    if (event.target === purpose && purpose.value !== 'consult' && originalPrefix && summary.value === originalPrefix) summary.value = '';
    if (event.target === purpose || event.target === engagement || areaBoxes.includes(event.target)) refreshFields();
  });
  // Backend: Google Apps Script web app owned by LAKP (see edits/apps-script/Code.gs).
  // Until the deployed URL is filled in, the form keeps the original mailto behaviour.
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxCg9HKWVi540Aj_OLnohxm4Qs276xELpvMo2tsOux2VwK2X31KPlNG-RmUYGNOuz4x/exec';
  const backendReady = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(ENDPOINT);
  let started = false;
  form.addEventListener('input', () => {
    if (started) return;
    started = true;
    measure('form_start');
  });
  const hp = document.createElement('input');
  hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off';
  hp.setAttribute('aria-hidden', 'true');
  hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  form.appendChild(hp);
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabel = submitBtn ? submitBtn.innerHTML : '';
  let sending = false;

  function payload() {
    const src = intake();
    return {
      purpose: purpose.options[purpose.selectedIndex].text,
      areas: selectedAreas().map(box => categories.get(box.value)).join(', '),
      engagement: !engagement.disabled && engagement.value !== 'Unsure' ? engagement.options[engagement.selectedIndex].text : '',
      name: value('name'),
      company: value('company'),
      reply: value('reply'),
      deadline: value('deadline'),
      message: value('msg'),
      lang: english ? 'en' : 'th',
      page: (english ? '/en/contact' : '/contact') + ' ' + src.code,
      request_key: key(),
      website: hp.value
    };
  }

  async function sendViaBackend() {
    if (sending) return;
    if (hp.value.trim()) {
      status.textContent = label('กรุณาโหลดหน้าใหม่แล้วกรอกแบบฟอร์มอีกครั้ง หรือโทร 094 984 4984', 'Please reload and try again, or call +66 94 984 4984.');
      return;
    }
    const consentAtSend = accepted();
    sending = true;
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = label('กำลังส่ง...', 'Sending...'); }
    status.textContent = label('กำลังส่งคำขอ...', 'Sending your request...');
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload())
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data || data.ok !== true || typeof data.id !== 'string' || !/^[A-F0-9]{8}$/.test(data.id)) throw new Error('send_failed');
      requestKey = '';
      form.reset();
      refreshFields();
      started = false;
      status.textContent = label('ส่งคำขอเรียบร้อยแล้ว สำนักงานจะติดต่อกลับตามช่องทางที่แจ้งไว้', 'Your request has been sent. The office will reply through the contact details you provided.');
      status.textContent += label(' เลขอ้างอิง ', ' Reference ') + data.id;
      if (consentAtSend) measure('generate_lead', data.id);
    } catch (err) {
      status.textContent = label('ส่งคำขอไม่สำเร็จ กรุณาลองใหม่ หรือโทร 094 984 4984 หรืออีเมลถึง ', 'Your request could not be sent. Please try again, call +66 94 984 4984, or email ') + recipient;
    } finally {
      sending = false;
      if (submitBtn) { submitBtn.disabled = false; submitBtn.innerHTML = submitLabel; }
    }
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    refreshFields();
    if (!form.reportValidity()) return;
    if (backendReady) { sendViaBackend(); return; }
    const draft = buildRequest();
    status.textContent = label('กดส่งจากโปรแกรมอีเมลของคุณเพื่อให้สำนักงานได้รับคำขอ หากโปรแกรมไม่เปิด ให้ใช้ปุ่มคัดลอกคำขอ', 'Send the draft in your email app to deliver the request. If the app does not open, use the copy option.');
    measure('form_email_open');
    window.location.href = draft.href;
  });

  if (backendReady) {
    if (submitBtn) submitBtn.innerHTML = label('ส่งคำขอ', 'Send request') + ' <span aria-hidden="true">↗</span>';
    const hint = form.querySelector('.request-delivery .request-hint');
    if (hint) hint.textContent = label('คำขอจะถูกส่งถึงสำนักงานโดยตรงที่ ', 'Your request is sent directly to the office at ') + recipient;
  }
  copyButton.addEventListener('click', async () => {
    refreshFields();
    if (!form.reportValidity()) return;
    const draft = buildRequest();
    try {
      await navigator.clipboard.writeText(draft.text);
      manual.hidden = true;
      status.textContent = label('คัดลอกแล้ว วางข้อความในอีเมลของคุณและส่งถึง ', 'Copied. Paste the request into your email and send it to ') + recipient;
    } catch {
      manualText.value = draft.text;
      manual.hidden = false;
      manualText.focus();
      manualText.select();
      status.textContent = label('เลือกข้อความไว้แล้ว คัดลอกและส่งอีเมลถึง ', 'The text is selected. Copy it and email it to ') + recipient;
    }
  });
  copyButton.hidden = false;
  refreshFields();
})();
