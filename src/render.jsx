import { renderToString, NoHydration } from 'solid-js/web';
import { escape } from './site.mjs';
import { Site } from './Site.jsx';

export function renderPage(page,data,assets={js:'/src/main.jsx'},preview=false){
 const s=data.site,e=escape,about=page.slug==='/about/';
 const noindex=preview||page.notFound||page.article&&!page.published;
 const href=s.url+page.slug;
 const person={'@type':'Person','@id':s.url+'/#person',name:s.fullName,url:s.url,email:s.email,telephone:s.phone,image:s.url+'/images/portrait-800.webp',sameAs:s.socials.map(v=>v.href)};
 const graph=[person,{'@type':'WebSite','@id':s.url+'/#website',url:s.url,name:s.name,inLanguage:'en',author:{'@id':person['@id']}},{'@type':page.article&&page.published?'BlogPosting':about?'ProfilePage':'WebPage','@id':href+'#page',url:href,name:page.title,headline:page.title,description:page.description,inLanguage:'en',dateModified:page.updated+'T00:00:00Z',author:{'@id':person['@id']},...(about?{mainEntity:{'@id':person['@id']}}:{}),...(page.article&&page.published?{datePublished:page.date+'T00:00:00Z',image:s.url+'/images/share.png'}:{})}];
 const structured=JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
 const html=renderToString(()=><NoHydration><Site page={page} data={data}/></NoHydration>);
 // Chromium checks the destination's opt-in before external CSS can arrive.
 // The exact rule is pinned by its SHA-256 digest in netlify.toml.
 const transition='@media(prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}';
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${transition}</style><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(page.title)}</title><meta name="description" content="${e(page.description)}">${noindex?'<meta name="robots" content="noindex, nofollow">':''}<link rel="canonical" href="${e(href)}">${page.markdownPath?`<link rel="alternate" type="text/markdown" href="${e(page.markdownPath)}">`:''}<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="alternate" type="application/rss+xml" title="${e(s.name)} — ${e(s.nav[1].label)}" href="/feed.xml"><meta property="og:type" content="${page.article?'article':'website'}"><meta property="og:title" content="${e(page.title)}"><meta property="og:description" content="${e(page.description)}"><meta property="og:url" content="${e(href)}"><meta property="og:image" content="${s.url}/images/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${e(s.fullName)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${e(page.title)}"><meta name="twitter:description" content="${e(page.description)}"><meta name="twitter:image" content="${s.url}/images/share.png">${(assets.css||[]).map(css=>`<link rel="stylesheet" href="${css}">`).join('')}<script type="application/ld+json">${structured}</script></head><body>${html}<script type="module" src="${assets.js}"></script></body></html>`;
}
export function notFound(data,assets,preview=false){return renderPage({slug:'/404/',title:data.site.notFoundTitle+' — '+data.site.name,description:data.site.notFoundLead,updated:'2026-10-02',notFound:true},data,assets,preview);}
