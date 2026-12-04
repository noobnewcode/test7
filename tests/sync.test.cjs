const {test}=require('node:test');const assert=require('node:assert/strict');
test('merge independent changes',async()=>{const {mergeProfile}=await import('../sync-core.js');assert.deepEqual(mergeProfile({a:1,b:1},{a:2,b:1},{a:1,b:3}),{data:{a:2,b:3},conflicts:[]})});
test('same field conflict',async()=>{const {mergeProfile}=await import('../sync-core.js');assert.deepEqual(mergeProfile({a:1},{a:2},{a:3}).conflicts,['a'])});
test('arrays not silently overwritten',async()=>{const {mergeProfile}=await import('../sync-core.js');assert.deepEqual(mergeProfile({tasks:[]},{tasks:[1]},{tasks:[2]}).conflicts,['tasks'])});
