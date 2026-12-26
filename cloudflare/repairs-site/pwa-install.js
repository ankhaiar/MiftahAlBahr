(() => {
  'use strict';
  const buttons = [...document.querySelectorAll('[data-pwa-install]')];
  if (!buttons.length) return;
  const words = {
    fr: {install:'Installer l’application', help:'Android : ouvrez cette page dans Chrome et choisissez « Installer l’application » dans le menu ⋮. iPhone/iPad : dans Safari, touchez Partager, puis « Sur l’écran d’accueil ».', installed:'Application installée.'},
    en: {install:'Install app', help:'Android: open this page in Chrome and choose “Install app” from the ⋮ menu. iPhone/iPad: in Safari, tap Share, then “Add to Home Screen”.', installed:'App installed.'},
    ar: {install:'تثبيت التطبيق', help:'Android: افتح الصفحة في Chrome واختر «تثبيت التطبيق» من القائمة ⋮. iPhone/iPad: افتحها في Safari واضغط «مشاركة» ثم «إضافة إلى الشاشة الرئيسية».', installed:'تم تثبيت التطبيق.'}
  };
  let installPrompt = null;
  const currentLanguage = () => {
    const value = document.documentElement.lang || localStorage.getItem('miftah-language') || localStorage.getItem('miftah-repairs-language') || 'fr';
    return value.toLowerCase().startsWith('ar') ? 'ar' : value.toLowerCase().startsWith('en') ? 'en' : 'fr';
  };
  const isInstalled = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const updateButtons = () => {
    const labels = words[currentLanguage()];
    buttons.forEach(button => {
      button.textContent = labels.install;
      button.hidden = isInstalled();
      button.setAttribute('aria-label', labels.install);
    });
  };
  buttons.forEach(button => button.addEventListener('click', async () => {
    const labels = words[currentLanguage()];
    if (!installPrompt) { window.alert(labels.help); return; }
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    const choice = await prompt.userChoice;
    if (choice.outcome === 'accepted') buttons.forEach(item => { item.hidden = true; });
    updateButtons();
  }));
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    updateButtons();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    buttons.forEach(button => { button.hidden = true; });
  });
  new MutationObserver(updateButtons).observe(document.documentElement, {attributes:true,attributeFilter:['lang']});
  updateButtons();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}), {once:true});
  }
})();
