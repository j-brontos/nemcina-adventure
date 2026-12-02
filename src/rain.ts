import {rainOutfit} from './outfit';
import {exploration} from './exploration';
import {answerFeedback} from './feedback';
import Phaser from 'phaser';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
export class Rain extends Phaser.Scene {
 constructor(){super('rain');}
 private feedback!: ReturnType<typeof answerFeedback>;
 private finish!: () => void;
 private player!:Phaser.Physics.Arcade.Image;
 private move!: ReturnType<typeof installControls>;
 private hud!:Phaser.GameObjects.Text;
 private gate!:Phaser.Physics.Arcade.Image;
 private bag=new Inventory();
 private stage=0;private done=false;
 private words=['DIE GUMMISTIEFEL','DER REGENSCHIRM','DER HUT','DIE REGENJACKE','DER SCHAL','DIE HANDSCHUHE'];
 private ids=['gummistiefel','regenschirm','schwarzer-hut','regenjacke','schal','handschuhe'];
 preload(){for(const id of this.ids)if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');}
 private tasks=['ZIEH DIE GUMMISTIEFEL AN!','NIMM DEN REGENSCHIRM!','GEH ZUM ZIEL!'];
 private speak(text:string){speakGerman(text);}
 create(){
 this.feedback=answerFeedback(this);
 this.bag.clear();const refreshBag=inventoryView(this,this.bag);refreshBag();this.stage=0;this.done=false;
 this.cameras.main.setBackgroundColor('#a9c3d2');
 this.physics.world.setBounds(0,0,1800,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<1800;x+=128)ground.create(x,500,'ground');
 for(let x=600;x<1050;x+=90)this.add.ellipse(x,478,100,14,0x4e9ac0);
 for(let i=0;i<80;i++){const drop=this.add.rectangle(Phaser.Math.Between(0,1800),Phaser.Math.Between(0,450),2,16,0x6b9fb9,.65);this.tweens.add({targets:drop,y:480,duration:Phaser.Math.Between(450,1000),repeat:-1});}
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 const equip=rainOutfit(this,this.player);
 this.gate=this.physics.add.staticImage(550,429,'gate');this.physics.add.collider(this.player,this.gate);
 this.cameras.main.setBounds(0,0,1800,540).startFollow(this.player,true,.1,.1);

 for(const station of [0,1]){
 const distractors=Phaser.Utils.Array.Shuffle(this.ids.map((_,i)=>i).filter(i=>i!==station)).slice(0,2);
 Phaser.Utils.Array.Shuffle([station,...distractors]).forEach((kind,i)=>{
 const x=station*650+280+i*80;
 const b=this.add.image(x,435,this.ids[kind]).setDisplaySize(64,64).setInteractive();
 b.on('pointerdown',()=>{
 if(this.done||this.feedback.busy||this.stage!==station||Math.abs(this.player.x-x)>150)return;
 recordAnswer(this.words[station],kind===station);
 if(kind!==station){void this.feedback.wrong(this.words[kind],this.tasks[this.stage],on=>on?b.setTint(0xff5555):b.clearTint());return;}
 this.bag.add(this.ids[kind]);refreshBag();this.stage++;equip(this.stage);this.hud.setText('🔊 '+this.tasks[this.stage]);this.speak('Richtig! '+this.words[kind]+'. '+this.tasks[this.stage]);
 if(this.stage===1){
   for(const [x,y] of [[725,410],[865,350],[990,320],[1110,388]])ground.create(x,y,'ground');
 }
 this.gate.disableBody(true,true);if(this.stage===1){this.gate=this.physics.add.staticImage(1200,429,'gate');this.physics.add.collider(this.player,this.gate);}
 
 });
 });
 }
 this.add.text(1550,420,'🏁',{fontSize:'48px'});
 this.hud=this.add.text(20,16,'🔊',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
 const repeatInstruction=()=>{if(this.feedback.busy)return;if(this.done)return;this.hud.setText('🔊 '+this.tasks[this.stage]);this.speak(this.tasks[this.stage]);};
 this.hud.on('pointerdown',repeatInstruction);
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  this.finish=exploration(this,this.player,2);
  this.move=installControls(this);
  repeatInstruction();
 }
 update(){if(this.done)return;this.move(this.player);if(this.stage===2&&this.bag.count(this.ids[0])>0&&this.bag.count(this.ids[1])>0&&this.player.x>1550){this.done=true;this.finish();}}
}
