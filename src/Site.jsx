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

function Chapters({series,chapters,page}){
 return <details class="chapters">
  <summary>
   <span>{series.title} · {page.tea.chapter}</span>
   <span>{series.contents}</span>
  </summary>
  <nav aria-label={series.title}>
   <ol>{chapters.map(({title,post},i)=>{
    const current=i+1===page.tea.number;
    const label=current?series.current:!post?series.upcoming:post.published?series.ready:series.preview;
    const row=<><span>{String(i+1).padStart(2,'0')}</span><span>{title}</span><small>{label}</small></>;
    return <li aria-current={current?'page':undefined}>
     {post&&!current?<a href={post.slug}>{row}</a>:<div>{row}</div>}
    </li>;
   })}</ol>
  </nav>
 </details>;
}

function Article({page,site,posts}){
 const chapters=page.tea && site.blendid.chapters.map((title,i)=>{
  const post=posts.find(p=>p.tea?.number===i+1);
  return {title:post?.title||title,post};
 });
 const previous=chapters?.[page.tea.number-2];
 const following=chapters?.[page.tea.number];
 const next=findPost(posts,page.next);
 const [before,after]=page.body.split(page.tea?'<!-- tea-example -->':'<!-- energy-example -->');
 return <article class="reader">
  {chapters && <Chapters series={site.blendid} chapters={chapters} page={page}/>}
  <h1>{page.title}</h1>
  <div class="byline">
   {page.mark && <Mark name={page.mark}/>}
   <a href="/about/">{site.fullName}</a>
   <time datetime={page.date || undefined}>{page.published?formatDate(page.date):site.draftLabel}</time>
   {page.published && page.updated!==page.date && <span>{site.updatedLabel} {formatDate(page.updated)}</span>}
  </div>
  {page.jump && <a class="jump" href={'#'+anchor(page.jump)}>↓ {page.jump}</a>}
  <Prose body={before}/>
  {page.tea && <figure class="blendid" data-tea aria-label={page.tea.title}>
   <div class="store-head">
    <div class="blendid-brand"><svg aria-hidden="true" width="32" height="32" viewBox="0 0 18 18">
        <path fill="#4FD1C5" d="M 0.423,0.425 H 17.554 V 17.57 H 0.423 Z" />
        <path fill="#ffffff" d="m 6.223,0.487 v 6.53 H 3.594 A 0.533,0.533 0 0 0 3.061,7.551 v 6.845 c 0,0.296 0.238,0.534 0.533,0.534 H 9.116 A 0.532,0.532 0 0 0 9.649,14.396 V 7.551 A 0.533,0.533 0 0 0 9.116,7.017 h -2.63 v -6.53 z m -1.2,7.436 h 2.65 c 0.201,-0.004 0.201,0.301 0,0.297 H 5.037 C 4.84,8.229 4.826,7.933 5.023,7.923 Z" />
    </svg>{page.tea.brand}</div>
    {page.tea.options && <div class="store-options" hidden>
     {page.tea.options.map((label,i)=><button type="button" aria-pressed={i===0}>{label}</button>)}
    </div>}
   </div>
   {page.tea.profile && <div class="tea-profile" hidden>
    <div class="store-options">
     {page.tea.profile.options.map((label,i)=><button type="button" aria-pressed={i===0} data-segment={page.tea.profile.segments[i]}>{label}</button>)}
    </div>
    <p>{page.tea.profile.label} · <strong aria-live="polite">{page.tea.profile.segments[0]}</strong></p>
    <label><input type="checkbox" checked/> {page.tea.profile.rule}</label>
    <p class="profile-order" role="status" data-active={page.tea.profile.active} data-inactive={page.tea.profile.inactive}>{page.tea.profile.inactive}</p>
   </div>}
   {page.tea.edit && <div class="flight-editor" hidden>
    <div class="store-options">
     <button type="button" data-promote>{page.tea.edit.move}</button>
     <button type="button" data-reset>{page.tea.edit.reset}</button>
    </div>
    <p>{page.tea.edit.first} · <strong aria-live="polite"></strong></p>
   </div>}
   <div class="store-views" aria-live="polite">
    {page.tea.views.map((view,i)=><div class="store-view" hidden={i!==0} innerHTML={view}/>)}
   </div>
   <figcaption>{page.tea.caption}<noscript> {page.tea.fallback}</noscript></figcaption>
  </figure>}
  {page.example && <section id="missing-reading" class="experiment">
   <h2>{page.example.title}</h2>
   <p>{page.example.caption}</p>
   <div data-example={JSON.stringify(page.example)}>
    <Reading copy={page.example} fallback/>
   </div>
  </section>}
  {after && <Prose body={after}/>}
  {page.markdownPath && <Ask path={page.markdownPath} site={site}/>}
  {chapters && <nav class="chapter-turn" aria-label={page.tea.chapter}>
   {previous?.post && <a href={previous.post.slug}><small>{site.blendid.previous}</small>{previous.title}</a>}
   {following && (following.post
    ? <a href={following.post.slug}><small>{site.blendid.next}</small>{following.title}</a>
    : <div><small>{site.blendid.next} · {site.blendid.upcoming}</small>{following.title}</div>)}
  </nav>}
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
