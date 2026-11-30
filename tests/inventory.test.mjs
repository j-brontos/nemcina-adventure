import test from 'node:test';
import assert from 'node:assert/strict';
import {Inventory} from '../src/inventory.ts';
test('inventory collects and consumes exact variants atomically',()=>{
 const bag=new Inventory();bag.add('green-pear',2);bag.add('yellow-pear');
 assert.equal(bag.consume('green-pear',3),false);
 assert.equal(bag.count('green-pear'),2);
 assert.equal(bag.consume('green-pear',2),true);
 assert.equal(bag.count('green-pear'),0);
 assert.deepEqual(bag.entries(),[['yellow-pear',1]]);
});
test('inventory rejects invalid quantities and resets',()=>{
 const bag=new Inventory();assert.throws(()=>bag.add('apple',0),RangeError);
 assert.throws(()=>bag.consume('apple',-1),RangeError);
 bag.add('apple');bag.clear();assert.deepEqual(bag.entries(),[]);
});
