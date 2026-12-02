import {exploration} from './exploration';
import {answerFeedback} from './feedback';
import Phaser from 'phaser';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
export class Mushrooms extends Phaser.Scene {
 constructor(){super('mushrooms');}
 private feedback!: ReturnType<typeof answerFeedback>;
 private finish!: () => void;
 private player!:Phaser.Physics.Arcade.Image;
 private move!: ReturnType<typeof installControls>;
 private hud!:Phaser.GameObjects.Text;
 private stage=0;private done=false;private cooldown=0;
 private targets:number[]=[];
 private names=['ROT','GELB','BLAU','GRÜN'];
 private adjectives=['ROTEN','GELBEN','BLAUEN','GRÜNEN'];
 private speak(text:string){speakGerman(text);}
 private task(){return this.stage===this.targets.length?'GEH ZUM ZIEL!':'SPRING AUF DEN '+this.adjectives[this.targets[this.stage]]+' PILZ!';}
 private refresh(){this.hud.setText('🔊 '+this.task()+'  '+this.stage+'/'+this.targets.length);}
 create(){
 this.feedback=answerFeedback(this);
 this.stage=0;this.done=false;this.cooldown=0;
 const remaining=[0,1,2,3];this.targets=[];for(let i=0;i<3;i++){const index=chooseWord(remaining.map(c=>this.names[c]));this.targets.push(remaining.splice(index,1)[0]);}
 this.cameras.main.setBackgroundColor('#d9e8bd');this.physics.world.setBounds(0,0,2300,540);
 const palette=[0xd94a45,0xf2c84b,0x4286d4,0x54a85a];
 const g=this.make.graphics({x:0,y:0});
 palette.forEach((c,i)=>{if(!this.textures.exists('mushroom-'+i)){g.fillStyle(0xf5e3bf).fillRoundedRect(35,25,26,35,8);g.fillStyle(c).fillEllipse(48,19,96,38);g.fillStyle(0xffffff).fillCircle(30,15,5).fillCircle(60,12,5);g.generateTexture('mushroom-'+i,96,60);g.clear();}});g.destroy();
 const ground=this.physics.add.staticGroup();for(let x=64;x<2300;x+=128)ground.create(x,500,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 const mushrooms=this.physics.add.staticGroup();
 for(let station=0;station<3;station++){Phaser.Utils.Array.Shuffle([0,1,2,3]).forEach((color,i)=>{const m=mushrooms.create(260+station*620+i*140,430,'mushroom-'+color) as Phaser.Physics.Arcade.Image;const cap=m.body as Phaser.Physics.Arcade.StaticBody;cap.checkCollision.down=false;cap.checkCollision.left=false;cap.checkCollision.right=false;m.setData('color',color);m.setData('station',station);});}
 this.physics.add.collider(this.player,mushrooms,(_p,obj)=>{
 const m=obj as Phaser.Physics.Arcade.Image;const body=this.player.body as Phaser.Physics.Arcade.Body;
 if(this.done||this.feedback.busy||!body.blocked.down||!m.body?.touching.up||this.time.now<this.cooldown)return;
 this.cooldown=this.time.now+650;this.player.setVelocityY(-620);
 if(m.getData('station')!==this.stage)return;
 const color=m.getData('color') as number;
 recordAnswer(this.names[this.targets[this.stage]],color===this.targets[this.stage]);
 if(color===this.targets[this.stage]){this.stage++;this.refresh();this.speak('Richtig! '+this.task());m.setAlpha(.55);}
 else{void this.feedback.wrong('DER '+this.adjectives[color].slice(0,-1)+' PILZ',this.task(),on=>on?m.setTint(0xff5555):m.clearTint());}
 });
 this.cameras.main.setBounds(0,0,2300,540).startFollow(this.player,true,.1,.1);
 this.add.text(2150,420,'🏁',{fontSize:'48px'});
 this.hud=this.add.text(20,16,'🔊',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
 const repeatInstruction=()=>{if(this.feedback.busy)return;if(this.done)return;this.refresh();this.speak(this.task());};
 this.hud.on('pointerdown',repeatInstruction);
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  this.finish=exploration(this,this.player,3);
  this.move=installControls(this);
  repeatInstruction();
 }
 update(){if(this.done)return;this.move(this.player);if(this.stage===this.targets.length&&this.player.x>2150){this.done=true;this.finish();}}
}
