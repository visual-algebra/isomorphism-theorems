const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
  const p=await b.newPage({viewport:{width:+process.env.WIDTH||1360,height:+process.env.HEIGHT||920}});
  p.on('pageerror',console.error);
  await p.goto(pathToFileURL(require('node:path').resolve('index.html')).href);
  await p.evaluate(()=>document.fonts.ready);
  for(const k of process.argv.slice(2)){
    for(const a of k.split(',')){
      if(a==='home')continue;
    if(a==='dic'){await p.locator('[data-do="browse:maps"]').click();await p.locator('[href="#group/maps/Dic6"]').click();continue}
    if(a.startsWith('example:')&&await p.locator('#landing').isVisible()){
        await p.goto(p.url().split('#')[0]+'#example/'+a.split(':')[1]);continue;
      }
      if(a.startsWith('example:')){
        await p.locator('[data-do="examples"]').click();
        const section=p.locator('details.gallery:has([data-do="'+a+'"])');
        if(!await section.evaluate(d=>d.open))await section.locator('summary').click();
      }
      await p.locator('[data-do="'+a+'"]').click({timeout:2400});
    }
    await p.waitForTimeout(160);
    if(k.includes('animate'))await p.waitForTimeout(1200);
    await p.screenshot({path:'/tmp/iso-'+k.replaceAll(':','-')+'.png',fullPage:!k.includes('animate')});
  }
 }finally{await b.close()}
})()
