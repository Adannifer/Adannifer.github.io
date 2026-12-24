(() => {
  const $ = selector => document.querySelector(selector);
  const translations = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
  let english = false;
  function language(en) {
    english = en;
    document.documentElement.lang = en ? 'en' : 'zh-CN';
    translations.forEach(([el, zh]) => el.textContent = en ? el.dataset.en : zh);
    $('#lang').textContent = en ? '中文' : 'EN';
  }
  $('#lang').onclick = () => {
    language(!english);
    try { sessionStorage.setItem('tencentLang', document.documentElement.lang); } catch {}
  };
  try { language(sessionStorage.getItem('tencentLang') === 'en'); } catch { language(false); }
})();
