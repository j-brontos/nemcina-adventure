import test from 'node:test';
import assert from 'node:assert/strict';
import {award,rewardTotals} from '../src/rewards.ts';
test('replays retain best rewards without accumulating duplicates',()=>{
 let r=award({},'bridge',2,15);r=award(r,'bridge',1,10);r=award(r,'rain',1,10);
 assert.deepEqual(rewardTotals(r),{stars:3,coins:25});
});
test('reward upgrades and invalid inputs',()=>{
 const r=award(award({},'bridge',1,10),'bridge',2,15);
 assert.deepEqual(r.bridge,{stars:2,coins:15});
 assert.throws(()=>award(r,'bridge',4,10),RangeError);
 assert.throws(()=>award(r,'bridge',1,-1),RangeError);
});
