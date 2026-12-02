import Phaser from 'phaser';

// The pictures follow the player while the physics body keeps its original size.
export function rainOutfit(scene: Phaser.Scene, player: Phaser.Physics.Arcade.Image) {
  const boots=scene.add.image(0,0,'gummistiefel').setDisplaySize(36,21).setDepth(5).setVisible(false);
  const umbrella=scene.add.image(0,0,'regenschirm').setDisplaySize(56,50).setDepth(5).setVisible(false);
  const sync=()=>{
    boots.setPosition(player.x,player.y+13).setFlipX(player.flipX);
    umbrella.setPosition(player.x+(player.flipX?-9:9),player.y-28).setFlipX(player.flipX);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE,sync);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>scene.events.off(Phaser.Scenes.Events.POST_UPDATE,sync));
  return (stage:number)=>{boots.setVisible(stage>=1);umbrella.setVisible(stage>=2);sync();};
}
