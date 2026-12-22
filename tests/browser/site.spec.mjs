import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {marked} from 'marked';
import {readContent} from '../../src/site.mjs';
import {renderPage} from '../../output/ssr/render.js';

const data=readContent();
const collection=data.pages.find(p=>p.slug==='/tinkerings/');

// Render test pages with the production client bundle.
async function usePage(page,content,site){
 const html=fs.readFileSync('dist/tinkerings/index.html','utf8');
 const assets={
  js:html.match(/<script type="module" src="([^"]+)"/)[1],
  css:[...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m=>m[1])
 };
 const body=renderPage(content,site,assets);
 await page.route('**'+content.slug,route=>route.fulfill({contentType:'text/html',body}));
}

function useProjects(page,projects){
 return usePage(page,{...collection,projects},data);
}

const map={id:'bike-map',name:'Bike map',title:'Rain & shine?',illustration:'/favicon.svg',
 body:'A trailer route. [Read more](https://example.org/?a=b&c=d)'};

test('both shots, replay and Escape keep writing accessible',async({page})=>{
 await page.goto('/');
 const toggle=page.getByRole('button',{name:/eight-year-old/});
 await toggle.click();
 for(const [place,action] of [['Odense','Shoot'],['Charlotte','Shoot again'],['Carolina','Replay']]){
  await expect(page.locator('.memories [aria-hidden=false]')).toContainText(place);
  await expect(page.getByRole('link',{name:'All writing'})).toBeVisible();
  await page.getByRole('button',{name:action,exact:true}).click();
 }
 await expect(page.locator('.memories [aria-hidden=false]')).toContainText('Odense');
 await page.keyboard.press('Escape');
 await expect(toggle).toBeFocused();
 await expect(page.locator('#rink button')).toHaveCount(0);
});

test('energy example can restore the missing reading',async({page})=>{
 await page.goto('/blog/my-energy-data/');
 const example=page.locator('[data-example]');
 await example.getByRole('button',{name:/Assume/}).click();
 await expect(example.locator('.result')).toContainText('33%');
 await example.getByRole('button',{name:/gap again/}).click();
 await expect(example.locator('.result')).toContainText('total is unknown');
});

test('homepage deep link opens a usable log and closes to the gallery',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:'an app for one'}).click();
 const dialog=page.getByRole('dialog',{name:'Squat log'});
 await dialog.getByRole('button',{name:'Add 2 kg'}).click();
 await dialog.getByRole('button',{name:'Log session'}).click();
 await expect(dialog.locator('.logged')).toContainText('18 kg');
 await expect(dialog.getByRole('link',{name:/Open Rytme/})).toHaveAttribute('target','_blank');
 await page.keyboard.press('Escape');
 await expect(page).toHaveURL('/tinkerings/');
 await expect(dialog).toBeHidden();
});

for(const count of [5,24]){
 test(`list stacks all ${count} projects and switches back to gallery`,async({page})=>{
  const extra=Array.from({length:count-1},(_,i)=>({id:'extra-'+i,name:'Project '+i,title:'Question '+i,body:'Story'}));
  await useProjects(page,[map,...extra]);
  await page.goto('/tinkerings/');
  await page.getByRole('button',{name:'List',exact:true}).click();
  const links=page.locator('.collection a');
  await expect(links).toHaveCount(count);
  await expect.poll(()=>links.evaluateAll(items=>items.every((a,i)=>
   a.scrollWidth<=a.clientWidth+1 && (!i || a.getBoundingClientRect().top>=items[i-1].getBoundingClientRect().bottom)
  ))).toBe(true);
  await page.getByRole('button',{name:'Gallery',exact:true}).click();
  expect(await links.evaluateAll(items=>items[0].offsetTop===items[1].offsetTop)).toBe(true);
 });
}

