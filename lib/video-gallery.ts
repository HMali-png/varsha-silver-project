import {all,get,run} from './db.mjs';

export const videoSlots=[1,2,3,4,5,6];

export function galleryRevision(product:number):string {
  const row=get(`SELECT id FROM owner_activity WHERE entity='product' AND object_id=?
    AND action IN ('Upload product video','Remove product video','Reorder product videos')
    ORDER BY id DESC LIMIT 1`,product);
  return String(row?.id??0);
}

export function gallerySlots(product:number):number[] {
  return all('SELECT slot FROM video_gallery WHERE product=? ORDER BY slot',product).map(row=>row.slot);
}

export function videoPath(product:number,slot:number) {
  return '/api/video/'+product+(slot===1?'':'/'+slot);
}

// Slot one retains the original storage and public URL.
export function saveClip(product:number,slot:number,clip:Uint8Array){
  if(slot===1) return run('INSERT INTO product_videos(product,clip) VALUES (?,?) ON CONFLICT(product) DO UPDATE SET clip=excluded.clip',product,clip);
  return run(`INSERT INTO additional_product_videos(product,slot,clip) VALUES (?,?,?)
    ON CONFLICT(product,slot) DO UPDATE SET clip=excluded.clip`,product,slot,clip);
}

export function removeClip(product:number,slot:number){
  return slot===1 ? run('DELETE FROM product_videos WHERE product=?',product)
    :run('DELETE FROM additional_product_videos WHERE product=? AND slot=?',product,slot);
}
