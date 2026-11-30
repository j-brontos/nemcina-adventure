import Phaser from 'phaser';
import {saveReward} from './rewards';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
import {forest,complete,loadProgress,saveProgress} from './campaign';
export class Rain extends Phaser.Scene {
 constructor(){super('rain');}
 private player!:Phaser.Physics.Arcade.Image;
 private keys!:Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private hud!:Phaser.GameObjects.Text;
 private gate!:Phaser.Physics.Arcade.Image;
 private bag=new Inventory();
 private stage=0;private started=false;private done=false;
 private words=['DIE GUMMISTIEFEL','DER REGENSCHIRM','DER HUT','DIE REGENJACKE','DER SCHAL','DIE HANDSCHUHE'];
 private ids=['gummistiefel','regenschirm','schwarzer-hut','regenjacke','schal','handschuhe'];
 preload(){for(const id of this.ids)if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');}
 private tasks=['ZIEH DIE GUMMISTIEFEL AN!','NIMM DEN REGENSCHIRM!','GEH ZUM ZIEL!'];
 private speak(text:string){if(this.started)speakGerman(text);}
 create(){
 this.bag.clear();const refreshBag=inventoryView(this,this.bag);refreshBag();this.stage=0;this.started=false;this.done=false;this.held={left:false,right:false,jump:false};
 this.cameras.main.setBackgroundColor('#a9c3d2');
 this.physics.world.setBounds(0,0,1800,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<1800;x+=128)ground.create(x,500,'ground');
 for(let x=600;x<1050;x+=90)this.add.ellipse(x,478,100,14,0x4e9ac0);
 for(let i=0;i<80;i++){const drop=this.add.rectangle(Phaser.Math.Between(0,1800),Phaser.Math.Between(0,450),2,16,0x6b9fb9,.65);this.tweens.add({targets:drop,y:480,duration:Phaser.Math.Between(450,1000),repeat:-1});}
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.gate=this.physics.add.staticImage(550,429,'gate');this.physics.add.collider(this.player,this.gate);
 this.cameras.main.setBounds(0,0,1800,540).startFollow(this.player,true,.1,.1);
 const icons=['👢','☂️','🎩','🧥','🧣','🧤'];
 for(const station of [0,1]){
 const distractors=Phaser.Utils.Array.Shuffle(this.ids.map((_,i)=>i).filter(i=>i!==station)).slice(0,2);
 Phaser.Utils.Array.Shuffle([station,...distractors]).forEach((kind,i)=>{
 const x=station*650+280+i*80;
 const b=this.add.image(x,435,this.ids[kind]).setDisplaySize(64,64).setInteractive();
 b.on('pointerdown',()=>{
 if(!this.started||this.done||this.stage!==station||Math.abs(this.player.x-x)>150)return;
 recordAnswer(this.words[station],kind===station);
 if(kind!==station){b.setTint(0xff5555);this.speak('Falsch. '+this.words[kind]+'. '+this.tasks[this.stage]);this.time.delayedCall(900,()=>b.clearTint());return;}
 this.bag.add(this.ids[kind]);refreshBag();this.stage++;this.hud.setText('🔊 '+this.tasks[this.stage]);this.speak('Richtig! '+this.words[kind]+'. '+this.tasks[this.stage]);
 this.gate.disableBody(true,true);if(this.stage===1){this.gate=this.physics.add.staticImage(1200,429,'gate');this.physics.add.collider(this.player,this.gate);}
 
 });
 });
 }
 this.add.text(1550,420,'🏁',{fontSize:'48px'});
 this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive().on('pointerdown',()=>{if(this.done)return;this.started=true;this.hud.setText('🔊 '+this.tasks[this.stage]);this.speak(this.tasks[this.stage]);});
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  const controls=installControls(this,()=>{if(!this.started)this.hud.emit('pointerdown');});this.keys=controls.keys;this.held=controls.held;
 }
 update(){if(!this.started||this.done)return;const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;this.player.setVelocityX(left?-240:right?240:0);const body=this.player.body as Phaser.Physics.Arcade.Body;if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);if(this.stage===2&&this.bag.count(this.ids[0])>0&&this.bag.count(this.ids[1])>0&&this.player.x>1550){this.done=true;this.player.setVelocity(0);saveProgress(complete(forest[2],loadProgress()));saveReward(forest[2].id,1,10);this.hud.setText('SUPER! ★ LEVEL 3');this.speak('Das hast du geschafft!');}}
}
