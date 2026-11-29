import Phaser from 'phaser';
export function installControls(scene:Phaser.Scene){
 const held={left:false,right:false,jump:false};
 const keys=scene.input.keyboard!.createCursorKeys();
 const reset=()=>{held.left=false;held.right=false;held.jump=false;};
 if(scene.input.manager.pointers.length<3)scene.input.addPointer(3-scene.input.manager.pointers.length);
 for(const [x,label,key] of [[45,'◀','left'],[145,'▶','right'],[850,'↑','jump']] as const){
 const b=scene.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10},color:'#fff'}).setScrollFactor(0).setDepth(10).setInteractive();
 b.on('pointerdown',()=>{held[key]=true;});b.on('pointerup',()=>{held[key]=false;});b.on('pointerout',()=>{held[key]=false;});
 }
 scene.input.on('pointerupoutside',reset);
 scene.game.events.on(Phaser.Core.Events.BLUR,reset);
 scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{reset();scene.input.off('pointerupoutside',reset);scene.game.events.off(Phaser.Core.Events.BLUR,reset);});
 return {keys,held};
}
