import {randomBytes,scryptSync} from 'node:crypto';
import assert from 'node:assert/strict';
import test from 'node:test';
import {passwordHash,verify} from '../lib/password.mjs';

test('new passwords get independent salts and legacy owners can still sign in',()=>{
  const password=randomBytes(24).toString('hex');
  const first=passwordHash(password);
  const second=passwordHash(password);
  const [version,salt,digest]=first.split(':');
  assert.equal(version,'scrypt-v2');
  assert.notEqual(salt,second.split(':')[1]);
  assert.equal(digest,scryptSync(password,salt,64,{N:32768,r:8,p:3,maxmem:67108864}).toString('hex'));
  const legacy=salt+':'+scryptSync(password,salt,64).toString('hex');
  for(const value of [first,second,legacy]){
    assert.equal(verify(password,value),true);
    assert.equal(verify(password+'x',value),false);
  }
  for(const value of [null,'','scrypt-v3:'+legacy,first.slice(0,-1),first+':',first.slice(version.length+1)])
    assert.equal(verify(password,value),false);
});
