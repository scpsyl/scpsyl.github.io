(() => {
  const viewport = document.querySelector('.news-scroll');
  const news = viewport?.querySelector('.news');
  if (!news) return;

  const visibleCount = 10;
  const updateHeight = () => {
    const descriptions = news.querySelectorAll(':scope > dd');
    const scrollable = descriptions.length > visibleCount;
    viewport.classList.toggle('is-scrollable', scrollable);

    if (!scrollable) {
      viewport.style.removeProperty('max-height');
      viewport.removeAttribute('tabindex');
      viewport.removeAttribute('role');
      return;
    }

    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    const lastDescription = descriptions[visibleCount - 1];
    const lastDate = lastDescription.previousElementSibling;
    // Measure complete entries so wrapped text still counts as one news item.
    const bottom = Math.max(
      lastDescription.getBoundingClientRect().bottom,
      lastDate.getBoundingClientRect().bottom
    );
    viewport.style.maxHeight = `${Math.ceil(bottom - news.getBoundingClientRect().top)}px`;
  };

  updateHeight();
  new ResizeObserver(updateHeight).observe(news);
  document.fonts.ready.then(updateHeight);
})();

(() => {
  const section = document.querySelector('.visit-map');
  const container = section?.querySelector('.visit-map-content');
  // Keep local previews and the github.io mirror out of the existing counter.
  if (!container || !['hansf.me', 'www.hansf.me'].includes(location.hostname)) return;
  if (document.getElementById('mapmyvisitors')) return;

  section.hidden = false;
  section.classList.add('is-loading');

  const observer = new MutationObserver(() => {
    const count = container.querySelector('.mapmyvisitors-visitors');
    const map = container.querySelector('.mapmyvisitors-map svg');
    if (!map || !/\d/.test(count?.textContent ?? '')) return;

    clearTimeout(timeout);
    observer.disconnect();
    section.classList.remove('is-loading');
    container.querySelector('.visit-map-status')?.remove();

    // The provider owns both the displayed count and its statistics link.
    const link = container.querySelector('#mapmyvisitors-widget');
    if (link) {
      const url = new URL(link.href);
      if (url.hostname === 'mapmyvisitors.com') {
        url.protocol = 'https:';
        link.href = url.href;
      }
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Visitor map and pageviews — open MapMyVisitors statistics');
    }
  });

  const hideUnavailableMap = () => {
    clearTimeout(timeout);
    observer.disconnect();
    section.hidden = true;
  };
  const timeout = setTimeout(hideUnavailableMap, 10000);
  observer.observe(container, { childList: true, subtree: true, characterData: true });

  // Load once on page entry, not on scroll: the widget also records the visit.
  // t=tt selects the provider's total counter; do not fetch a second tracking URL.
  const script = document.createElement('script');
  script.id = 'mapmyvisitors';
  script.src = container.dataset.widgetSrc;
  script.async = true;
  script.onerror = hideUnavailableMap;
  container.appendChild(script);
})();
