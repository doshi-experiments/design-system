// How /ui's components and the static header behave in a page: preview/component-lab.jsx in a
// browser, driven by mouse and keyboard. check-ui.mjs checks how they are drawn.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {buildTailwindPreview} from './preview-tailwind.mjs';

const root = new URL('../', import.meta.url).pathname;
const fixture = await mkdtemp(join(tmpdir(), 'ds-components-'));
await buildTailwindPreview(fixture);
const server = createServer(async (req,res) => {
 try {
  if(req.url==='/' || req.url==='/static') {
   res.setHeader('content-type','text/html');
   const body=req.url==='/static'?'<div id="family-header"></div><h1>Static workspace</h1><script type="module">import {mountSiteHeader} from "/site.js"; window.header=mountSiteHeader(document.querySelector("#family-header"),{project:"visualizations"});</script>':'<div id="root"></div><script type="module" src="/app.js"></script>';
   res.end('<!doctype html><html data-project="finance" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><script src="/prepaint.js"></script><link rel="stylesheet" href="/'+(req.url==='/static'?'tailwind-html':'lab')+'.css"><style>body{margin:0}</style></head><body>'+body+'</body></html>');return;
  }
  const files={'/app.js':[join(fixture,'component-lab.js'),'text/javascript'],'/lab.css':[join(fixture,'lab.css'),'text/css'],'/tailwind-html.css':[join(fixture,'tailwind-html.css'),'text/css'],'/fonts/host-grotesk-latin.woff2':[join(root,'dist/fonts/host-grotesk-latin.woff2'),'font/woff2'],'/fonts/host-grotesk-latin-ext.woff2':[join(root,'dist/fonts/host-grotesk-latin-ext.woff2'),'font/woff2'],'/felt/fibre-light.svg':[join(root,'dist/felt/fibre-light.svg'),'image/svg+xml'],'/felt/fibre-dark.svg':[join(root,'dist/felt/fibre-dark.svg'),'image/svg+xml']};
  for(const name of ['site','site-contract','theme','tokens','prepaint']) files['/'+name+'.js']=[join(root,'dist',name+'.js'),'text/javascript'];
  const file=files[req.url]; if(!file){res.statusCode=404;res.end();return;}res.setHeader('content-type',file[1]);res.end(await readFile(file[0]));
 }catch(error){res.statusCode=500;res.end(String(error));}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;const failures=[];let checks=0;
try {
 browser=await chromium.launch({headless:true});const page=await browser.newPage();
 page.on('pageerror',error=>failures.push(String(error)));
 page.on('console',message=>{if(message.type()==='error') failures.push(message.text());});
 await page.goto('http://127.0.0.1:'+server.address().port);await page.getByRole('heading',{name:'Review workspace'}).waitFor();
 assert.equal(await page.getByRole('navigation',{name:'Global navigation'}).getByRole('link',{name:'Home',exact:true}).getAttribute('href'),'https://rishabhdoshi.com/');assert.equal(await page.getByRole('navigation',{name:'Global navigation'}).getByRole('link',{name:'Experiments',exact:true}).getAttribute('href'),'https://experiments.rishabhdoshi.com/');checks+=2;
 assert.deepEqual(await page.getByLabel('Appearance',{exact:true}).locator('option').allTextContents(),['System','Light','Dark']);checks++;
 await page.getByLabel('Appearance',{exact:true}).selectOption('dark');await page.reload();await page.getByRole('heading',{name:'Review workspace'}).waitFor();assert.equal(await page.getByLabel('Appearance',{exact:true}).inputValue(),'dark');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');checks+=2;
 await page.emulateMedia({colorScheme:'dark'});await page.getByLabel('Appearance',{exact:true}).selectOption('system');await page.reload();await page.getByRole('heading',{name:'Review workspace'}).waitFor();assert.equal(await page.getByLabel('Appearance',{exact:true}).inputValue(),'system');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');checks+=2;
 await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');checks++;
 await page.getByLabel('Appearance',{exact:true}).selectOption('light');await page.emulateMedia({colorScheme:'dark'});assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'light');checks++;
 for(const theme of ['light','dark']) for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:1000});await page.getByLabel('Appearance',{exact:true}).selectOption(theme);
  await page.evaluate(()=>document.fonts.ready);
  const layout=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth>innerWidth,font:document.fonts.check('16px "Host Grotesk"'),small:[...document.querySelectorAll('[data-slot=site-header] a,[data-slot=appearance] select,button,[data-slot=native-select],[data-slot=input],[data-slot=field-label]:has(input),[data-slot=disclosure-summary],[data-slot=app-nav-item],[data-slot=select-trigger],[data-slot=toggle]')].filter(el=>{const after=getComputedStyle(el,'::after');return Math.max(el.getBoundingClientRect().height,after.content==='none'?0:parseFloat(after.height)||0)<44;}).map(el=>el.textContent||el.tagName)}));
  assert.equal(layout.overflow,false,theme+' '+width+' overflow');assert.equal(layout.font,true,'font loaded');assert.deepEqual(layout.small,[],theme+' '+width+' targets');checks+=3;
  const contrast=await page.getByRole('button',{name:'Open confirmation',exact:true}).evaluate(el=>{
   const s=getComputedStyle(el);const lum=color=>{const c=color.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722;};const a=lum(s.color),b=lum(s.backgroundColor);return(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  });assert.ok(contrast>=4.5,theme+' action contrast '+contrast);checks++;
 }
 await page.setViewportSize({width:1440,height:1000});const title=await page.getByRole('heading',{name:'Review workspace'}).boundingBox();await page.mouse.move(title.x+2,title.y+title.height/2);await page.mouse.down();await page.mouse.move(title.x+240,title.y+title.height/2,{steps:15});await page.mouse.up();assert.ok((await page.evaluate(()=>getSelection().toString())).includes('Review'),'real mouse text selection');checks++;
 await page.evaluate(()=>getSelection().removeAllRanges());
 await page.evaluate(()=>history.replaceState(null,'','#/activity'));await page.getByRole('link',{name:'Skip to content'}).focus();await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>location.hash),'#/activity');assert.equal(await page.evaluate(()=>document.activeElement.id),'main-content');checks++;
 await page.getByLabel('Description',{exact:true}).fill('New merchant');await page.getByLabel('Default category').selectOption('travel');await page.getByLabel('I reviewed the changes').check();await page.getByRole('button',{name:'Confirm',exact:true}).click();
 await page.getByLabel('Upload statements').setInputFiles([{name:'statement.csv',mimeType:'text/csv',buffer:Buffer.from('date,amount\n2026-01-01,10') }]);
 const flat=await page.evaluate(()=>{const card=getComputedStyle(document.getElementById('flat-card')),after=getComputedStyle(document.getElementById('flat-card'),'::after'),title=getComputedStyle(document.querySelector('#outer-card [data-slot=card-title]'));return {background:card.backgroundColor,shadow:card.boxShadow,padding:card.padding,radius:card.borderTopLeftRadius,stitch:after.content,size:title.fontSize,weight:title.fontWeight,margin:title.margin};});
 assert.deepEqual(flat,{background:'rgba(0, 0, 0, 0)',shadow:'none',padding:'16px 0px',radius:'0px',stitch:'none',size:'20px',weight:'500',margin:'0px'},'flat card and card title');checks++;
 const state=JSON.parse(await page.locator('#state').textContent());assert.deepEqual(state,{name:'New merchant',category:'travel',ack:true,step:'confirm',files:['statement.csv']});checks++;
 await page.getByLabel('Category for Market').selectOption('travel');const rows=JSON.parse(await page.locator('#rows').textContent());assert.deepEqual(rows.map(row=>row.category),['travel','travel']);checks++;
 await page.getByLabel('Skip Market').check();assert.deepEqual(JSON.parse(await page.locator('#rows').textContent()).map(row=>!!row.skip),[true,false]);
 const skip=await page.locator('[data-row-id="first"] [data-slot=field-label]:has(input[type=checkbox])').boundingBox();assert.ok(skip.width>=44&&skip.width<64&&skip.height>=44,'hidden-label checkbox keeps a 44px target without its text');
 const wrapped=await page.locator('[data-row-id="first"] td.whitespace-normal').evaluate(cell=>{const text=cell.querySelector('.line-clamp-2').getBoundingClientRect(),box=cell.getBoundingClientRect();return{inside:text.right<=box.right+1,lines:Math.round(text.height/parseFloat(getComputedStyle(cell).lineHeight))};});
 assert.equal(wrapped.inside,true,'wrapping cell keeps its text inside');assert.equal(wrapped.lines,2,'line clamp stops at two lines');checks+=3;
 const details=page.getByText('Technical details',{exact:true});await details.focus();await page.keyboard.press('Enter');await page.getByText('The source columns are preserved.').waitFor();await page.keyboard.press('Enter');assert.equal(await page.getByText('The source columns are preserved.').isVisible(),false);checks++;
 assert.equal(await page.getByRole('button',{name:'Saving'}).isDisabled(),true);checks++;
 const picked=async()=>JSON.parse(await page.locator('#pickers').textContent());
 const hits=async selector=>page.$$eval(selector,els=>els.map(el=>{const r=el.getBoundingClientRect();const a=getComputedStyle(el,'::after');const on=a.content!=='none';return Math.min(Math.max(r.width,on?parseFloat(a.width)||0:0),Math.max(r.height,on?parseFloat(a.height)||0:0));}));
 await page.getByRole('combobox',{name:'Colour'}).click();const listbox=page.getByRole('listbox');await listbox.waitFor();
 assert.equal(await listbox.getByText('More',{exact:true}).isVisible(),true);assert.ok((await hits('[data-slot=select-item]')).every(size=>size>=44),'option targets');checks+=2;
 await page.getByRole('option',{name:'Green'}).click();await listbox.waitFor({state:'hidden'});assert.equal((await picked()).colour,'green');assert.equal(await page.getByRole('combobox',{name:'Colour'}).textContent(),'Green');checks+=2;
 await page.getByRole('combobox',{name:'Colour'}).focus();await page.keyboard.press('Enter');await listbox.waitFor();await page.keyboard.press('Escape');await listbox.waitFor({state:'hidden'});assert.equal((await picked()).colour,'green');checks++;
 await page.getByRole('combobox',{name:'Size'}).click();await page.getByRole('option',{name:'Small'}).click();assert.equal((await picked()).size,'s');checks++;
 await page.getByRole('combobox',{name:'Time'}).click();const times=page.getByRole('listbox');await times.waitFor();await page.getByRole('option',{name:'11:30 PM'}).waitFor({state:'attached'});assert.equal(await times.locator('[data-slot=select-item]').count(),49);await page.getByRole('option',{name:'5:30 PM'}).click();assert.equal((await picked()).time,'17:30');checks+=2;
 const tomorrow=await page.evaluate(()=>{const d=new Date();d.setDate(d.getDate()+1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');});
 await page.getByRole('button',{name:/^Due date/}).click();const grid=page.getByRole('grid');await grid.waitFor();
 assert.ok((await hits('[data-slot=calendar-day],[data-slot=calendar-head] button,[data-slot=calendar-foot] button')).every(size=>size>=44),'calendar targets');checks++;
 await page.waitForFunction(()=>document.activeElement?.matches('[data-slot=calendar-day]')&&document.activeElement.hasAttribute('data-today'));
 await page.keyboard.press('ArrowLeft');assert.equal(await page.evaluate(()=>document.activeElement.hasAttribute('data-today')),true,'focus stays at min');
 await page.keyboard.press('ArrowRight');await page.keyboard.press('Enter');await grid.waitFor({state:'hidden'});assert.equal((await picked()).date,tomorrow);checks+=2;
 await page.getByRole('button',{name:/^Due date/}).click();await grid.waitFor();await page.getByRole('button',{name:'Clear',exact:true}).click();assert.equal((await picked()).date,'');checks++;
 await page.getByRole('button',{name:'Snooze'}).click();await page.getByRole('menu').waitFor();assert.ok((await hits('[data-slot=dropdown-menu-item]')).every(size=>size>=44),'menu targets');
 await page.getByRole('menuitem',{name:'Next week'}).click();assert.equal((await picked()).later,'week');checks+=2;
 const alarm=page.getByRole('button',{name:'Alarm for the sample'});assert.equal(await alarm.getAttribute('aria-pressed'),'false');await alarm.click();assert.equal(await alarm.getAttribute('aria-pressed'),'true');assert.equal(await alarm.textContent(),'Alarm on');
 assert.equal(await alarm.evaluate(el=>getComputedStyle(el).backgroundColor),await page.evaluate(()=>{const probe=document.createElement('i');probe.style.background='var(--ds-error-bg)';document.body.append(probe);const c=getComputedStyle(probe).backgroundColor;probe.remove();return c;}),'pressed error tone is tinted');assert.equal((await picked()).alarm,true);checks+=3;
 await page.getByRole('button',{name:'Save note'}).click();const note=page.getByText('Saved: sample note',{exact:true});await note.waitFor();assert.ok((await hits('[data-slot=toast-close]')).every(size=>size>=44),'toast close target');
 await page.locator('[data-slot=toast-close]').click();await note.waitFor({state:'hidden'});checks+=2;
 await page.getByRole('button',{name:'Archive note'}).click();const archived=page.getByText('Archived: sample note',{exact:true});await archived.waitFor();assert.ok((await hits('[data-slot=toast-action]')).every(size=>size>=44),'toast action target');
 await page.locator('[data-slot=toast-action]').click();await archived.waitFor({state:'hidden'});assert.equal((await picked()).later,'undone','toast action runs and closes');checks+=3;
 for (const theme of ['light','dark']){
  await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);await page.getByRole('button',{name:'Open confirmation',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Save these decisions?'});await dialog.waitFor();
  assert.equal(await dialog.getByLabel('Note').isVisible(),true);await page.waitForFunction(()=>document.querySelector('[role="dialog"]')?.contains(document.activeElement));checks++;
  for(let index=0;index<6;index++){await page.keyboard.press('Tab');await page.waitForFunction(()=>document.querySelector('[role="dialog"]')?.contains(document.activeElement));}checks++;
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'});await page.waitForFunction(()=>document.activeElement?.textContent==='Open confirmation');checks++;
 }
 await page.getByRole('button',{name:'Open confirmation',exact:true}).click();await page.getByRole('dialog',{name:'Save these decisions?'}).waitFor();await page.getByRole('button',{name:/^Review on/}).click();await page.getByRole('grid').waitFor();
 assert.equal(await page.evaluate(()=>{const day=document.querySelector('[data-slot=calendar-day][tabindex="0"]');const r=day.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[data-slot=calendar-day]')===day;}),true,'calendar opens above a dialog');checks++;
 await page.keyboard.press('Escape');await page.getByRole('grid').waitFor({state:'hidden'});await page.keyboard.press('Escape');await page.getByRole('dialog').waitFor({state:'hidden'});
 await page.getByRole('button',{name:'Open required confirmation'}).click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');assert.equal(await page.getByRole('dialog').isVisible(),true);await page.getByRole('button',{name:'Cancel',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});checks++;
 // A dialog opened from a menu item or a picker's option returns focus to that popup's own trigger, by keyboard and mouse
 for(const [trigger,role,item,title] of [[page.getByRole('button',{name:'Postpone',exact:true}),'menuitem','Another date…','Postpone until'],[page.getByRole('combobox',{name:'Shop'}),'option','New shop…','New shop']])for(const way of ['Escape','Cancel']){
  if(way==='Escape'){await trigger.focus();await page.keyboard.press('Enter');}else await trigger.click();
  const choice=page.getByRole(role,{name:item});await choice.waitFor();if(way==='Escape'){for(let i=0;i<4&&!await choice.evaluate(el=>el===document.activeElement);i++)await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');}else await choice.click();
  const dialog=page.getByRole('dialog',{name:title});await dialog.waitFor();await page.waitForFunction(()=>document.querySelector('[role="dialog"]')?.contains(document.activeElement));
  if(way==='Escape')await page.keyboard.press('Escape');else await dialog.getByRole('button',{name:'Cancel'}).click();
  await dialog.waitFor({state:'hidden'});const back=await trigger.elementHandle();
  await page.waitForFunction(el=>document.activeElement===el,back,{timeout:3000}).catch(()=>assert.fail(`${title}: ${way} returns focus to the trigger`));checks++;
 }
 await page.goto('http://127.0.0.1:'+server.address().port+'/static');await page.getByLabel('Appearance',{exact:true}).waitFor();assert.equal(await page.getByLabel('Appearance',{exact:true}).inputValue(),'dark');checks++;
 await page.getByLabel('Appearance',{exact:true}).selectOption('system');await page.reload();await page.getByLabel('Appearance',{exact:true}).waitFor();assert.equal(await page.getByLabel('Appearance',{exact:true}).inputValue(),'system');assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),'dark');checks+=2;
 await page.emulateMedia({colorScheme:'light'});await page.waitForFunction(()=>document.documentElement.dataset.theme==='light');checks++;
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:1000});assert.equal(await page.getByRole('link',{name:'Home',exact:true}).isVisible(),true);assert.equal(await page.getByRole('link',{name:'Experiments',exact:true}).isVisible(),true);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);checks+=3;}
 await page.evaluate(()=>window.header.destroy());assert.equal(await page.getByLabel('Appearance',{exact:true}).count(),0);checks++;
 assert.deepEqual(failures,[]);checks++;
 console.log(JSON.stringify({checks,status:'passed',coverage:'8 responsive appearance layouts; equivalent React/static global headers; visible preference persistence and System OS changes; actual mouse text selection; native form values; upload; editable category persistence callback; hidden-label table checkbox and wrapping, clamped cell; disclosure keyboard; loading lock; modal focus, Escape, restoration (also from a menu item and a picker option) and dismissal guard; Select groups and keyboard; TimeField slots; DateField keyboard, min and clear; menu button; toggle tone; toast, dismiss and action; small hit areas'},null,2));
} finally {await browser?.close();await new Promise(resolve=>server.close(resolve));await rm(fixture,{recursive:true,force:true});}
