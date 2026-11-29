import test from 'node:test';
import assert from 'node:assert/strict';
import {MissionEngine,bridgeObjectives} from '../src/mission-engine.ts';
import {forest,unlocked,complete,loadProgress,saveProgress} from '../src/campaign.ts';
test('campaign unlocks only sequentially',()=>{
 let p={completed:[]};
 assert.equal(unlocked(forest[0],p),true);
 assert.equal(unlocked(forest[1],p),false);
 assert.deepEqual(complete(forest[4],p),p);
 for(const level of forest){assert.equal(unlocked(level,p),true);p=complete(level,p);}
 assert.equal(p.completed.length,5);
 assert.deepEqual(complete(forest[0],p),p);
});
test('bridge rejects premature repair and duplicate collection',()=>{
 const m=new MissionEngine(bridgeObjectives);
 assert.equal(m.apply({action:'repair',target:'bridge',eventId:'repair'}),false);
 for(let i=0;i<3;i++){const e={action:'collect',target:'board',eventId:'board-'+i};assert.equal(m.apply(e),true);assert.equal(m.apply(e),false);}
 assert.equal(m.active.id,'bridge');
 assert.equal(m.apply({action:'repair',target:'bridge',eventId:'repair'}),true);
 assert.equal(m.done,true);
});
test('optional objective does not block completion',()=>{
 const m=new MissionEngine(bridgeObjectives);
 assert.equal(m.apply({action:'discover',target:'cave',eventId:'secret'}),true);
 assert.equal(m.progress(bridgeObjectives[2]),1);
 assert.equal(m.active.id,'boards');
});
test('randomized board counts remain valid',()=>{
 for(const count of [2,3,4]){
 const objectives=bridgeObjectives.map(o=>o.id==='boards'?{...o,count}:o);
 const m=new MissionEngine(objectives);
 for(let i=0;i<count;i++)assert.equal(m.apply({action:'collect',target:'board',eventId:String(i)}),true);
 assert.equal(m.active.id,'bridge');
 }
});
test('progress survives storage errors and malformed data',()=>{
 const previous=globalThis.localStorage;
 let raw='bad json';
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>raw,setItem:(_k,v)=>{raw=v;}}});
 try{assert.deepEqual(loadProgress(),{completed:[]});saveProgress({completed:['bridge','unknown']});assert.deepEqual(loadProgress(),{completed:['bridge']});}finally{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:previous});}
});
