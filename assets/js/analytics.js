// Analytics: Google Analytics 4 and Microsoft Clarity.
// Nothing loads until an ID is filled in below. One place for every page.
//   GA_ID:      Google Analytics > Admin > Data streams > Measurement ID (looks like G-XXXXXXXXXX)
//   CLARITY_ID: clarity.microsoft.com > Settings > Overview > Project ID (looks like abcd1234ef)
// Note: if you add visitors from the EU/UK later, put a consent banner in front of this.
(() => {
  const GA_ID = '';
  const CLARITY_ID = '';

  // Never track local previews
  if (/^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) return;

  if (GA_ID) {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  if (CLARITY_ID) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`;
    document.head.appendChild(s);
  }
})();
