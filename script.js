'use strict';
const form = document.querySelector('#contactForm');
if (form) {
  const service = form.elements.service;
  for (const link of document.querySelectorAll('[data-service]')) {
    link.addEventListener('click', () => { service.value = link.dataset.service; });
  }
  const status = form.querySelector('.form-status');
  const button = form.querySelector('button');
  const preview = form.dataset.mode === 'preview';
  button.type = 'submit';
  const params = new URLSearchParams(location.search);
  const abbreviate = s => (s || '').trim().replace(/[^a-z0-9._ -]/gi,'').slice(0,64);
  const attribution = {
    source: abbreviate(params.get('utm_source')),
    medium: abbreviate(params.get('utm_medium')),
    campaign: abbreviate(params.get('utm_campaign'))
  };
  const show = (text, error = false, phoneFallback = false) => {
    status.hidden = false;
    status.classList.toggle('error',error);
    status.textContent = text;
    if (phoneFallback) {
      const phone = document.createElement('a');
      phone.href = 'tel:+15167320980';
      phone.textContent = 'Call (516) 732-0980';
      status.append(' ',phone);
    }
  };
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const payload = Object.fromEntries(new FormData(form));
    if (String(payload.phone).replace(/\D/g,'').length < 10) {
      show('Enter a phone number with an area code.',true);
      form.elements.phone.focus();
      return;
    }
    if (preview) {
      show('Preview complete. Nothing was sent.',false,true);
      return;
    }
    button.disabled = true;
    button.textContent = 'Sending…';
    status.hidden = true;
    status.textContent = '';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),12000);
    try {
      const response = await fetch(form.action,{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...payload,...attribution}),signal:controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || data.ok !== true) {
        const detail = response.status === 400 ? data.message : '';
        show(detail || 'The form couldn’t send your request.',true,true);
        return;
      }
      form.reset();
      show('Request received. If the problem becomes urgent, call us directly.');
    } catch {
      show('We couldn’t confirm that the request was sent.',true,true);
    } finally {
      clearTimeout(timeout);
      button.disabled = false;
      button.textContent = 'Send service request';
    }
  });
}
