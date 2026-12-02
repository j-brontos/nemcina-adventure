import {paintTrail} from './forest-art';
import Phaser from 'phaser';
import {complete, forest, loadProgress, saveProgress} from './campaign';
import {loadRewards, saveReward} from './rewards';
import {speakGerman,stopAudio} from './audio';

type Point = [number, number];
const routes: {coins: Point[]; acorn: Point}[] = [
  {coins:[[250,375],[590,255],[1490,445]], acorn:[930,174]},
  {coins:[[350,360],[1030,358],[1470,425]], acorn:[1370,224]},
  {coins:[[430,435],[760,348],[1100,350]], acorn:[980,280]},
  {coins:[[360,330],[1050,320],[1690,315]], acorn:[1880,278]},
  {coins:[[470,290],[860,430],[1170,296]], acorn:[1340,355]},
];

export function exploration(scene: Phaser.Scene, player: Phaser.Physics.Arcade.Image, index: number) {
  paintTrail(scene,player,index);
  const route=routes[index];
  let coins=0, secret=false, finished=false;
  const hud=scene.add.text(675,77,'',{fontFamily:'system-ui',fontSize:'22px',color:'#173f34',backgroundColor:'#fff5da',padding:{x:10,y:4}}).setScrollFactor(0).setDepth(22);
  const refresh=()=>hud.setText('● '+coins+'/3   '+(secret?'★':'☆'));
  refresh();

  function collectible(point: Point, key: string, take: ()=>void) {
    const item=scene.physics.add.staticImage(point[0],point[1],key);
    item.setDisplaySize(36,36).refreshBody();
    scene.physics.add.overlap(player,item,()=>{
      if (!item.active||finished) return;
      item.disableBody(true,true);
      take(); refresh();
    });
  }
  for(const point of route.coins) collectible(point,'coin',()=>{coins++;});
  collectible(route.acorn,'eicheln',()=>{secret=true;});

  return () => {
    if(finished) return;
    finished=true;
    const level=forest[index], before=loadProgress(), after=complete(level,before);
    const stars=1+Number(coins===route.coins.length)+Number(secret);
    saveProgress(after);
    saveReward(level.id,stars,10+coins+Number(secret)*2);
    player.setVelocity(0);
    const worldWon=forest.every(l=>after.completed.includes(l.id));
    const trophy=worldWon&&index===forest.length-1;
    const panel=scene.add.rectangle(480,263,460,234,0xfff4d8).setStrokeStyle(5,0x775135);
    const title=scene.add.text(480,187,trophy?'HERBSTWALD GERETTET!':'GESCHAFFT!',{fontFamily:'system-ui',fontSize:'28px',fontStyle:'bold',color:'#234d37'}).setOrigin(.5);
    const rewards=scene.add.text(480,246,'★'.repeat(stars)+'☆'.repeat(3-stars)+'   ● '+coins,{fontSize:'32px',color:'#996019'}).setOrigin(.5);
    const map=scene.add.text(480,318,'▶ KARTE',{fontFamily:'system-ui',fontSize:'26px',color:'#fff',backgroundColor:'#285746',padding:{x:24,y:10}}).setOrigin(.5).setInteractive();
    for(const obj of [panel,title,rewards,map])obj.setScrollFactor(0).setDepth(40);
    map.on('pointerdown',()=>{stopAudio();scene.scene.start('campaign');});
    void speakGerman(trophy?'Der Wald ist wieder sicher!':'Das hast du geschafft!');
  };
}
export function worldMedal() {
  const rewards=loadRewards();
  return forest.every(level=>rewards[level.id]?.stars>=1);
}
