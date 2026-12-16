import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { readContent,sitemap,rss } from '../src/site.mjs';
import { renderPage } from '../output/ssr/render.js';
const data=readContent();
test('production excludes drafts from all distribution surfaces',()=>{
 const drafts=readContent(true).posts.filter(p=>!p.published);assert.ok(drafts.length > 0);assert.ok(data.posts.every(p=>p.published));
 for(const draft of drafts){assert.ok(!fs.existsSync('dist'+draft.slug+'index.html'));assert.ok(!sitemap(data).includes(draft.slug));assert.ok(!rss(data).includes(draft.slug));for(const page of data.pages)assert.ok(!renderPage(page,data).includes(draft.slug));}
 assert.doesNotMatch(rss({...data,posts:drafts}),/<item>/);
});
test('published articles have dates, author, canonical and feed entries; drafts are noindex',()=>{
 const draft=readContent(true).posts.find(p=>!p.published);assert.match(renderPage(draft,data),/noindex, nofollow/);
 const article={...draft,published:true,date:'2026-10-02'};const html=renderPage(article,{...data,posts:[article]});
 assert.match(html,/BlogPosting/);assert.match(html,/2026-10-02T00:00:00Z/);assert.match(html,/Hjalte Daniel Retz Johansson/);assert.match(rss({...data,posts:[article]}),/<item>/);assert.ok(sitemap({...data,posts:[article]}).includes(article.slug));
});
test('public pages have metadata, correct contacts and valid internal links',()=>{
 for(const page of data.pages){
  const html=fs.readFileSync('dist'+page.slug+'index.html','utf8');
  assert.match(html,/<html lang="en">/);assert.ok(html.includes('href="https://hjaltedaniel.io'+page.slug+'"'));assert.match(html,/og:image/);assert.match(html,/mailto:hej@hjaltedaniel.io/);assert.match(html,/tel:\+4521267851/);
  for(const match of html.matchAll(/href="(\/[^"#?]*)/g)){const href=match[1];assert.ok(fs.existsSync('dist'+href+(href.endsWith('/')?'index.html':'')),page.slug+' → '+href);}
  assert.doesNotMatch(html,/umbraco\.io|Overtal|vue|fontawesome/i);
 }
 assert.ok(fs.existsSync('dist/404.html'));assert.match(fs.readFileSync('dist/404.html','utf8'),/noindex/);
});
test('schema safely encodes editorial text and uses the actual personal identity',()=>{
 const page={...data.pages[0],description:'</script><script>bad</script>'};const html=renderPage(page,data);const raw=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];const graph=JSON.parse(raw)['@graph'];
 assert.equal(graph[2].description,page.description);assert.doesNotMatch(raw,/<script/);assert.equal(graph[0].name,data.site.fullName);assert.deepEqual(graph[0].sameAs,data.site.socials.map(v=>v.href));assert.ok(!graph[0].address);
});
test('preview pages are noindex while production pages remain indexable',()=>{
 for(const page of data.pages){assert.match(renderPage(page,data,{},true),/noindex, nofollow/);assert.doesNotMatch(renderPage(page,data),/noindex/);}
});
test('responsive portrait source and all formats are available without private PDFs',()=>{
 assert.ok(fs.existsSync('public/portrait.png'));
 for(const width of [480,800,1086])for(const format of ['avif','webp'])assert.ok(fs.statSync(`dist/images/portrait-${width}.${format}`).size>0);
 assert.ok(fs.existsSync('dist/images/share.png'));
 const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(f=>f.isDirectory()?walk(dir+'/'+f.name):[dir+'/'+f.name]);assert.ok(walk('dist').every(f=>!f.endsWith('.pdf')));
});

test('Solid renders selected essays, the complete index and linked article journeys as HTML',()=>{
 const home=fs.readFileSync('dist/index.html','utf8');
 const index=fs.readFileSync('dist/blog/index.html','utf8');
 assert.doesNotMatch(home,/menu-toggle/);
 const selected=data.pages.find(page=>page.slug==='/').selected;
 assert.deepEqual([...home.matchAll(/class="entry" href="([^"]+)"/g)].map(m=>m[1]),selected.map(slug=>'/blog/'+slug+'/'));
 assert.deepEqual([...index.matchAll(/class="entry" href="([^"]+)"/g)].map(m=>m[1]),data.posts.map(p=>p.slug));
 for(const post of data.posts){
  const html=fs.readFileSync('dist'+post.slug+'index.html','utf8');
  assert.ok(html.includes('href="/about/">'+data.site.fullName));
  if(post.next)assert.ok(html.includes('href="/blog/'+post.next+'/"'));
  for(const [,href] of html.matchAll(/href="([/#][^"]*)"/g)){
   if(href.startsWith('#'))assert.ok(html.includes('id="'+href.slice(1)+'"'),href);
   else assert.ok(fs.existsSync('dist'+href+(href.endsWith('/')?'index.html':'')),href);
  }
  assert.ok(rss(data).includes(post.slug));
  assert.ok(sitemap(data).includes(post.slug));
 }
});

test('tinkerings have accessible stories and links before the demos load',()=>{
 const html=fs.readFileSync('dist/tinkerings/index.html','utf8');
 assert.match(html,/href="\/tinkerings\/" aria-current="page"/);
 for(const project of data.pages.find(p=>p.slug==='/tinkerings/').projects){
  assert.ok(html.includes('href="#'+project.id+'"'));
  assert.ok(html.includes('<article id="'+project.id+'"'));
  if(project.demo)assert.ok(html.includes('data-demo="'+project.id+'"'));
  const article=html.split('<article id="'+project.id+'"')[1].split('</article>')[0];
  assert.ok(article.includes('<h2>'+project.title+'</h2>'));
  if(project.demo)assert.ok(article.indexOf('<h2>')<article.indexOf('data-demo='));
  for(const [url] of project.body.matchAll(/https:\/\/[^)]+/g))assert.ok(article.includes('href="'+url+'"'));
 }
});

test('a larger collection supports Markdown-only projects and new windows for external links',()=>{
 const page=data.pages.find(p=>p.slug==='/tinkerings/');
 const extra=Array.from({length:20},(_,i)=>({id:'extra-'+i,name:'Project '+i,title:'Question '+i,body:'[Open](https://example.org/) [Read](/blog/)'}));
 const html=renderPage({...page,projects:[...page.projects,...extra]},data);
 const total=page.projects.length+extra.length;
 assert.equal([...html.matchAll(/<svg class="plate"/g)].length,total);
 assert.ok(html.replace(/<!--.*?-->/g,'').includes('<sup>'+total+'</sup>'));
 const illustrated={...extra[0],illustration:'/illustrations/example.svg'};
 const custom=renderPage({...page,projects:[illustrated]},data);
 assert.match(custom,/<img class="plate"[^>]*src="\/illustrations\/example.svg"/);
 for(const item of extra){
  assert.ok(html.includes('href="#'+item.id+'"'));
  assert.ok(html.includes('<article id="'+item.id+'"'));
  assert.ok(!html.includes('data-demo="'+item.id+'"'));
 }
 for(const [tag] of html.matchAll(/<a [^>]*href="[^"]+"[^>]*>/g)){
  if(tag.includes('href="https://')){
   assert.match(tag,/target="_blank"/);
   assert.match(tag,/rel="noopener noreferrer"/);
  }else assert.doesNotMatch(tag,/target="_blank"/);
 }
});

test('energy example explains the missing data even without a script',()=>{
 const html=fs.readFileSync('dist/blog/my-energy-data/index.html','utf8');
 assert.match(html,/id="missing-reading"/);
 assert.match(html,/<svg class="plot *"/);
 assert.match(html.replace(/<[^>]*>/g,''),/We don’t know that consumption fell/);
 assert.doesNotMatch(html,/<!-- energy-example -->/);
});

test('the early transition rule matches the Netlify style policy',()=>{
 const html=fs.readFileSync('dist/index.html','utf8');
 const rule=html.match(/<style>(.*?)<\/style>/)[1];
 const digest=createHash('sha256').update(rule).digest('base64');
 assert.ok(fs.readFileSync('netlify.toml','utf8').includes("'sha256-"+digest+"'"));
});

test('the childhood view is optional and confined to Home',()=>{
 const home=fs.readFileSync('dist/index.html','utf8');
 const page=data.pages.find(p=>p.slug==='/');
 const text=home.replace(/<[^>]*>/g,'');
 assert.ok(text.includes(page.opening+' Today I work at Relewise on how people find products.'));
 assert.match(home,/href="\/tinkerings\/#weights">an app for one<\/a>/);
 assert.match(home,/href="\/blog\/rule-based-and-discovery-based-personalization\/">how people find products<\/a>/);
 assert.equal(page.takeover.chapters.length,3);
 for(const {place,story,action} of page.takeover.chapters){
  assert.ok(place && story && action);
  assert.ok(!text.includes(story));
 }
 assert.doesNotMatch(home,/<button\b/);
 assert.match(home,/id="takeover" data-copy=/);
 for(const other of [...data.pages,...data.posts].filter(p=>p.slug!=='/')){
  assert.doesNotMatch(fs.readFileSync('dist'+other.slug+'index.html','utf8'),/id="takeover"/);
 }
});
