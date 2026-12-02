import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseWord,loadLearning,recordAnswer,instructionLevel} from '../src/learning.ts';
test('weak vocabulary receives higher selection probability',()=>{
 const words=['ROT','BLAU'];const stats={rot:{correct:0,wrong:10},blau:{correct:10,wrong:0}};
 let first=0;for(let i=0;i<1000;i++)if(chooseWord(words,stats,()=>i/1000)===0)first++;
 assert.ok(first>650&&first<850);
});
test('known words remain selectable and empty lists fail',()=>{
 assert.equal(chooseWord(['ROT','BLAU'],{},()=>.99),1);
 assert.throws(()=>chooseWord([],{}),RangeError);
});
test('answers persist across normalized word casing',()=>{
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');let raw='{}';
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_k,v)=>{raw=v;}}});
 try{recordAnswer('DIE BIRNE',false);recordAnswer('die Birne',true);assert.deepEqual(loadLearning()['die birne'],{correct:1,wrong:1,recent:[false,true]});raw='invalid';assert.deepEqual(loadLearning(),{});}
 finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;}
});

test('instruction difficulty rises and falls with mastery',()=>{
 assert.equal(instructionLevel('ROT',{}),1);
 assert.equal(instructionLevel('ROT',{rot:{correct:4,wrong:1}}),2);
 assert.equal(instructionLevel('ROT',{rot:{correct:10,wrong:1}}),3);
 assert.equal(instructionLevel('ROT',{rot:{correct:10,wrong:5}}),1);
});

test('recent mistakes lower the level of a historically mastered word',()=>{
 const history={correct:85,wrong:5};
 assert.equal(instructionLevel('ROT',{rot:history}),3);
 assert.equal(instructionLevel('ROT',{rot:{...history,recent:[false,false,false,false]}}),1);
});
