import Phaser from 'phaser';
import {forest,complete,loadProgress,saveProgress} from './campaign';
export class Squirrel extends Phaser.Scene {
 constructor(){super('squirrel');}
 private player!:Phaser.Physics.Arcade.Image;
 private keys!:Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private count=0;private target=0;private required=2;private done=false;private started=false;
 private hud!:Phaser.GameObjects.Text;
 private words=['DIE KASTANIE','DER APFEL','DIE BIRNE'];
 private plurals=['KASTANIEN','ÄPFEL','BIRNEN'];
 private speak(text:string){if(!('speechSynthesis' in window))return; speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='de-DE';u.rate=.85;speechSynthesis.speak(u);}
 private task(){return 'BRING MIR '+['','','ZWEI','DREI'][this.required]+' '+this.plurals[this.target]+'!';}
 private refresh(){this.hud.setText('🔊 '+this.task()+' '+this.count+'/'+this.required);}
 preload(){['braune-kastanie','roter-apfel','gruene-birne'].forEach(id=>this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp'));}
 create(){
 this.count=0;this.target=Phaser.Math.Between(0,2);this.required=Phaser.Math.Between(2,3);this.done=false;this.started=false;this.held={left:false,right:false,jump:false};
 this.cameras.main.setBackgroundColor('#d9e8bd');
 const g=this.make.graphics({x:0,y:0});
 if(!this.textures.exists('dino')){g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12);g.generateTexture('dino',48,40);g.clear();}
 if(!this.textures.exists('ground')){g.fillStyle(0x826344).fillRect(0,0,128,32);g.fillStyle(0x5da74b).fillRect(0,0,128,8);g.generateTexture('ground',128,32);}g.destroy();
 this.physics.world.setBounds(0,0,2100,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<2100;x+=128)ground.create(x,500,'ground');
 for(const [x,y] of [[350,410],[520,340],[690,280],[860,350],[1030,410],[1200,340],[1370,280],[1540,350]])ground.create(x,y,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.cameras.main.setBounds(0,0,2100,540).startFollow(this.player,true,.1,.1);this.keys=this.input.keyboard!.createCursorKeys();
 const group=this.physics.add.staticGroup();const ids=['braune-kastanie','roter-apfel','gruene-birne'];
 const choices=Phaser.Utils.Array.Shuffle([0,0,0,1,1,1,2,2,2]);
 choices.forEach((kind,i)=>{const x=280+i*155;const o=group.create(x,450,ids[kind]) as Phaser.Physics.Arcade.Image;o.setDisplaySize(48,48).refreshBody();o.setData('kind',kind);o.setInteractive().on('pointerdown',()=>{if(!this.started||this.done||Math.abs(this.player.x-o.x)>100)return;if(kind===this.target&&this.count<this.required){this.count++;o.disableBody(true,true);this.refresh();this.speak(this.words[kind]);}else if(kind!==this.target){this.speak('Falsch. '+this.words[kind]+'. '+this.task());o.setTint(0xff5555);this.time.delayedCall(800,()=>o.clearTint());}});});
 const npc=this.add.text(1750,410,'🐿️',{fontSize:'64px'}).setInteractive();npc.on('pointerdown',()=>{if(!this.started||this.done||Math.abs(this.player.x-1750)>120)return;if(this.count!==this.required){this.speak(this.task());return;}this.done=true;this.player.setVelocity(0);saveProgress(complete(forest[1],loadProgress()));this.hud.setText('SUPER! ★ LEVEL 2');this.speak('Danke! Das hast du geschafft!');});
 this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive().on('pointerdown',()=>{if(this.done)return;this.started=true;this.refresh();this.speak(this.task());});
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{if('speechSynthesis' in window)speechSynthesis.cancel();this.scene.start('campaign');});
 if(this.input.manager.pointers.length<3)this.input.addPointer(2);
 for(const [x,label,key] of [[45,'◀','left'],[145,'▶','right'],[850,'↑','jump']] as const){const b=this.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10}}).setScrollFactor(0).setDepth(10).setInteractive();b.on('pointerdown',()=>this.held[key]=true);b.on('pointerup',()=>this.held[key]=false);b.on('pointerout',()=>this.held[key]=false);}
 }
 update(){if(!this.started||this.done)return;const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;this.player.setVelocityX(left?-240:right?240:0);const body=this.player.body as Phaser.Physics.Arcade.Body;if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);}
}
