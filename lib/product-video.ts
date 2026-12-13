export function isProductMp4(data: Uint8Array) {
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  const id=(offset:number)=>String.fromCharCode(...data.subarray(offset,offset+4));
  // Look only along moov/trak/mdia. An audio-only MP4 has no video handler.
  function hasVideo(start:number,end:number,depth:number):boolean {
    let found=false;
    let cursor=start;
    const wanted=['trak','mdia','hdlr'][depth];
    for(let count=0;cursor<end&&count<1024;count++){
      if(end-cursor<8) return false;
      const size=view.getUint32(cursor);
      if(size<8||size>end-cursor) return false;
      if(id(cursor+4)===wanted){
        if(depth===2){
          if(size>=32&&id(cursor+16)==='vide') found=true;
        }else if(hasVideo(cursor+8,cursor+size,depth+1)) found=true;
      }
      cursor+=size;
    }
    return found&&cursor===end;
  }
  let brand=false;
  let movie=false;
  let media=false;
  let offset=0;
  for (let count=0;offset<data.length&&count<1024;count++) {
    if (offset+8>data.length) return false;
    const size=view.getUint32(offset);
    const name=id(offset+4);
    if (size<8||offset+size>data.length) return false;
    if (offset===0&&(name!=='ftyp'||size<16)) return false;
    if (name==='ftyp') {
      if(offset!==0||size%4!==0) return false;
      const allowed=new Set(['isom','iso2','iso4','iso5','iso6','mp41','mp42','avc1','dash','hvc1']);
      for (let position=offset+8;position+4<=offset+size;position+=4) {
        if (position!==offset+12&&allowed.has(id(position))) brand=true;
      }
    }
    if (name==='moov') {
      if(movie||!hasVideo(offset+8,offset+size,0)) return false;
      movie=true;
    }
    if (name==='mdat'&&size>8) media=true;
    offset+=size;
  }
  return offset===data.length&&brand&&movie&&media;
}

export function byteRange(header:string,size:number):{start:number;end:number}|null {
  if(!Number.isSafeInteger(size)||size<=0) return null;
  const match=/^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match||(!match[1]&&!match[2])) return null;
  if (!match[1]) {
    const suffix=Number(match[2]);
    if (!Number.isSafeInteger(suffix)||suffix<=0) return null;
    return {start:Math.max(0,size-suffix),end:size-1};
  }
  const start=Number(match[1]);
  const end=match[2] ? Number(match[2]) : size-1;
  if (!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start) return null;
  return {start,end:Math.min(size-1,end)};
}
