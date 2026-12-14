import assert from 'node:assert/strict';
import test from 'node:test';
import {byteRange,isProductMp4} from '../lib/product-video.ts';

function box(type,...parts){
  const data=Buffer.concat([Buffer.alloc(4),Buffer.from(type),...parts]);
  data.writeUInt32BE(data.length);
  return data;
}

test('MP4 structure requires aligned brands, video track and media',()=>{
  const brand=box('ftyp',Buffer.from('isom0000'));
  const entry=Buffer.alloc(78);
  entry.writeUInt16BE(1,6);
  entry.writeUInt16BE(320,24);
  entry.writeUInt16BE(240,26);
  const table=box('minf',box('stbl',box('stsd',Buffer.from([0,0,0,0,0,0,0,1]),box('avc1',entry))));
  const movie=(kind,samples=table)=>box('moov',box('trak',box('mdia',box('hdlr',Buffer.alloc(8),Buffer.from(kind),Buffer.alloc(12)),samples)));
  const video=movie('vide');
  const media=box('mdat',Buffer.from([1]));
  assert.ok(isProductMp4(Buffer.concat([brand,video,media])));
  assert.equal(isProductMp4(Buffer.concat([brand,movie('vide',Buffer.alloc(0)),media])),false);
  for(const offset of [14,32,34]){
    const damaged=Buffer.from(video);
    damaged.writeUInt16BE(0,damaged.indexOf('avc1')-4+offset);
    assert.equal(isProductMp4(Buffer.concat([brand,damaged,media])),false);
  }
  for(const parts of [[brand,movie('soun'),media],[brand,video,box('mdat')],
    [box('ftyp',Buffer.from('isom0000x')),video,media],[brand,video,media,video],
    [brand,video,media.subarray(0,8)],[brand,box('moov',video),media]]){
    assert.equal(isProductMp4(Buffer.concat(parts)),false);
  }
});

test('single byte ranges stay within nonempty video data',()=>{
  assert.deepEqual(byteRange('bytes=-3',10),{start:7,end:9});
  assert.deepEqual(byteRange('bytes=5-99',10),{start:5,end:9});
  assert.equal(byteRange('bytes=-1',0),null);
  for(const range of ['bytes=-0','bytes=10-','bytes=4-2','bytes=0-1,3-4','bytes=0-9007199254740992']){
    assert.equal(byteRange(range,10),null);
  }
});
