import { marked } from 'marked';
import { Reading } from './Reading.jsx';
import { ProjectArt } from './ProjectArt.jsx';
import { Mark, Portrait } from './Marks.jsx';

const anchor=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const renderer=new marked.Renderer();
renderer.heading=function({depth,text,tokens}){
 const id=anchor(text);
 return `<h${depth} id="${id}"><a href="#${id}">${this.parser.parseInline(tokens)}</a></h${depth}>`;
};
const formatDate=date=>new Date(date).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const findPost=(posts,slug)=>posts.find(post=>post.slug==='/blog/'+slug+'/');

const projectRenderer=new marked.Renderer();
projectRenderer.link=function(token){
 const link=marked.Renderer.prototype.link.call(this,token);
 return /^https?:\/\//i.test(token.href)
  ? link.replace('<a ', '<a target="_blank" rel="noopener noreferrer" aria-describedby="new-window" ')
  : link;
};

function Prose({body,external=false}){
 return <div class="prose" innerHTML={marked.parse(body,{renderer:external?projectRenderer:renderer})}/>;
}

function Entry({post,site,archive=false}){
 return <a class="entry" href={post.slug}>
  {archive ? <time datetime={post.date || undefined}>{post.published?formatDate(post.date):site.draftLabel}</time> : <Mark name={post.mark}/>}
  <span class="entry-title">{post.title}</span>
  <svg class="arrow" aria-hidden="true" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M1 12h28M19 2l10 10-10 10"/></svg>
 </a>;
}

function Home({page,site,posts}){
 return <>
  <section class="intro">
   <Portrait site={site}/>
   <h1>{page.heading}</h1>
   <p>
    <span class="grown-up">{page.opening} </span>
    <span data-takeover={JSON.stringify(page.takeover)}></span>
    <span class="grown-up" innerHTML={marked.parseInline(page.body.trim())}/>
   </p>
   <div id="rink"></div>
  </section>
  <section class="selection">
   <div class="bar"><h2>{page.writing}</h2><a href="/blog/">{page.archive}</a></div>
   {page.selected.map(slug=>findPost(posts,slug)).filter(Boolean).map(post=><Entry post={post}/>)}
  </section>
 </>;
}

function Writing({page,posts,site}){
 return <section class="archive">
  <div class="bar"><h1>{page.heading}</h1><a href="/feed.xml">{site.rssLabel}</a></div>
  {posts.map(post=><Entry post={post} site={site} archive/>)}
  {!posts.length && <><h2>{site.emptyHeading}</h2><p>{site.emptyLead}</p></>}
 </section>;
}

function Ask({path,site}){
 const copy=site.ask,prompt=copy.prompt.replace('{url}',site.url+path);
 const query=encodeURIComponent(prompt);
 return <div class="ask">
  <button hidden aria-haspopup="dialog" aria-controls="ask-ai">
   <svg width="26" height="24" viewBox="0 0 26 24" aria-hidden="true">
    <path d="M7 18Q2 17 2 10Q2 2 13 2T24 10Q24 19 13 18L6 22Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    {[8,13,18].map(x=><circle cx={x} cy="10" r="1.4" fill="currentColor"/>)}
   </svg>
   {copy.title}
  </button>
  <a href={path}>{copy.markdown}</a>
  <dialog id="ask-ai" aria-labelledby="ask-title">
   <section>
    <div class="bar"><h2 id="ask-title">{copy.title}</h2><button type="button">{copy.close}</button></div>
    <p>{copy.intro}</p>
    <blockquote>{prompt}</blockquote>
    <div class="ask-actions">
     <a target="_blank" rel="noopener noreferrer" href={'https://chatgpt.com/?q='+query}>ChatGPT ↗</a>
     <a target="_blank" rel="noopener noreferrer" href={'https://claude.ai/new?q='+query}>Claude ↗</a>
     <button data-copied={copy.copied} data-failed={copy.failed}>{copy.copy}</button>
    </div>
    <p role="status"></p>
   </section>
  </dialog>
 </div>;
}

