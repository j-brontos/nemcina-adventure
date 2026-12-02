import {exploration} from './exploration';
import {answerFeedback} from './feedback';
import Phaser from 'phaser';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
export class Hedgehog extends Phaser.Scene {
 constructor(){super('hedgehog');}
 private feedback!: ReturnType<typeof answerFeedback>;
 private finish!: () => void;
 private player!:Phaser.Physics.Arcade.Image;
 private move!: ReturnType<typeof installControls>;
 private hud!:Phaser.GameObjects.Text;
 private bag=new Inventory();
 private companion!: Phaser.GameObjects.Image;
 private stage=0;private done=false;private direction=0;
 private food=0;
 private foods=['DER APFEL','DIE BIRNE','DIE KASTANIE','DIE BANANE','DIE ORANGE','DIE KIRSCHE'];
 private foodIds=['roter-apfel','gruene-birne','braune-kastanie','banane','orange','kirsche'];
 private tasks=['FINDE DEN IGEL!','NIMM DEN APFEL!','BRING DEM IGEL DEN APFEL!',''];
 private speak(text:string){speakGerman(text);}
 private task(){return this.stage===3?'GEH NACH '+(this.direction===0?'LINKS':'RECHTS')+'!':this.tasks[this.stage];}
 private next(){this.stage++;this.hud.setText('🔊 '+this.task());this.speak(this.task());}
 preload(){for(const id of this.foodIds)if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');}
 create(){
 this.feedback=answerFeedback(this);
 this.bag.clear();const refreshBag=inventoryView(this,this.bag);refreshBag();this.stage=0;this.done=false;this.direction=chooseWord(['LINKS','RECHTS']);this.food=chooseWord(this.foods);const food=['DEN APFEL','DIE BIRNE','DIE KASTANIE','DIE BANANE','DIE ORANGE','DIE KIRSCHE'][this.food];this.tasks[1]='NIMM '+food+'!';this.tasks[2]='BRING DEM IGEL '+food+'!';
 this.cameras.main.setBackgroundColor('#e6cba2');this.physics.world.setBounds(0,0,2200,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<2200;x+=128)ground.create(x,500,'ground');
 for(const [x,y] of [[300,410],[470,350],[640,410],[1000,410],[1170,350],[1340,410]])ground.create(x,y,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.cameras.main.setBounds(0,0,2200,540).startFollow(this.player,true,.1,.1);
 const npc=this.add.image(805,441,'igel').setDisplaySize(60,55).setInteractive();
 this.companion=npc;
 npc.on('pointerdown',()=>{if(this.feedback.busy||this.done||Math.abs(this.player.x-800)>120)return;if(this.stage===0)this.next();else if(this.stage===2&&this.bag.consume(this.foodIds[this.food])){refreshBag();this.next();}else this.speak(this.task());});
 const ids=this.foodIds;const words=this.foods;
 const distractors=Phaser.Utils.Array.Shuffle(ids.map((_,i)=>i).filter(i=>i!==this.food)).slice(0,2);
 Phaser.Utils.Array.Shuffle([this.food,...distractors]).forEach((kind,i)=>{const x=1000+i*170;const item=this.add.image(x,450,ids[kind]).setDisplaySize(55,55).setInteractive();item.on('pointerdown',()=>{if(this.feedback.busy||this.stage!==1||Math.abs(this.player.x-x)>120)return;recordAnswer(words[this.food],kind===this.food);if(kind===this.food){this.bag.add(ids[kind]);refreshBag();item.setVisible(false);item.disableInteractive();this.next();}else{void this.feedback.wrong(words[kind],this.task(),on=>on?item.setTint(0xff5555):item.clearTint());}});});
 for(const x of [220,1900])this.add.image(x,443,'haus').setDisplaySize(78,78);
 this.hud=this.add.text(20,16,'🔊',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
 const repeatInstruction=()=>{if(this.feedback.busy)return;if(this.done)return;this.hud.setText('🔊 '+this.task());this.speak(this.task());};
 this.hud.on('pointerdown',repeatInstruction);
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  this.finish=exploration(this,this.player,4);
  this.move=installControls(this);
  repeatInstruction();
 }
 update(){if(this.done)return;this.move(this.player);
 if(this.stage===3){
   const target=this.player.x+(this.player.flipX?46:-46);
   this.companion.x=Phaser.Math.Linear(this.companion.x,target,.12);
   this.companion.setFlipX(this.player.flipX);
 }
 if(this.stage===3&&((this.direction===0&&this.player.x<260)||(this.direction===1&&this.player.x>1900))){recordAnswer(this.direction===0?'LINKS':'RECHTS',true);this.done=true;this.finish();}}
}
