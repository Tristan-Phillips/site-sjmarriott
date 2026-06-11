(function () {
  'use strict';

  const CONFIG_PATH = './assets/data/config.json';
  const SCHEMA_PATH = './assets/data/schema.json';

  async function loadConfig() {
    const res = await fetch(CONFIG_PATH);
    if (!res.ok) throw new Error(`Config fetch failed: ${res.status}`);
    return res.json();
  }

  async function injectSchema() {
    const res = await fetch(SCHEMA_PATH);
    if (!res.ok) return;
    const el = document.getElementById('schema-ld');
    if (el) el.text = JSON.stringify(await res.json());
  }

  function hydrateContacts(contact) {
    const wa = contact.whatsapp.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(contact.whatsappMessage);
    const waUrl = `https://wa.me/${wa}?text=${msg}`;

    document.querySelectorAll('[data-contact="whatsapp"]').forEach(el => {
      el.href = waUrl;
    });
    document.querySelectorAll('[data-contact="email"]').forEach(el => {
      el.href = `mailto:${contact.email}`;
      if (el.hasAttribute('data-contact-text')) el.textContent = contact.email;
    });
    document.querySelectorAll('[data-contact="phone"]').forEach(el => {
      el.href = `tel:${contact.phone.replace(/\s/g, '')}`;
      if (el.hasAttribute('data-contact-text')) el.textContent = contact.phone;
    });
  }

  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('site-header--scrolled', window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initReveal() {
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(el => io.observe(el));
  }

  function initAnchorScroll() {
    const header = document.querySelector('.site-header');
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.getElementById(link.getAttribute('href').slice(1));
        if (!target) return;
        e.preventDefault();
        const offset = header ? header.offsetHeight : 0;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset - 12, behavior: 'smooth' });
      });
    });
  }

  async function boot() {
    const el = document.getElementById('footer-year');
    if (el) el.textContent = new Date().getFullYear();

    initStickyHeader();
    initReveal();
    initAnchorScroll();

    try {
      const [cfg] = await Promise.all([loadConfig(), injectSchema()]);
      hydrateContacts(cfg.contact);
    } catch (err) {
      console.warn('[Marriott] Boot error:', err.message);
    }
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', boot)
    : boot();
})();
