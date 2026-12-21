import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
export const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const xml=escape;
const date=value=>value instanceof Date?value.toISOString().slice(0,10):String(value||'');
export function checkIllustration(project,siteUrl){
 if(!project.illustration)return;
 const url=new URL(project.illustration,new URL('/tinkerings/',siteUrl));
 if(url.origin!==new URL(siteUrl).origin){
  throw Error(`Use a local illustration for ${project.id}: ${project.illustration}`);
 }
 const file=path.join('public',decodeURIComponent(url.pathname));
 if(!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){
  throw Error(`Missing illustration for ${project.id}: ${project.illustration}`);
 }
}
export function articleMarkdown(post,site){
 const example=post.example||post.tea;
 const body=post.body.trim().replace(/<!-- (energy|tea)-example -->/,()=>
  ['## '+example.title,example.caption,example.fallback].join('\n\n')
 ).replaceAll('](/',']('+site.url+'/');
 const chapter=post.tea ? site.blendid.title+' · '+post.tea.chapter+'\n\n' : '';
 return `# ${post.title}\n\n[${site.fullName}](${site.url}/about/) · ${post.date} · [Original article](${site.url+post.slug})\n\n${chapter}${body}\n`;
}
export function readContent(drafts=false){
 const site=matter(fs.readFileSync('content/site.md','utf8')).data;
 const read=dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.md')&&!f.startsWith('_')).map(f=>{
  const p=matter(fs.readFileSync(path.join(dir,f),'utf8'));
  return {...p.data,body:p.content,updated:date(p.data.updated),date:date(p.data.date),id:path.basename(f,'.md')};
 });
 const pages=read('content/pages');
 const projects=read('content/tinkerings');
 for(const project of projects){
  checkIllustration(project,site.url);
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id)||['main','new-window','project-list','tyre'].includes(project.id)||!project.name||!project.title||!project.body.trim())throw Error('Invalid project: '+project.id);
 }
 projects.sort((a,b)=>(a.order??Infinity)-(b.order??Infinity)||a.id.localeCompare(b.id));
 pages.find(page=>page.slug==='/tinkerings/').projects=projects;
 const all=read('content/blog').map(p=>({...p,article:true,slug:'/blog/'+p.slug+'/'}));
 for(const post of all){
  if(post.tea && (drafts||post.published)){
   const chapter=site.blendid.position.replace('{number}',post.tea.number).replace('{total}',site.blendid.chapters.length);
   post.tea={...post.tea,chapter,views:post.tea.views.map(name=>fs.readFileSync('content/blog/_blendid-'+name+'.md','utf8'))};
  }
 }
 const slugs=new Set();
 for(const p of [...pages,...all]){
  if(!/^\/(?:[a-z0-9-]+\/)*$/.test(p.slug)||slugs.has(p.slug))throw Error('Invalid or duplicate slug: '+p.slug);
  slugs.add(p.slug);
  if(p.article&&p.published)p.markdownPath=p.slug.slice(0,-1)+'.md';
  if(!p.title||!p.description||!/^\d{4}-\d{2}-\d{2}$/.test(p.updated)||Number.isNaN(Date.parse(p.updated)))throw Error('Missing or invalid metadata: '+p.slug);
  if(p.article&&typeof p.published!=='boolean')throw Error('Article needs boolean published: '+p.slug);
  if(p.article&&p.published&&(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||Number.isNaN(Date.parse(p.date))||p.date>new Date().toISOString().slice(0,10)))throw Error('Published article needs a real publication date: '+p.slug);
 }
 return {site,pages,posts:all.filter(p=>drafts||p.published).sort((a,b)=>b.date.localeCompare(a.date)||a.slug.localeCompare(b.slug))};
}
export function sitemap(data){return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...data.pages,...data.posts.filter(p=>p.published)].map(p=>`<url><loc>${xml(data.site.url+p.slug)}</loc><lastmod>${p.updated}</lastmod></url>`).join('')}</urlset>`;}
export function rss(data){return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(data.site.name)} — ${xml(data.site.nav[1].label)}</title><link>${data.site.url}/blog/</link><description>${xml(data.site.writingLead)}</description><language>en</language>${data.posts.filter(p=>p.published).map(p=>`<item><title>${xml(p.title)}</title><link>${data.site.url+p.slug}</link><guid>${data.site.url+p.slug}</guid><description>${xml(p.description)}</description><pubDate>${new Date(p.date+'T00:00:00Z').toUTCString()}</pubDate></item>`).join('')}</channel></rss>`;}
