import {realpathSync,statSync,lstatSync} from 'node:fs';
import {basename,dirname,isAbsolute,relative,resolve,sep} from 'node:path';

function canonical(file) {
  if(lstatSync(file,{throwIfNoEntry:false})) return realpathSync.native(file);
  const parent=dirname(file);
  if(parent===file) throw new Error('Database directory unavailable');
  return resolve(canonical(parent),basename(file));
}

export function assertPrivateStorage(path) {
  const absolute=resolve(path);
  const resolved=canonical(absolute);
  for(const name of ['public','.next','.git']){
    const root=resolve(/*turbopackIgnore: true*/ name);
    for(const rel of [relative(root,absolute),relative(canonical(root),resolved)]){
      if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))
        throw Error('Storage requires a private directory outside public, build and Git folders.');
    }
  }
}

// Check file identity as well as spelling, including SQLite's companion files.
function storageFiles(path) {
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
