import Phaser from 'phaser';
import {characters,selectedCharacter} from './characters';

export function loadArt(scene:Phaser.Scene){
  const files:Record<string,string>={vista:'storybook/landscape',mapArt:'herbstwald',starArt:'storybook/star',cup:'storybook/trophy',hero:'storybook/dino'};
  for(const key of ['eicheln','igel','eichhoernchen','vogel','haus','gruener-baum','tannenzapfen','wolke','sonne','roter-pilz','gummistiefel','blatt'])files[key]=key;
  for(const [key,file] of Object.entries(files))if(!scene.textures.exists(key))scene.load.image(key,import.meta.env.BASE_URL+'library/images/'+file+'.webp');
}

export function paintTrail(scene:Phaser.Scene,player:Phaser.Physics.Arcade.Image,index:number){
  const sky=scene.add.image(480,210,'vista').setDisplaySize(1160,455).setScrollFactor(.08,0).setDepth(-12);
  if(index===2)sky.setTint(0xb9cbd7);
  for(let i=0;i<13;i++)scene.add.image(i*175+64,484,'gruener-baum').setOrigin(.5,1).setDisplaySize(140+(i%3)*16,160+(i%4)*18).setScrollFactor(.62,1).setAlpha(.68).setDepth(-4);
  const avatar=scene.add.image(player.x,player.y,characters[selectedCharacter()].texture).setOrigin(.5,1).setDepth(3);
  player.setVisible(false);
  let phase=0,wasAir=false,land=0;
  const sync=(_time:number,delta:number)=>{
    const body=player.body as Phaser.Physics.Arcade.Body;
    const air=!body.blocked.down,walking=Math.abs(body.velocity.x)>1;
    phase+=Math.min(delta,40)*.014;
    if(wasAir&&!air)land=1;
    land=Math.max(0,land-delta/150);wasAir=air;
    avatar.setPosition(player.x,player.y+20-(walking&&!air?Math.abs(Math.sin(phase))*3:0)).setFlipX(player.flipX)
      .setDisplaySize(49+land*5,54-land*6).setAngle(air?Phaser.Math.Clamp(body.velocity.y/100,-5,5):walking?Math.sin(phase)*5:0);
  };
  scene.events.on(Phaser.Scenes.Events.POST_UPDATE,sync);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>scene.events.off(Phaser.Scenes.Events.POST_UPDATE,sync));
}
