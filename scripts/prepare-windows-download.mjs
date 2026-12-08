// Run with Node 18+; no packages or tokens required for a public release.
import { writeFile } from 'node:fs/promises';
const config = new URL('../js/download-config.js', import.meta.url);
const disabled = '// No verified Windows installer is currently available.\nwindow.IdoceruzaDownload = null;\n';
await writeFile(config, disabled);
const [repository, tag, assetName] = process.argv.slice(2);
if (repository === '--disable') { console.log('Windows-letöltés elrejtve.'); process.exit(0); }
if (!/^[\w.-]+\/[\w.-]+$/.test(repository || '') || !tag || !/^[\w.-]+\.(exe|msi)$/i.test(assetName || '')) {
  console.error('Használat: node scripts/prepare-windows-download.mjs TULAJDONOS/REPO v1.0.0 Idoceruza-Setup.exe\nElrejtés: node scripts/prepare-windows-download.mjs --disable'); process.exit(1);
}
try {
  const response = await fetch(`https://api.github.com/repos/${repository}/releases/tags/${encodeURIComponent(tag)}`, { headers: { Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(20000) });
  if (!response.ok) throw new Error(`Release lekérése: HTTP ${response.status}`);
  const release = await response.json();
  if (release.draft || release.prerelease || !release.published_at) throw new Error('Csak közzétett, stabil release használható.');
  const asset = release.assets?.find(a => a.name === assetName && a.state === 'uploaded' && a.size > 0);
  if (!asset) throw new Error('A telepítő nem található a release fájljai között.');
  const url = new URL(asset.browser_download_url);
  if (url.origin !== 'https://github.com' || !url.pathname.startsWith(`/${repository}/releases/download/`)) throw new Error('Váratlan letöltési cím.');
  const download = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(20000) });
  if (!download.ok) throw new Error(`A telepítő nem tölthető le: HTTP ${download.status}`);
  const record = { version: release.tag_name, url: url.href };
  await writeFile(config, `// Verified public GitHub Release installer. Re-run before publishing.\nwindow.IdoceruzaDownload = ${JSON.stringify(record, null, 2)};\n`);
  console.log('Ellenőrzött Windows-letöltés előkészítve. A weboldal újrapublikálása szükséges.');
} catch (error) { console.error(`${error.message}\nA letöltési gomb rejtve marad.`); process.exitCode = 1; }
