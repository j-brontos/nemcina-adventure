import test from 'node:test';
import assert from 'node:assert/strict';
import {foods,foodTask} from '../src/food.ts';
test('every fruit, quantity and color has enough targets and a meaningful contrast',()=>{
  let seed=127;
  const random=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
  for(let n=0;n<40;n++)for(const target of foods.keys())for(const difficulty of [1,2,3]){
    const assignment=foodTask(target,difficulty,random);
    assert.ok(assignment.choices.filter(x=>x===assignment.correct).length>=assignment.count);
    assert.equal(new Set(assignment.choices).size,3);
    if(assignment.variants)for(const id of ['gelbe-birne','gruene-birne'])assert.ok(assignment.choices.includes(id));
    assert.equal(assignment.count===1,difficulty===1);
    assert.equal(/GELBE|GRÜNE/.test(assignment.instruction),assignment.variants);
  }
});
