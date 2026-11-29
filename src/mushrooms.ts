import Phaser from 'phaser';
import {forest,complete,loadProgress,saveProgress} from './campaign';
export class Mushrooms extends Phaser.Scene {
 constructor(){super('mushrooms');}
 private player!:Phaser.Physics.Arcade.Image;
 private keys!:Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private hud!:Phaser.GameObjects.Text;
 private stage=0;private started=false;private done=false;private cooldown=0;
 private targets:number[]=[];
 private names=['ROT','GELB','BLAU','GRÜN'];
 private adjectives=['ROTEN','GELBEN','BLAUEN','GRÜNEN'];
 private speak(text:string){if(!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.85;speechSynthesis.speak(u);}
 private task(){return this.stage===this.targets.length?'GEH ZUM ZIEL!':'SPRING AUF DEN '+this.adjectives[this.targets[this.stage]]+' PILZ!';}
 private refresh(){this.hud.setText('🔊 '+this.task()+'  '+this.stage+'/'+this.targets.length);}
 create(){
 this.stage=0;this.started=false;this.done=false;this.cooldown=0;this.held={left:false,right:false,jump:false};
 this.targets=Phaser.Utils.Array.Shuffle([0,1,2,3]).slice(0,3);
 this.cameras.main.setBackgroundColor('#d9e8bd');this.physics.world.setBounds(0,0,2300,540);
 const palette=[0xd94a45,0xf2c84b,0x4286d4,0x54a85a];
 const g=this.make.graphics({x:0,y:0});
 palette.forEach((c,i)=>{if(!this.textures.exists('mushroom-'+i)){g.fillStyle(0xf5e3bf).fillRoundedRect(35,25,26,35,8);g.fillStyle(c).fillEllipse(48,19,96,38);g.fillStyle(0xffffff).fillCircle(30,15,5).fillCircle(60,12,5);g.generateTexture('mushroom-'+i,96,60);g.clear();}});g.destroy();
 const ground=this.physics.add.staticGroup();for(let x=64;x<2300;x+=128)ground.create(x,500,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 const mushrooms=this.physics.add.staticGroup();
 for(let station=0;station<3;station++){Phaser.Utils.Array.Shuffle([0,1,2,3]).forEach((color,i)=>{const m=mushrooms.create(260+station*620+i*140,430,'mushroom-'+color) as Phaser.Physics.Arcade.Image;m.setData('color',color);m.setData('station',station);});}
 this.physics.add.collider(this.player,mushrooms,(_p,obj)=>{
 const m=obj as Phaser.Physics.Arcade.Image;const body=this.player.body as Phaser.Physics.Arcade.Body;
 if(!this.started||this.done||!body.blocked.down||this.time.now<this.cooldown)return;
 this.cooldown=this.time.now+650;this.player.setVelocityY(-620);
 if(m.getData('station')!==this.stage)return;
 const color=m.getData('color') as number;
 if(color===this.targets[this.stage]){this.stage++;this.refresh();this.speak('Richtig! '+this.task());m.setAlpha(.55);}
 else{this.speak('Falsch. '+this.names[color]+'. '+this.task());m.setTint(0xff7777);this.time.delayedCall(600,()=>m.clearTint());}
 });
 this.cameras.main.setBounds(0,0,2300,540).startFollow(this.player,true,.1,.1);this.keys=this.input.keyboard!.createCursorKeys();
 this.add.text(2150,420,'🏁',{fontSize:'48px'});
 this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive().on('pointerdown',()=>{if(this.done)return;this.started=true;this.refresh();this.speak(this.task());});
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{if('speechSynthesis' in window)speechSynthesis.cancel();this.scene.start('campaign');});
 if(this.input.manager.pointers.length<3)this.input.addPointer(2);
 for(const [x,label,key] of [[45,'◀','left'],[145,'▶','right'],[850,'↑','jump']] as const){const b=this.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10}}).setScrollFactor(0).setDepth(10).setInteractive();b.on('pointerdown',()=>this.held[key]=true);b.on('pointerup',()=>this.held[key]=false);b.on('pointerout',()=>this.held[key]=false);}
 }
 update(){if(!this.started||this.done)return;const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;this.player.setVelocityX(left?-240:right?240:0);const body=this.player.body as Phaser.Physics.Arcade.Body;if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);if(this.stage===this.targets.length&&this.player.x>2150){this.done=true;this.player.setVelocity(0);saveProgress(complete(forest[3],loadProgress()));this.hud.setText('SUPER! ★ LEVEL 4');this.speak('Das hast du geschafft!');}}
}
