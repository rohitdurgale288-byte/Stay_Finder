import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createSharedDataApi } from '../server/sharedData.js';
import { mergeCollection } from '../src/services/sharedCollection.js';

async function call(api, name, method = 'GET', body) {
  return new Promise(resolve => {
    const req = new EventEmitter();
    req.url = '/api/shared/' + name; req.method = method; req.destroy = () => {};
    const res = {writeHead(status) { this.status = status; }, end(text) { resolve({status:this.status,body:JSON.parse(text)}); }};
    api.middleware(req,res,() => { throw new Error('Unexpected route'); });
    if (method === 'PUT') { req.emit('data',JSON.stringify(body)); req.emit('end'); }
  });
}
test('shared collections persist and reject stale revisions', async () => {
  const dir = mkdtempSync(join(tmpdir(),'stayfinder-test-'));
  const file = join(dir,'test.sqlite');
  let api = createSharedDataApi(file);
  try {
    const initial = await call(api,'bookings');
    assert.equal(initial.status,200);
    const saved = await call(api,'bookings','PUT',{revision:initial.body.revision,items:[{id:1,status:'Pending'}]});
    assert.equal(saved.status,200);
    assert.equal((await call(api,'bookings','PUT',{revision:0,items:[]})).status,409);
    api.close(); api = createSharedDataApi(file);
    assert.equal((await call(api,'bookings')).body.items[0].status,'Pending');
  } finally { api.close(); rmSync(dir,{recursive:true,force:true}); }
});
test('merging retains independent updates', () => {
  const base = [{id:1,value:'old'}];
  const local = [{id:1,value:'new'}];
  const remote = [{id:1,value:'old'},{id:2,value:'another'}];
  assert.deepEqual(mergeCollection(base,local,remote),[{id:1,value:'new'},{id:2,value:'another'}]);
});
