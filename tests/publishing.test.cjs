const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('both entry pages use existing relative files, also below a Pages project path', () => {
  for (const page of ['index.html', 'app.html']) {
    const html = fs.readFileSync(page, 'utf8');
    for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (ref.startsWith('#')) continue;
      assert.ok(!/^(?:[a-z]+:|\/)/i.test(ref), ref);
      assert.ok(fs.existsSync(ref.split('#')[0]), ref);
      assert.ok(new URL(ref, `https://example.invalid/idoceruza/${page}`).pathname.startsWith('/idoceruza/'));
    }
  }
  assert.ok(fs.existsSync('.nojekyll'));
});
function landing(config) {
  const elements = Object.fromEntries(['windows-download', 'windows-download-link', 'windows-version'].map(id => [id, { hidden: true }]));
  vm.runInNewContext(fs.readFileSync('js/landing.js','utf8'), {window:{IdoceruzaDownload:config}, URL, document:{getElementById:id=>elements[id]}});
  return elements;
}
test('download is hidden without a verified installer or with an invalid URL', () => {
  for (const value of [null, {}, {url:'javascript:alert(1)',version:'v1'}, {url:'https://example.invalid/installer.exe',version:'v1'}, {url:'https://github.com/user/repo/releases/latest',version:'v1'}]) {
    assert.equal(landing(value)['windows-download'].hidden, true);
  }
  const context = {window:{}}; vm.runInNewContext(fs.readFileSync('js/download-config.js','utf8'), context);
  assert.equal(context.window.IdoceruzaDownload,null);
});
test('verified version-specific release link enables download with text-only version label', () => {
  const url='https://github.com/example/idoceruza/releases/download/v1.0.0/Idoceruza-Setup.exe';
  const elements=landing({url,version:'v1.0.0'});
  assert.equal(elements['windows-download'].hidden,false);
  assert.equal(elements['windows-download-link'].href,url);
  assert.equal(elements['windows-version'].textContent,'Windows · v1.0.0');
});
async function prepare(release, available=true) {
  const writes=[]; const process={argv:['node','script','example/idoceruza','v1.0.0','Idoceruza-Setup.exe'],exitCode:0};
  let requests=0;
  const source=fs.readFileSync('scripts/prepare-windows-download.mjs','utf8').replace("import { writeFile } from 'node:fs/promises';",'').replace("new URL('../js/download-config.js', import.meta.url)","'download-config.js'");
  await vm.runInNewContext(`(async()=>{${source}})()`,{writeFile:async(path,text)=>writes.push(text),process,URL,AbortSignal,console:{log(){},error(){}},fetch:async()=>++requests===1?{ok:true,json:async()=>release}:{ok:available,status:404}});
  return {writes,code:process.exitCode};
}
const release={draft:false,prerelease:false,published_at:'2026-01-01',tag_name:'v1.0.0',assets:[{name:'Idoceruza-Setup.exe',state:'uploaded',size:1024,browser_download_url:'https://github.com/example/idoceruza/releases/download/v1.0.0/Idoceruza-Setup.exe'}]};
test('release preparation rejects missing, draft, prerelease and unreachable installer without exposing a link',async()=>{
  for(const [data,available] of [[{...release,assets:[]},true],[{...release,draft:true},true],[{...release,prerelease:true},true],[release,false]]) {
    const result=await prepare(data,available);assert.equal(result.code,1);assert.equal(result.writes.length,1);assert.match(result.writes[0],/IdoceruzaDownload = null/);
  }
});
test('release preparation writes a link only after metadata and asset availability checks',async()=>{
  const result=await prepare(release);assert.equal(result.code,0);assert.equal(result.writes.length,2);assert.match(result.writes[1],/releases\/download\/v1.0.0\/Idoceruza-Setup.exe/);
});
