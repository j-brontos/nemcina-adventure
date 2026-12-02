import {test, expect} from '@playwright/test';

const scenes = ['forest', 'squirrel', 'rain', 'mushrooms', 'hedgehog'];
const completed = ['bridge', 'squirrel', 'rain', 'mushrooms', 'hedgehog'];

async function pointOnCanvas(page, x, y) {
  const box = await page.locator('canvas').boundingBox();
  return {x: box.x + x * box.width / 960, y: box.y + y * box.height / 540};
}
async function pointOnButton(page, action) {
  const box = await page.locator('[data-action="'+action+'"]').boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
  const canvas = await page.locator('canvas').boundingBox();
  expect(box.y + 1).toBeGreaterThanOrEqual(canvas.y + canvas.height);
  return {x: box.x + box.width/2, y: box.y + box.height/2};
}
const position = page => page.evaluate(() => {
  const scene = window.testGame.scene.getScenes(true)[0];
  return {x: scene.player.x, y: scene.player.y, vx: scene.player.body.velocity.x, floor: scene.player.body.blocked.down};
});
async function waitForMotion(page, limits) {
  await page.waitForFunction(({axis, below, above, floor, velocity}) => {
    const player = window.testGame.scene.getScenes(true)[0].player;
    if (floor) return player.body.blocked.down && Math.abs(player.body.velocity.y) < 1;
    if (velocity !== undefined) return player.body.velocity.x === velocity;
    return below !== undefined ? player[axis] < below : player[axis] > above;
  }, limits, {timeout: 5000});
}
for (const [index, scene] of scenes.entries()) {
  test(scene+' moves immediately, jumps, stops and releases on exit', async ({page}, info) => {
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(ids => {
      localStorage.setItem('adventure-campaign-v1', JSON.stringify({completed: ids}));
      window.addEventListener('adventure-ready', e => window.testGame = e.detail);
    }, completed.slice(0,index));
    await page.goto('/');
    await page.waitForFunction(() => window.testGame?.scene.getScene('campaign')?.children.list.some(o => o.input?.enabled));
    const stop=await page.evaluate(i=>{const o=testGame.scene.getScene('campaign').children.list.find(o=>o.getData('levelIndex')===i);return [o.x,o.y];},index);
    const enter = await pointOnCanvas(page,...stop);
    if (info.project.use.hasTouch) await page.touchscreen.tap(enter.x,enter.y);
    else await page.mouse.click(enter.x, enter.y);
    await page.waitForFunction(key => window.testGame.scene.getScene(key)?.player?.body?.blocked.down, scene);
    const start = await position(page);
    const right = await pointOnButton(page,'right'), jump = await pointOnButton(page,'jump');
    if (info.project.name === 'touch') {
      const client = await page.context().newCDPSession(page);
      const touch = (type, points) => client.send('Input.dispatchTouchEvent', {type, touchPoints:points});
      await touch('touchStart',[{...right,id:1}]);
      await waitForMotion(page,{axis:'x', above: start.x+16});
      await touch('touchStart',[{...right,id:1},{...jump,id:2}]);
      await waitForMotion(page,{axis:'y', below: start.y-12});
      await touch('touchEnd',[{...jump,id:2}]);
      expect((await position(page)).vx).toBe(240);
      await touch('touchEnd',[]);
    } else {
      if (info.project.use.hasTouch) {
        await page.touchscreen.tap(jump.x,jump.y);
        await waitForMotion(page,{axis:'y', below: start.y-10});
        await waitForMotion(page,{floor:true});
        await page.mouse.move(right.x,right.y); await page.mouse.down();
      } else await page.keyboard.down('ArrowRight');
      await waitForMotion(page,{axis:'x', above: start.x+12});
      await page.keyboard.press('Space');
      await waitForMotion(page,{axis:'y', below: start.y-8});
      expect((await position(page)).vx).toBe(240);
      await page.mouse.up(); await page.keyboard.up('ArrowRight');
    }
    await waitForMotion(page,{velocity:0});
    const stopped = await position(page);
    await page.keyboard.down('ArrowLeft');
    await waitForMotion(page,{axis:'x', below: stopped.x-8});
    await page.keyboard.up('ArrowLeft');
    await waitForMotion(page,{velocity:0});
    if (scene==='forest') await page.screenshot({path: info.outputPath('forest.png')});
    const home = await pointOnCanvas(page,scene==='forest'?835:875,40);
    await page.mouse.click(home.x,home.y);
    await expect(page.locator('#controls')).toBeHidden();
    expect(errors).toEqual([]);
  });
}
