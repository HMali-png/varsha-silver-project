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
  const movie=kind=>box('moov',box('trak',box('mdia',box('hdlr',Buffer.alloc(8),Buffer.from(kind),Buffer.alloc(12)))));
  const video=movie('vide');
  const media=box('mdat',Buffer.from([1]));
  assert.ok(isProductMp4(Buffer.concat([brand,video,media])));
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
