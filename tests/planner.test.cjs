const {test}=require('node:test');const assert=require('node:assert/strict');require('../planner.js');const g=(id,deadline,done=false)=>({id,name:id,deadline,done,steps:[{name:'Bước 1',done:false}]});
test('rest day',()=>assert.deepEqual(fpPlan([g('a','2027-01-01')],60,0,[0]),[]));
test('budget preserved and priority',()=>{const a=fpPlan([g('b','2027-02-01'),g('a','2027-01-01')],61,1,[]);assert.equal(a[0].goalId,'a');assert.equal(a.reduce((n,t)=>n+t.minutes,0),61)});
test('zero and invalid budgets',()=>{for(const n of [0,-5,NaN])assert.deepEqual(fpPlan([g('a','')],n,1,[]),[])});
test('completed goals excluded',()=>assert.deepEqual(fpPlan([g('a','',true)],60,1,[]),[]));
test('small budget',()=>assert.equal(fpPlan([g('a',''),g('b','')],1,1,[]).length,1));
test('upper bound',()=>assert.equal(fpPlan([g('a','')],999,1,[])[0].minutes,480));
