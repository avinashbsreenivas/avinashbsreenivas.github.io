// Visitor statistics. Runs only on the live site, so local previews are never counted.
// To leave your own visits out, open the site once with ?me=1 in each browser you use (?me=0 counts you again).
(() => {
  const GA = 'G-NC0K7PVM05';
  const me = new URLSearchParams(location.search).get('me');
  let skip = me === '1';
  try {
    if (me === '1') localStorage.setItem('skipStats', '1');
    if (me === '0') localStorage.removeItem('skipStats');
    skip = localStorage.getItem('skipStats') === '1';
  } catch {}   // storage is blocked: carry on without it
  if (skip || location.hostname !== 'avinashbsreenivas.github.io') return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  // No advertising use anywhere, and no analytics cookies in the EEA, UK or Switzerland.
  const ads = {ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'};
  gtag('consent', 'default', {...ads, analytics_storage: 'granted'});
  gtag('consent', 'default', {...ads, analytics_storage: 'denied', region: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH']});
  gtag('js', new Date());
  gtag('config', GA, {allow_google_signals: false, allow_ad_personalization_signals: false});
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA;
  document.head.append(s);
})();
