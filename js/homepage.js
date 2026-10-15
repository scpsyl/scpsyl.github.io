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
