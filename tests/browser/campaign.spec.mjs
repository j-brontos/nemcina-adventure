import {test, expect} from '@playwright/test';

test('finish the five quests through the map and restore rewards after reload', async ({page},info)=>{
  test.skip(info.project.name!=='desktop','Movement has a separate four-profile matrix');
  test.setTimeout(240_000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.addEventListener('adventure-ready',e=>window.testGame=e.detail);
    window.played=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      window.played.push({offset:args[1],duration:args[2]});
      return start.apply(this,args);
    };
  });
  await page.goto('/');
  const active=()=>page.evaluate(()=>window.testGame.scene.getScenes(true)[0].sys.settings.key);
  const clickAt=async(x,y)=>{
    const box=await page.locator('canvas').boundingBox();
    await page.mouse.click(box.x+x*box.width/960,box.y+y*box.height/540);
  };
  const wait=async(fn,arg)=>page.waitForFunction(fn,arg,{timeout:8000});
  async function enter(index,key){
    await wait(()=>window.testGame?.scene.getScene('campaign')?.scene.isActive()&&window.testGame.scene.getScene('campaign').children.list.some(o=>o.input?.enabled));
    const pos=await page.evaluate(index=>{
      const s=testGame.scene.getScene('campaign');
      const target=s.children.list.find(o=>o.getData('levelIndex')===index);
      return target?[target.x,target.y]:[480,125+75*index];
    },index);
    await clickAt(...pos);
    await wait(key=>window.testGame.scene.getScene(key)?.scene.isActive()&&window.testGame.scene.getScene(key).player?.body?.blocked.down,key);
  }
  async function walk(x){
    const from=await page.evaluate(()=>window.testGame.scene.getScenes(true)[0].player.x);
    if(Math.abs(x-from)<5)return;
    const right=x>from,key=right?'ArrowRight':'ArrowLeft';
    await page.keyboard.down(key);
    try {
      await wait(({x,right})=>{const s=testGame.scene.getScenes(true)[0];return s.done||s.won||(right?s.player.x>=x:s.player.x<=x);},{x,right});
    } finally {await page.keyboard.up(key);}
  }
  async function jumpTo(x){
    await wait(()=>testGame.scene.getScenes(true)[0].player.body.blocked.down);
    await page.keyboard.press('Space');await walk(x);
    await wait(()=>testGame.scene.getScenes(true)[0].player.body.blocked.down);
  }
  async function clickWorld(x,y){
    // Let the follow camera settle after the approach before translating world coordinates.
    await wait(()=>{const s=testGame.scene.getScenes(true)[0],c=s.cameras.main;return Math.abs(c.scrollX-Math.min(Math.max(0,s.player.x-c.width/2),c.getBounds().width-c.width))<12;});
    const screen=await page.evaluate(({x,y})=>{const c=testGame.scene.getScenes(true)[0].cameras.main;return [x-c.scrollX,y-c.scrollY];},{x,y});
    await clickAt(...screen);
  }
  async function reward(id){
    await wait(id=>JSON.parse(localStorage.getItem('adventure-campaign-v1')||'{}').completed?.includes(id),id);
    const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('adventure-rewards-v1'))[id],id);
    expect(saved.stars).toBeGreaterThanOrEqual(1);
    await clickAt(480,318);
    await expect.poll(active).toBe('campaign');
  }
  await enter(0,'forest');
  await walk(132);
  for(const x of [250,420,590,760,930,1100])await jumpTo(x);
  await walk(1200);await walk(1775);
  const switchPos=await page.evaluate(()=>{const s=testGame.scene.getScene('forest'),o=s.colorButtons[s.colorTarget];return [o.x,o.y];});
  await clickWorld(...switchPos);await walk(1953);await reward('bridge');

  await enter(1,'squirrel');
  const fruit=await page.evaluate(()=>{const s=testGame.scene.getScene('squirrel');return s.children.list.filter(o=>o.input?.enabled&&o.texture?.key===s.assignment.correct).slice(0,s.assignment.count).map(o=>[o.x,o.y]);});
  for(const pos of fruit){await walk(pos[0]);await clickWorld(...pos);}
  await walk(1740);await clickWorld(1770,438);await reward('squirrel');

  await enter(2,'rain');
  for(const [stage,id] of ['gummistiefel','regenschirm'].entries()){
    const data=await page.evaluate(({stage,id})=>{const s=testGame.scene.getScene('rain');return s.children.list.filter(o=>o.input?.enabled&&o.x>=280+stage*650&&o.x<=440+stage*650).map(o=>({x:o.x,y:o.y,key:o.texture?.key,yes:o.texture?.key===id}));},{stage,id});
    if(stage===0){
      const wrong=data.find(o=>!o.yes);
      await walk(wrong.x);await page.evaluate(()=>window.played.length=0);await clickWorld(wrong.x,wrong.y);
      await wait(()=>testGame.scene.getScene('rain').feedback.busy);
      expect(await page.evaluate(()=>testGame.scene.getScene('rain').stage)).toBe(0);
      await wait(()=>!testGame.scene.getScene('rain').feedback.busy);
      const played=await page.evaluate(()=>window.played);
      expect(played).toHaveLength(3);
      expect(played[0].offset).toBe(0);
      expect(played[0].duration).toBeCloseTo(0.597,2);
    }
    const correct=data.find(o=>o.yes);await walk(correct.x);await clickWorld(correct.x,correct.y);
    await wait(stage=>testGame.scene.getScene('rain').stage===stage+1,stage);
  }
  await walk(1553);await reward('rain');

  await enter(3,'mushrooms');
  for(const stage of [0,1,2]){
    const x=await page.evaluate(stage=>{const s=testGame.scene.getScene('mushrooms');return s.children.list.find(o=>o.getData('station')===stage&&o.getData('color')===s.targets[stage]).x;},stage);
    await walk(x);
    await wait(()=>testGame.scene.getScene('mushrooms').player.body.blocked.down);
    await page.keyboard.press('Space');
    await wait(stage=>testGame.scene.getScene('mushrooms').stage>stage,stage);
  }
  await walk(2160);await reward('mushrooms');

  await enter(4,'hedgehog');
  await walk(780);await clickWorld(805,441);
  const meal=await page.evaluate(()=>{const s=testGame.scene.getScene('hedgehog');const o=s.children.list.find(o=>o.input?.enabled&&o.texture?.key===s.foodIds[s.food]);return [o.x,o.y];});
  await walk(meal[0]);await clickWorld(...meal);await walk(780);await clickWorld(805,441);
  const direction=await page.evaluate(()=>testGame.scene.getScene('hedgehog').direction);
  await walk(direction===0?250:1910);await reward('hedgehog');
  await page.reload();await wait(()=>window.testGame?.scene.getScene('campaign')?.scene.isActive());
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('adventure-campaign-v1')).completed)).toEqual(['bridge','squirrel','rain','mushrooms','hedgehog']);
  expect(errors).toEqual([]);
});