function Article({page,site,posts}){
 const next=findPost(posts,page.next);
 const [before,after]=page.body.split('<!-- energy-example -->');
 return <article class="reader">
  <h1>{page.title}</h1>
  <div class="byline">
   {page.mark && <Mark name={page.mark}/>}
   <a href="/about/">{site.fullName}</a>
   <time datetime={page.date || undefined}>{page.published?formatDate(page.date):site.draftLabel}</time>
   {page.published && page.updated!==page.date && <span>{site.updatedLabel} {formatDate(page.updated)}</span>}
  </div>
  {page.jump && <a class="jump" href={'#'+anchor(page.jump)}>↓ {page.jump}</a>}
  <Prose body={before}/>
  {page.example && <section id="missing-reading" class="experiment">
   <h2>{page.example.title}</h2>
   <p>{page.example.caption}</p>
   <div data-example={JSON.stringify(page.example)}>
    <Reading copy={page.example} fallback/>
   </div>
  </section>}
  {after && <Prose body={after}/>}
  {page.markdownPath && <Ask path={page.markdownPath} site={site}/>}
  {next && <aside class="after">
   <div class="bar"><h2>{site.next}</h2><a href="/blog/">{site.nav[1].label}</a></div>
   <Entry post={next}/>
  </aside>}
 </article>;
}

function Tinkerings({page}){
 return <section class="tinkerings">
  <div class="tinker-intro">
   <div>
    <h1>{page.heading}<sup>{page.projects.length}</sup></h1>
    <Prose body={page.body} external/>
   </div>
   <div data-tools={JSON.stringify(page.controls)}></div>
  </div>
  <span id="new-window" hidden>{page.newWindow}</span>
  <nav class="collection" aria-label={page.picker}>
   {page.projects.map((project,i)=><a href={'#'+project.id}>
    <small>{String(i+1).padStart(2,'0')}</small>
    <ProjectArt project={project} number={i+1}/>
    <strong>{project.name}</strong>
    <span>{project.title}</span>
   </a>)}
  </nav>
  <div class="project-stories">
   {page.projects.map(project=><article id={project.id}>
    <h2>{project.title}</h2>
    {project.demo && <div data-demo={project.id} data-copy={JSON.stringify(project.demo)}></div>}
    <Prose body={project.body} external/>
   </article>)}
  </div>
 </section>;
}

function About({site,page}){
 return <article class="reader about">
  <Portrait site={site} large/>
  <h1>{page.heading}</h1>
  <Prose body={page.body}/>
 </article>;
}

export function Site({page,data}){
 const {site}=data;
 const home=page.slug==='/';
 const outbound=page.slug==='/tinkerings/'?{target:'_blank',rel:'noopener noreferrer','aria-describedby':'new-window'}:{};
 return <>
  <a class="skip" href="#main">{site.skip}</a>
  <header class="mast">
   {home ? <div class="place"><span data-clock=""></span>{site.location}</div> : <a class="brand" href="/">{site.name}</a>}
   <nav aria-label={site.navLabel}>{site.nav.map(item=><a href={item.href} aria-current={page.slug===item.href?'page':undefined}>{item.label}</a>)}</nav>
  </header>
  <main id="main">
   {page.notFound ? <section class="missing"><h1>{site.notFoundTitle}</h1><p>{site.notFoundLead}</p><a href="/">{site.backHome}</a></section>
    : home ? <Home page={page} {...data}/>
    : page.article ? <Article page={page} {...data}/>
    : page.slug==='/blog/' ? <Writing page={page} {...data}/>
    : page.slug==='/tinkerings/' ? <Tinkerings page={page}/>
    : <About page={page} site={site}/>}
  </main>
  <footer>
   <div><a href={'mailto:'+site.email}>{site.email}</a><a href={'tel:'+site.phoneLink}>{site.phone}</a></div>
   <div>{site.socials.map(s=><a href={s.href} {...outbound}>{s.label}</a>)}<a href="/feed.xml">{site.rssLabel}</a></div>
  </footer>
 </>;
}
