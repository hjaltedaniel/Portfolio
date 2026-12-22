import fs from 'node:fs';
import path from 'node:path';
import { readContent,sitemap,rss,articleMarkdown } from '../src/site.mjs';
import { renderPage,notFound } from '../output/ssr/render.js';
const data=readContent();
// Vite copies all public assets, including screenshots for unpublished chapters.
const backoffice='dist/blendid/backoffice';
for(const file of fs.readdirSync(backoffice)){
 if(!data.posts.some(post=>post.body.includes('/blendid/backoffice/'+file)))fs.unlinkSync(path.join(backoffice,file));
}
const preview=Boolean(process.env.CONTEXT&&process.env.CONTEXT!=='production');
const entry=JSON.parse(fs.readFileSync('dist/.vite/manifest.json','utf8'))['src/main.jsx'];
const assets={js:'/'+entry.file,css:entry.css.map(file=>'/'+file)};
for(const page of [...data.pages,...data.posts]){
 if(page.markdownPath)fs.writeFileSync('dist'+page.markdownPath,articleMarkdown(page,data.site));
 const dir=path.join('dist',page.slug);fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'index.html'),renderPage(page,data,assets,preview));
}
fs.writeFileSync('dist/404.html',notFound(data,assets,preview));
fs.writeFileSync('dist/sitemap.xml',sitemap(data));
fs.writeFileSync('dist/feed.xml',rss(data));
fs.writeFileSync('dist/robots.txt',preview?'User-agent: *\nDisallow: /\n':`User-agent: *\nAllow: /\nSitemap: ${data.site.url}/sitemap.xml\n`);
if(preview)fs.writeFileSync('dist/_headers','/*\n  X-Robots-Tag: noindex, nofollow\n');
fs.rmSync('dist/.vite',{recursive:true});
console.log(`Generated ${data.pages.length} pages and ${data.posts.length} published articles${preview?' (noindex preview)':''}.`);
