(() => {
  const art = document.getElementById('landing-pencils');
  if (art) art.innerHTML = [0, 0, 0, 1, 1, 2].map(i => `<span>${IdoceruzaPencil.svg(i)}</span>`).join('');
  'use strict';
  const release = window.IdoceruzaDownload;
  if (!release || typeof release.url !== 'string' || typeof release.version !== 'string') return;
  try {
    const url = new URL(release.url);
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password || !/^\/[^/]+\/[^/]+\/releases\/download\/[^/]+\/[^/]+\.(exe|msi)$/i.test(url.pathname)) return;
    const link = document.getElementById('windows-download-link');
    link.href = url.href;
    document.getElementById('windows-version').textContent = `Windows · ${release.version}`;
    document.getElementById('windows-download').hidden = false;
  } catch { /* Invalid or absent release information keeps the download hidden. */ }
})();
