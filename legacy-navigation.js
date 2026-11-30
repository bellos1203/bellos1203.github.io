// Let the browser open the standalone homepage and publications from older VuePress pages.
document.addEventListener('click', event => {
  const link = event.target.closest?.('a[href]');
  if (link?.origin === location.origin &&
      ['/', '/index.html', '/publications', '/publications/', '/publications/index.html', '/publications.html'].includes(link.pathname)) {
    event.stopPropagation();
  }
}, true);
