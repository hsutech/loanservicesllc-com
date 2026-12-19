import { readFileSync as read, existsSync, readdirSync, statSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import vm from 'node:vm';
import worker from '../dist/_worker.js';
const pages = readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html'));
const domain='https://loanservicesllc.com';
const assets = { ASSETS: { fetch: request => request } };
for (const protocol of ['http:', 'https:']) {
  for (const path of ['/', '/apply/?zip=02108&subid=loanservicesllc&x_clickid=A%2BB', '/blog/', '/assets/coast.css?v=4', '//example.org/']) {
    const response = await worker.fetch(new Request(protocol+'//www.loanservicesllc.com'+path), assets);
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('location'), domain+path);
  }
}
for (const origin of [domain, 'https://loanservicesllc-com.pages.dev']) {
  const request = new Request(origin+'/blog/');
  assert.equal(await worker.fetch(request, assets), request);
}
console.log('Verified www redirects, path and query preservation, and static asset forwarding.');
for (const page of pages) {
  const html = read('dist/'+page,'utf8');
  assert.doesNotMatch(html, /zero[ -]?parallel/i, page);
  if (html.includes('data-zip')) assert(html.includes('href="/privacy-policy/#zip"'), page);
  assert(!/epcvip|\bFCS\b|engine-latest|<dialog/i.test(html),page);
  for(const selector of [/<h1[ >]/g,/<main[ >]/g,/<title>/g,/rel="canonical"/g,/src="\/assets\/coast.js"/g]){
    assert.equal((html.match(selector)||[]).length,1,page+' '+selector);
  }
  for(const [,json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(json);
  for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const dest = new URL(href,domain+'/'+page);
    if(dest.origin!==domain) continue;
    let target='dist'+dest.pathname;
    assert(existsSync(target),page+' → '+href);
    if(statSync(target).isDirectory())target+='/index.html';
    assert(existsSync(target),page+' → '+href);
    if(dest.hash && target.endsWith('.html'))assert(read(target,'utf8').includes('id="'+dest.hash.slice(1)+'"'),page+' → '+href);
  }
}
const code=read('dist/assets/coast.js','utf8');
const embed=read('dist/assets/request.js','utf8');
const home=read('dist/index.html','utf8');
const apply=read('dist/apply/index.html','utf8');
for (const html of [home,apply]) {
  assert.match(html,/action="\/apply\/" method="get"/);
  assert.match(html,/name="zip"/);
  assert.match(html,/name="subid" value="loanservicesllc"/);
}
assert(!home.includes('request.js'));
assert(apply.includes('/assets/request.js'));
for(const alias of ['clickid','ClickID','x_clickid',null]){
  const fields=[],link={href:domain+'/#ls-zip'};
  const dom={addEventListener(){},createElement:()=>({}),querySelector:()=>({}),
    querySelectorAll:s=>s.includes('href')?[link]:[{append:field=>fields.push(field)}]};
  const location={origin:domain,href:domain+'/?subid=wrong&aid=999'+(alias?'&'+alias+'=demo':'')};
  vm.runInNewContext(code,{document:dom,location,URL});
  assert.equal(fields.length,alias?1:0);
  assert.equal(fields[0]?.value,alias?'demo':undefined);
  assert.equal(new URL(link.href).searchParams.get('x_clickid'),alias?'demo':null);
  for(const zip of ['', '123', 'abcd5','33480','02108']) {
    const scripts=[],el={},events={};
    const document={getElementById:name=>el[name]??={hidden:true},querySelector:()=>({}),
      addEventListener:(key,fn)=>events[key]=fn,write:s=>scripts.push(s)};
    const testURL={href:domain+'/apply/?zip='+zip+'&subid=BAD&aid=444&email=test'+(alias?'&'+alias+'=demo':'')};
    vm.runInNewContext(embed,{document,location:testURL,URL,setTimeout(){},clearTimeout(){},
      MutationObserver:class {observe(){} disconnect(){}},history:{replaceState(a,b,u){testURL.href=u.href}}});
    if(!/^\d{5}$/.test(zip)){assert.equal(scripts.length,0);continue}
    assert.equal(scripts.length,1);
    assert.match(scripts[0],/https:\/\/cdn101\.zeroparallel\.com\/form\/run\.php\?p=[a-zA-Z0-9]+"/);
    const params=new URL(testURL.href).searchParams;
    assert.equal(params.get('subid'),'loanservicesllc');
    assert.equal(params.get('zip'),zip);
    assert.equal(params.get('x_clickid'),alias?'demo':null);
    assert.equal(params.size,alias?3:2);
    events.error({target:{id:'ls-zero'}});
    assert.equal(el['ls-error'].hidden,false);
  }
}
console.log(pages.length+' pages, links, metadata, ZIP validation, local attribution, provider embed and error handling passed.');
const disclosure=read('src/_includes/disclosures.njk','utf8').trim();
for(const page of pages) {
  const html=read('dist/'+page,'utf8');
  assert(html.includes(disclosure), 'Incomplete disclosures on '+page);
  assert(!html.includes('Lending Buddies'), 'Old brand name on '+page);
  if (page.startsWith('blog/') || page === 'index.html' || page === 'apply/index.html') {
    assert.equal(html.match(/id="ls-zip"/g)?.length,1,page);
    assert(html.includes('name="subid" value="loanservicesllc"'),page);
    assert(html.includes('What is your ZIP code?'),page);
  }
}
for(const file of ['porch','reading','review']){
  assert(home.includes('/assets/'+file+'.webp'));
  assert.equal(read('dist/assets/'+file+'.webp').toString('ascii',8,12),'WEBP');
}
console.log('Verified all disclosure blocks, ZIP entry points and three local WebP photos.');
