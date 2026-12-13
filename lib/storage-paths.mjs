import {realpathSync,statSync,lstatSync} from 'node:fs';
import {basename,dirname,resolve} from 'node:path';

// Check file identity as well as spelling, including SQLite's companion files.
function storageFiles(path) {
  function canonical(file) {
    if(lstatSync(file,{throwIfNoEntry:false})) return realpathSync.native(file);
    const parent=dirname(file);
    if(parent===file) throw new Error('Database directory unavailable');
    return resolve(canonical(parent),basename(file));
  }
  return ['', '-wal', '-shm', '-journal'].map(suffix=>{
    const file=path+suffix;
    const name=canonical(file);
    const stat=statSync(file,{bigint:true,throwIfNoEntry:false});
    return {name:process.platform==='win32'?name.toLowerCase():name,stat};
  });
}
export function overlapsStorage(path,businessDatabase){
  const business=storageFiles(resolve(businessDatabase));
  return storageFiles(resolve(path)).some(a=>business.some(b=>a.name===b.name ||
    (a.stat && b.stat && a.stat.dev===b.stat.dev && a.stat.ino===b.stat.ino)));
}
