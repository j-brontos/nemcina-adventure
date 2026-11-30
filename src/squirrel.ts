import Phaser from 'phaser';
import {saveReward} from './rewards';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer,instructionLevel} from './learning';
import {installControls} from './controls';
import {forest,complete,loadProgress,saveProgress} from './campaign';
export class Squirrel extends Phaser.Scene {
 constructor(){super('squirrel');}
 private player!:Phaser.Physics.Arcade.Image;
 private keys!:Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private difficulty:1|2|3=1;
 private pearColor=2;
 private inventory=new Inventory();
 private count=0;private target=0;private required=2;private done=false;private started=false;
 private hud!:Phaser.GameObjects.Text;
 private words=['DIE KASTANIE','DER APFEL','DIE BIRNE','DIE BANANE','DIE ORANGE','DIE KIRSCHE'];
 private plurals=['KASTANIEN','ÄPFEL','BIRNEN','BANANEN','ORANGEN','KIRSCHEN'];
 private ids=['braune-kastanie','roter-apfel','gruene-birne','banane','orange','kirsche'];
 private speak(text:string){if(this.started)speakGerman(text);}
 private task(){const noun=['EINE KASTANIE','EINEN APFEL','EINE BIRNE','EINE BANANE','EINE ORANGE','EINE KIRSCHE'][this.target];if(this.difficulty===1)return 'BRING MIR '+noun+'!';const number=this.required===2?'ZWEI':'DREI';const adjective=['BRAUNE','ROTE',this.pearColor===6?'GELBE':'GRÜNE','GELBE','ORANGEFARBENE','ROTE'][this.target];return 'BRING MIR '+number+' '+(this.difficulty===3?adjective+' ':'')+this.plurals[this.target]+'!';}
 private refresh(){this.hud.setText('🔊 '+this.task()+' '+this.count+'/'+this.required);}
 preload(){[...this.ids,'gelbe-birne'].forEach(id=>{if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');});}
 create(){
 this.inventory.clear();const refreshBag=inventoryView(this,this.inventory);refreshBag();this.count=0;this.target=chooseWord(this.words);this.difficulty=instructionLevel(this.words[this.target]);this.pearColor=this.difficulty===3&&this.target===2?Phaser.Math.Between(0,1)===1?6:2:2;this.required=this.difficulty===1?1:Phaser.Math.Between(2,3);this.done=false;this.started=false;this.held={left:false,right:false,jump:false};
 this.cameras.main.setBackgroundColor('#d9e8bd');
 const g=this.make.graphics({x:0,y:0});
 if(!this.textures.exists('dino')){g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12);g.generateTexture('dino',48,40);g.clear();}
 if(!this.textures.exists('ground')){g.fillStyle(0x826344).fillRect(0,0,128,32);g.fillStyle(0x5da74b).fillRect(0,0,128,8);g.generateTexture('ground',128,32);}g.destroy();
 this.physics.world.setBounds(0,0,2100,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<2100;x+=128)ground.create(x,500,'ground');
 for(const [x,y] of [[350,410],[520,340],[690,280],[860,350],[1030,410],[1200,340],[1370,280],[1540,350]])ground.create(x,y,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.cameras.main.setBounds(0,0,2100,540).startFollow(this.player,true,.1,.1);
 const group=this.physics.add.staticGroup();const ids=[...this.ids,'gelbe-birne'];const correctKind=this.target===2?this.pearColor:this.target;
 const distractors=Phaser.Utils.Array.Shuffle(this.ids.map((_,i)=>i).filter(i=>i!==this.target)).slice(0,2);
 if(this.difficulty===3&&this.target===2)distractors[0]=correctKind===2?6:2;
 const choices=Phaser.Utils.Array.Shuffle([correctKind,...distractors].flatMap(i=>[i,i,i]));
 const spoken=(kind:number)=>kind===6?'DIE GELBE BIRNE':kind===2&&this.difficulty===3?'DIE GRÜNE BIRNE':this.words[kind];
 choices.forEach((kind,i)=>{const x=280+i*155;const o=group.create(x,450,ids[kind]) as Phaser.Physics.Arcade.Image;o.setDisplaySize(48,48).refreshBody();o.setData('kind',kind);o.setInteractive().on('pointerdown',()=>{if(!this.started||this.done||Math.abs(this.player.x-o.x)>100)return;if(kind===correctKind&&this.count<this.required){recordAnswer(this.words[this.target],true);this.inventory.add(ids[kind]);refreshBag();this.count=this.inventory.count(ids[kind]);o.disableBody(true,true);this.refresh();this.speak(spoken(kind));}else if(kind!==correctKind){recordAnswer(this.words[this.target],false);this.speak('Falsch. '+spoken(kind)+'. '+this.task());o.setTint(0xff5555);this.time.delayedCall(800,()=>o.clearTint());}});});
 const npc=this.add.text(1750,410,'🐿️',{fontSize:'64px'}).setInteractive();npc.on('pointerdown',()=>{if(!this.started||this.done||Math.abs(this.player.x-1750)>120)return;if(this.count!==this.required){this.speak(this.task());return;}if(!this.inventory.consume(ids[correctKind],this.required))return;refreshBag();this.done=true;this.player.setVelocity(0);saveProgress(complete(forest[1],loadProgress()));saveReward(forest[1].id,1,10);this.hud.setText('SUPER! ★ LEVEL 2');this.speak('Danke! Das hast du geschafft!');});
 this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive().on('pointerdown',()=>{if(this.done)return;this.started=true;this.refresh();this.speak(this.task());});
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  const controls=installControls(this,()=>{if(!this.started)this.hud.emit('pointerdown');});this.keys=controls.keys;this.held=controls.held;
 }
 update(){if(!this.started||this.done)return;const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;this.player.setVelocityX(left?-240:right?240:0);const body=this.player.body as Phaser.Physics.Arcade.Body;if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);}
}
