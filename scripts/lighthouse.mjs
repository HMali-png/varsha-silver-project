import {execFileSync,spawn} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {once} from 'node:events';
import {createServer} from 'node:net';

const listener=createServer().listen(0,'127.0.0.1');
await once(listener,'listening');
const port=String(listener.address().port);
await new Promise(done=>listener.close(done));
const origin='http://127.0.0.1:'+port;
const dir=mkdtempSync(resolve('data/lighthouse-test-'));
const env={...process.env,SHOP_DB:join(dir,'fixture.sqlite'),SHOP_ORIGIN:origin,SHOP_CHECKOUT_MODE:'disabled'};
let server,browser;
import lighthouse from '../data/lighthouse-tools/node_modules/lighthouse/core/index.js';
import puppeteer from '../data/lighthouse-tools/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
try {
  execFileSync(process.execPath,['scripts/shop.mjs','seed'],{env});
  server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',port],{env,stdio:'ignore'});
  for(let i=0;i<50;i++){
    if(server.exitCode!==null) throw Error('Fixture server stopped');
    if(await fetch(origin).then(r=>r.ok).catch(()=>false))break;
    await delay(250);
  }
  browser=await puppeteer.launch({executablePath:env.CHROME_PATH,headless:true,pipe:true});
  const page=await browser.newPage();
  const {lhr:result}=await lighthouse(origin,{output:'json',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},undefined,page);
  writeFileSync(resolve('data/lighthouse-home.json'),JSON.stringify(result));
  if(result.runtimeError) throw Error(result.runtimeError.message);
  for(const category of Object.values(result.categories)){
    console.log(category.title,category.score);
    console.log(category.auditRefs.filter(a=>a.weight&&result.audits[a.id].score!==null&&result.audits[a.id].score<1).map(a=>a.id).join(', '));
  }
}finally{
  if(browser) await browser.close();
  if(server&&server.exitCode===null){const done=once(server,'close');server.kill();await done;}
  rmSync(dir,{recursive:true,force:true});
}
