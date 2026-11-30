import Phaser from 'phaser';
export function installControls(scene:Phaser.Scene,onStart?:()=>void){
 const held={left:false,right:false,jump:false};
 const keys=scene.input.keyboard!.createCursorKeys();
 const owners=new Map<number,keyof typeof held>();
 const sync=()=>{for(const key of ['left','right','jump'] as const)held[key]=Array.from(owners.values()).includes(key);};
 const reset=()=>{owners.clear();sync();};
 const release=(p:Phaser.Input.Pointer)=>{owners.delete(p.id);sync();};
 if(scene.input.manager.pointers.length<4)scene.input.addPointer(4-scene.input.manager.pointers.length);
 for(const [x,label,key] of [[85,'◀','left'],[195,'▶','right'],[875,'↑','jump']] as const){
  const b=scene.add.rectangle(x,480,100,100,0x254f48,.9).setScrollFactor(0).setDepth(100).setInteractive();
  scene.add.text(x,480,label,{fontSize:'44px',color:'#fff'}).setOrigin(.5).setScrollFactor(0).setDepth(101);
  b.on('pointerdown',(p:Phaser.Input.Pointer)=>{onStart?.();owners.set(p.id,key);sync();});
 }
 scene.input.on('pointerup',release);scene.input.on('pointerupoutside',release);
 scene.game.events.on(Phaser.Core.Events.BLUR,reset);
 const start=()=>onStart?.();scene.input.keyboard?.on('keydown',start);
 scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{reset();scene.input.off('pointerup',release);scene.input.off('pointerupoutside',release);scene.input.keyboard?.off('keydown',start);scene.game.events.off(Phaser.Core.Events.BLUR,reset);});
 return {keys,held};
}
