import {execFile} from 'node:child_process';
import {mkdirSync,readdirSync,realpathSync} from 'node:fs';
import {resolve,relative,isAbsolute,sep} from 'node:path';
import {promisify} from 'node:util';
import {pathToFileURL} from 'node:url';

const run=promisify(execFile);
const day=24*60*60*1000;
const stamp=/^varsha-scheduled-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z-[a-f0-9]{8}\.sqlite$/;

export function privateFolder(directory,create=false) {
  if(create) mkdirSync(directory,{recursive:true,mode:0o700});
  const path=realpathSync(directory);
  for (const name of ['public','.next','.git']) {
    const rel=relative(resolve(name),path);
    if (!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))
      throw Error('Backups require a private directory outside public, build and Git folders.');
  }
  return path;
}

export function scheduleBackups(env,options={}) {
  if (env.SHOP_CHECKOUT_MODE?.trim()==='demo') throw Error('Use a separate test backup directory for demo fixtures.');
  const path=privateFolder(env.SHOP_BACKUP_DIR||resolve('data','scheduled'),true);
  let busy=false;
  let last=0;
  for (const file of readdirSync(path)) {
    const parts=stamp.exec(file);
    if (!parts) continue;
    const date=Date.parse(parts[1]+'T'+parts[2]+':'+parts[3]+':'+parts[4]+'.'+parts[5]+'Z');
    if (date<=Date.now() && date>last) last=date;
  }
  const tick=async()=>{
    if (busy||Date.now()-last<(options.interval??day)) return;
    busy=true;
    try {
      await run(process.execPath,['scripts/shop.mjs','backup-auto',path],{env,windowsHide:true,timeout:600000});
      last=Date.now();
      options.onSuccess?.();
    } catch {
      console.error('Scheduled backup failed. Check the private folder, disk space and database availability.');
    } finally {busy=false;}
  };
  const timer=setInterval(tick,options.poll??15*60*1000);
  void tick();
  return ()=>clearInterval(timer);
}
if (process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  scheduleBackups(process.env);
  console.log('Daily backup watcher started. Leave this process running.');
}
