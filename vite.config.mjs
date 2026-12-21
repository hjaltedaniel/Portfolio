import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import { readContent,articleMarkdown } from './src/site.mjs';
export default defineConfig(({isSsrBuild})=>({
 build:isSsrBuild ? {copyPublicDir:false} : {manifest:true,rollupOptions:{input:'src/main.jsx'}},
 server:{host:'127.0.0.1',port:5176,strictPort:true},
 plugins:[solid({ssr:true,hot:false}),{name:'markdown-pages',
 configurePreviewServer(server){
  // Resolve generated directories before Vite falls back to the homepage.
  server.middlewares.use((req,res,next)=>{
   const {pathname,search}=new URL(req.url,'http://localhost');
   if(!/^(\/[a-z0-9-]+)+$/.test(pathname) || !existsSync('dist'+pathname+'/index.html'))return next();
   res.writeHead(302,{Location:pathname+'/'+search});
   res.end();
  });
 },
 configureServer(server){
  server.watcher.add('content');
  server.watcher.on('change',file=>{if(file.includes('/content/'))server.ws.send({type:'full-reload'});});
  server.middlewares.use(async(req,res,next)=>{
   const pathname=new URL(req.url,'http://localhost').pathname;
   if(/^\/blog\/[a-z0-9-]+\.md$/.test(pathname)){
    const data=readContent(),post=data.posts.find(p=>p.markdownPath===pathname);
    if(!post)return res.writeHead(404).end();
    res.setHeader('Content-Type','text/markdown; charset=utf-8');
    return res.end(articleMarkdown(post,data.site));
   }
   if(/\.[a-z0-9]+$/i.test(pathname)||pathname.startsWith('/@')||pathname.startsWith('/src/')||pathname.startsWith('/node_modules/'))return next();
   try{
    const {renderPage,notFound}=await server.ssrLoadModule('/src/render.jsx');
    const data=readContent(true);const slug=pathname.endsWith('/')?pathname:pathname+'/';const page=[...data.pages,...data.posts].find(p=>p.slug===slug);res.statusCode=page?200:404;res.setHeader('Content-Type','text/html; charset=utf-8');res.end(await server.transformIndexHtml(req.url,page?renderPage(page,data):notFound(data)));}catch(error){next(error);}
  });
 }}]
}));
