import {test,expect} from '@playwright/test';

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

test('search finds story terms and keeps navigation in scope',async({page})=>{
 await page.goto('/tinkerings/');
 const search=page.getByRole('searchbox');
 const matches=page.locator('.collection a:visible');
 await search.fill('no-such-project');
 await page.getByRole('button',{name:'Clear search'}).click();
 await page.getByRole('button',{name:'List',exact:true}).click();
 for(const [term,id] of [['Rytme','weights'],['trailer','village'],['5772.dk','village']]){
  await search.fill(term);
  await expect(matches).toHaveCount(1);
  await expect(matches).toHaveAttribute('href','#'+id);
 }
 await matches.click();
 await expect(page.getByRole('button',{name:'Next project'})).toBeHidden();
 await page.keyboard.press('ArrowRight');
 await expect(page).toHaveURL(/#village$/);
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
 await page.goto('/tinkerings/#gift');
 await page.getByRole('button',{name:'Alma'}).click();
 const slip=page.locator('.santa-slip strong');
 await expect(slip).toHaveText(/^(Erik|Freja|Hugo)$/);
 const recipient=await slip.innerText();
 await page.getByRole('button',{name:'Fold it back up'}).click();
 await page.getByRole('button',{name:/Open Alma/}).click();
 await expect(slip).toHaveText(recipient);
 await page.keyboard.press('ArrowLeft');
 await expect(page.getByRole('dialog',{name:'Village'})).toBeVisible();
 await expect(page.locator('dialog :focus')).toHaveCount(1);
 await page.keyboard.press('ArrowRight');
 await expect(slip).toBeVisible();
 await expect(page.locator('dialog :focus')).toHaveCount(1);
});

test('all project stories are readable without JavaScript',async({browser,baseURL})=>{
 const page=await browser.newPage({javaScriptEnabled:false,baseURL});
 await page.goto('/tinkerings/');
 for(const id of ['record','weights','village','gift']){
  await page.locator('.collection a[href="#'+id+'"]').click();
  await expect(page.locator('#'+id+' h2')).toBeInViewport();
  await expect(page.locator('#'+id+' a[target="_blank"]')).toBeVisible();
 }
 await page.close();
});
