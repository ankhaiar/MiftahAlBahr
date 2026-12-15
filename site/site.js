(() => {
  'use strict';

  const API = 'https://miftah-repairs-api.anissekhaiar.workers.dev';
  const languages = {
    fr: {
      heading:'Bienvenue à Miftah Al Bahr',
      intro:'Un espace commun pour accéder aux services de la résidence, suivre les travaux et rester informé.',
      eyebrow:'ESPACE RÉSIDENT', explore:'Accéder aux services', admin:'Administration', news:'Actualités',
      loadError:'Les sections du portail sont momentanément indisponibles.', empty:'Aucune section active pour le moment.'
    },
    en: {
      heading:'Welcome to Miftah Al Bahr',
      intro:'A shared space to access residence services, follow maintenance work and stay informed.',
      eyebrow:'RESIDENT PORTAL', explore:'Access services', admin:'Administration', news:'News',
      loadError:'Portal sections are temporarily unavailable.', empty:'There are no active sections yet.'
    },
    ar: {
      heading:'مرحباً بكم في مفتاح البحر',
      intro:'فضاء مشترك للوصول إلى خدمات الإقامة وتتبع الأشغال والاطلاع على المستجدات.',
      eyebrow:'فضاء السكان', explore:'الخدمات', admin:'الإدارة', news:'آخر الأخبار',
      loadError:'أقسام البوابة غير متاحة مؤقتاً.', empty:'لا توجد أقسام مفعّلة حالياً.'
    }
  };
  const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  let lang = localStorage.getItem('miftah-language') || 'fr';
  let sections = [];
  let news = [];
  let sectionError = false;

  function render() {
    if (!languages[lang]) lang = 'fr';
    localStorage.setItem('miftah-language', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.body.dir = lang === 'ar' ? 'rtl' : 'ltr';
    const labels = languages[lang];
    document.getElementById('heading').textContent = labels.heading;
    document.getElementById('intro').textContent = labels.intro;
    document.getElementById('sectionEyebrow').textContent = labels.eyebrow;
    document.getElementById('explore').textContent = labels.explore;
    document.getElementById('adminlink').textContent = labels.admin;
    document.getElementById('newsTitle').textContent = labels.news;
    document.querySelectorAll('[data-lang]').forEach(button => button.classList.toggle('active', button.dataset.lang === lang));

    const message = document.getElementById('sectionsMessage');
    message.hidden = false;
    message.textContent = sectionError ? labels.loadError : sections.length ? '' : labels.empty;
    document.getElementById('sections').innerHTML = sections.map(section => {
      const title = section.title?.[lang] || section.title?.fr || '';
      const description = section.description?.[lang] || section.description?.fr || '';
      const image = section.image ? `<img loading="lazy" src="${safe(section.image)}" alt="">` : '';
      return `<a class="card" href="${safe(section.url)}">${image}<div class="content"><h3>${safe(title)}</h3><p>${safe(description)}</p></div></a>`;
    }).join('');
    const newsSection = document.getElementById('newsSection');
    newsSection.hidden = !news.length;
    document.getElementById('news').innerHTML = news.map(item => `<article><small>${safe(item.date)}</small><h3>${safe(item.title?.[lang] || item.title?.fr || '')}</h3><p>${safe(item.body?.[lang] || item.body?.fr || '')}</p></article>`).join('');
  }

  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
    lang = button.dataset.lang;
    render();
  }));

  Promise.all([
    fetch(`${API}/api/portal/sections`, {cache:'no-store'}).then(response => {
      if (!response.ok) throw new Error('Sections unavailable');
      return response.json();
    }),
    fetch('site/content.json', {cache:'no-store'}).then(response => response.ok ? response.json() : {news:[]}).catch(() => ({news:[]}))
  ]).then(([portal, content]) => {
    sections = Array.isArray(portal.sections) ? portal.sections : [];
    news = Array.isArray(content.news) ? content.news : [];
    render();
  }).catch(() => {
    sectionError = true;
    render();
  });
  render();
})();