test('project IDs stay separate from home mounts and Markdown survives escaping',async({page})=>{
 await useProjects(page,[{...map,id:'clock'},{...map,id:'takeover'}]);
 await page.goto('/tinkerings/#clock');
 await expect(page.getByRole('dialog')).toBeVisible();
 await expect(page.locator('dialog header img.plate')).toHaveJSProperty('complete',true);
 expect(await page.locator('dialog header img.plate').evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
 await expect(page.locator('#clock time')).toHaveCount(0);
 await expect(page.locator('#clock h2')).toHaveText(map.title);
 await expect(page.locator('#clock a')).toHaveAttribute('href','https://example.org/?a=b&c=d');
 await page.keyboard.press('ArrowRight');
 await expect(page.locator('#takeover h2')).toBeVisible();
});

test('Village opens from directory links and encoded fragments',async({page})=>{
 for(const path of ['/tinkerings#village','/tinkerings/#%76illage','/tinkerings/#village']){
  await page.goto(path);
  await expect(page.locator('dialog #village .membership')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
 }
});

for(const extension of ['js','css']){
 test(`a failed demo ${extension} keeps the story usable across visits`,async({page})=>{
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await useProjects(page,['village','weights'].map(id=>collection.projects.find(p=>p.id===id)));
  await page.route(`**/assets/Log-*.${extension}`,route=>route.abort());
  await page.goto('/tinkerings/#village');
  await page.locator('.renewal button:visible').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#weights .prose')).toBeVisible();
  await expect(page.locator('#weights [data-demo]')).toHaveCount(0);
  await expect(page.locator('dialog :focus')).toHaveCount(1);
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#village .membership')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#weights .prose')).toBeVisible();
  await expect(page.locator('#weights [data-demo]')).toHaveCount(0);
  expect(await page.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth)).toBe(true);
  await page.unroute(`**/assets/Log-*.${extension}`);
  await page.reload();
  await expect(page.locator('#weights .squat')).toBeVisible();
  expect(errors).toEqual([]);
 });
}

test('skip to content does not refocus a previously dismissed project',async({page})=>{
 await page.goto('/tinkerings/');
 const link=page.locator('.collection a[href="#village"][aria-haspopup]');
 await link.click();
 await page.keyboard.press('Escape');
 await expect(link).toBeFocused();
 await page.locator('.skip').focus();
 await page.evaluate(()=>{
  window.skipNavigation=new Promise(resolve=>window.addEventListener('hashchange',()=>resolve(),{once:true}));
 });
 await page.keyboard.press('Enter');
 await page.evaluate(()=>window.skipNavigation);
 await expect(page).toHaveURL(/#main$/);
 await expect(link).not.toBeFocused();
 await page.keyboard.press('Tab');
 await expect(page.getByRole('searchbox')).toBeFocused();
});

test('search finds story terms and keeps navigation in scope',async({page})=>{
 await useProjects(page,[map,{id:'book',name:'Reading',title:'What next?',body:'A book'},
  {id:'film',name:'Film',title:'A trailer',body:'A short film'}]);
 await page.goto('/tinkerings/');
 const search=page.getByRole('searchbox');
 const matches=page.locator('.collection a:visible');
 await search.fill('no-such-project');
 await page.getByRole('button',{name:'Clear search'}).click();
 await page.getByRole('button',{name:'List',exact:true}).click();
 await search.fill('trailer');
 await expect(matches).toHaveCount(2);
 await matches.first().click();
 await page.keyboard.press('ArrowRight');
 await expect(page).toHaveURL(/#film$/);
 await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toBeHidden();
 await search.fill('route');
 await expect(matches).toHaveCount(1);
 await matches.click();
 await expect(page.getByRole('button',{name:'Next project'})).toBeHidden();
 await page.keyboard.press('ArrowRight');
 await expect(page).toHaveURL(/#bike-map$/);
});

test('modified arrow shortcuts are left to the browser',async({page})=>{
 await useProjects(page,[map,{...map,id:'another'}]);
 await page.goto('/tinkerings/#bike-map');
 const dialog=page.getByRole('dialog');
 await expect(dialog).toBeVisible();
 for(const modifier of ['altKey','ctrlKey','metaKey','shiftKey']){
  const allowed=await dialog.evaluate((el,modifier)=>el.dispatchEvent(new KeyboardEvent('keydown',{
   key:'ArrowLeft',bubbles:true,cancelable:true,[modifier]:true
  })),modifier);
  expect(allowed).toBe(true);
  await expect(page).toHaveURL(/#bike-map$/);
 }
});

test('village renewal changes the outcome and Back returns to the opener',async({page})=>{
 await page.goto('/tinkerings/');
 const link=page.locator('.collection a[href="#village"][aria-haspopup]');
 await link.click();
 const result=page.getByRole('dialog').getByRole('status');
 await page.getByRole('button',{name:'Let it expire'}).click();
 await expect(result).toContainText('have to renew');
 await page.getByRole('button',{name:'Try again'}).click();
 await page.getByRole('button',{name:'Renew',exact:true}).click();
 await expect(result).toContainText('I can borrow');
 await page.goBack();
 await expect(link).toBeFocused();
});

test('the quiz waits for the reveal and resets without requiring audio',async({page})=>{
 await page.goto('/tinkerings/#record');
 await page.getByRole('button',{name:'Silent Night'}).click();
 await expect(page.getByText('Jingle Bells')).toBeHidden();
 await page.getByRole('button',{name:'Show answer without sound'}).click();
 await expect(page.locator('.song-options')).toContainText('Not quite. Jingle Bells');
 await page.getByRole('button',{name:'Start over'}).click();
 await expect(page.getByRole('button',{name:'Jingle Bells'})).toBeVisible();
});

test('family draw stays consistent and keyboard navigation survives switching demos',async({page})=>{
 const gift=collection.projects.find(project=>project.id==='gift');
 const village=collection.projects.find(project=>project.id==='village');
 await useProjects(page,[village,{...gift,demo:{...gift.demo,names:['Ada','Lin','Sam']}}]);
 await page.goto('/tinkerings/#gift');
 await page.getByRole('button',{name:'Ada'}).click();
 const slip=page.locator('.santa-slip strong');
 await expect(slip).toHaveText(/^(Lin|Sam)$/);
 const recipient=await slip.innerText();
 await page.getByRole('button',{name:gift.demo.hide}).click();
 await page.locator('.reopen').click();
 await expect(slip).toHaveText(recipient);
 await page.keyboard.press('ArrowLeft');
 await expect(page.getByRole('dialog',{name:village.name})).toBeVisible();
 await expect(page.locator('dialog :focus')).toHaveCount(1);
 await page.keyboard.press('ArrowRight');
 await expect(slip).toBeVisible();
 await expect(page.locator('dialog :focus')).toHaveCount(1);
});

test.describe('published collection without JavaScript',()=>{
 test.use({javaScriptEnabled:false});
 test('each project links to its story and preserves Markdown links',async({page})=>{
  await page.goto('/tinkerings/');
  for(const project of collection.projects){
   await page.locator(`.collection a[href="#${project.id}"]`).click();
   if(project.illustration){
    const image=page.locator(`.collection a[href="#${project.id}"] img.plate`);
    await expect.poll(()=>image.evaluate(img=>img.naturalWidth)).toBeGreaterThan(0);
   }
   const story=page.locator(`article[id="${project.id}"]`);
   await expect(story.locator(':scope > h2')).toBeInViewport();
   await expect(story.locator(':scope > h2')).toHaveText(project.title);
   const expected=await page.evaluate(html=>{
    const doc=new DOMParser().parseFromString(html,'text/html');
    return [...doc.links].map(a=>a.getAttribute('href'));
   },marked.parse(project.body));
   expect(await story.locator('a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href')))).toEqual(expected);
  }
 });
});

async function openChapter(page,number){
 const drafts=readContent(true);
 const post=drafts.posts.find(p=>p.tea?.number===number);
 await usePage(page,post,drafts);
 await page.route('**/blendid/backoffice/*.png',route=>{
  const file='public'+new URL(route.request().url()).pathname;
  return route.fulfill({path:file});
 });
 await page.goto(post.slug);
 return page.locator('[data-tea]');
}

test('basket shows the selected pack, subtotal and one named product link',async({page})=>{
 const demo=await openChapter(page,4);
 for(const [label,total] of [['1 × 30 bags','£8.49'],['2 × 30 bags','£16.98'],['2 × 15 bags','£9.90']]){
  await demo.getByRole('button',{name:label}).click();
  await expect(demo.locator('.cart-summary:visible strong')).toHaveText(total);
  await expect(demo.getByRole('link')).toHaveCount(1);
  await expect(demo.getByRole('link')).toHaveAccessibleName('Earl Grey');
 }
});

test('moving a flavour keeps its tea and reset restores the original flight',async({page})=>{
 const demo=await openChapter(page,5);
 const cups=demo.locator('.cups a');
 const original=await cups.allTextContents();
 await demo.getByRole('button',{name:'Spicy & Sweet'}).click();
 await demo.getByRole('button',{name:'Move this flavour to the top'}).click();
 await expect(cups.first()).toHaveText('Spicy & Sweet');
 await expect(demo.locator('.pick:visible')).toContainText('Cardamom Chai');
 await demo.getByRole('button',{name:'Restore original order'}).click();
 await expect(cups).toHaveText(original);
 await expect(demo.locator('.pick:visible')).toContainText('Earl Grey');
});

test('the caddy moves up only for a gift shopper with the rule enabled',async({page})=>{
 const demo=await openChapter(page,6);
 const first=demo.locator('.tea-grower').first();
 await expect(first).toHaveText('Nemi');
 await demo.getByRole('button',{name:'Gift Shopper'}).click();
 await expect(first).toHaveText('Twinings');
 await demo.getByRole('checkbox').uncheck();
 await expect(first).toHaveText('Nemi');
 await demo.getByRole('checkbox').check();
 await demo.getByRole('button',{name:'No active persona'}).click();
 await expect(first).toHaveText('Nemi');
});

test('returning shoppers can resume a search and compare teas',async({page})=>{
 const demo=await openChapter(page,7);
 await expect(demo.locator('.basket-resume')).toContainText('Earl Grey');
 await demo.getByRole('button',{name:'Search'}).click();
 await expect(demo.locator('.basket-resume')).toBeHidden();
 await expect(demo.getByRole('heading',{name:/Still looking for Matcha/})).toBeVisible();
 await demo.getByRole('button',{name:'Product page'}).click();
 await demo.locator('summary').click();
 await expect(demo.locator('.tea-compare-pair')).toBeVisible();
 await expect(demo.locator('.tea-compare-pair')).toContainText('English Breakfast');
});
