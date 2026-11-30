import Phaser from 'phaser';
import {saveReward} from './rewards';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
import {forest,complete,loadProgress,saveProgress} from './campaign';
export class Hedgehog extends Phaser.Scene {
 constructor(){super('hedgehog');}
 private player!:Phaser.Physics.Arcade.Image;
 private keys!:Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private hud!:Phaser.GameObjects.Text;
 private bag=new Inventory();
 private stage=0;private started=false;private done=false;private direction=0;
 private food=0;
 private foods=['DER APFEL','DIE BIRNE','DIE KASTANIE','DIE BANANE','DIE ORANGE','DIE KIRSCHE'];
 private foodIds=['roter-apfel','gruene-birne','braune-kastanie','banane','orange','kirsche'];
 private tasks=['FINDE DEN IGEL!','NIMM DEN APFEL!','BRING DEM IGEL DEN APFEL!',''];
 private speak(text:string){if(this.started)speakGerman(text);}
 private task(){return this.stage===3?'GEH NACH '+(this.direction===0?'LINKS':'RECHTS')+'!':this.tasks[this.stage];}
 private next(){this.stage++;this.hud.setText('🔊 '+this.task());this.speak(this.task());}
 preload(){for(const id of this.foodIds)if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');}
 create(){
 this.bag.clear();const refreshBag=inventoryView(this,this.bag);refreshBag();this.stage=0;this.started=false;this.done=false;this.direction=chooseWord(['LINKS','RECHTS']);this.food=chooseWord(this.foods);const food=['DEN APFEL','DIE BIRNE','DIE KASTANIE','DIE BANANE','DIE ORANGE','DIE KIRSCHE'][this.food];this.tasks[1]='NIMM '+food+'!';this.tasks[2]='BRING DEM IGEL '+food+'!';this.held={left:false,right:false,jump:false};
 this.cameras.main.setBackgroundColor('#e6cba2');this.physics.world.setBounds(0,0,2200,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<2200;x+=128)ground.create(x,500,'ground');
 for(const [x,y] of [[300,410],[470,350],[640,410],[1000,410],[1170,350],[1340,410]])ground.create(x,y,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.cameras.main.setBounds(0,0,2200,540).startFollow(this.player,true,.1,.1);
 const npc=this.add.text(780,420,'🦔',{fontSize:'48px'}).setInteractive();
 npc.on('pointerdown',()=>{if(!this.started||this.done||Math.abs(this.player.x-800)>120)return;if(this.stage===0)this.next();else if(this.stage===2&&this.bag.consume(this.foodIds[this.food])){refreshBag();this.next();}else this.speak(this.task());});
 const ids=this.foodIds;const words=this.foods;
 const distractors=Phaser.Utils.Array.Shuffle(ids.map((_,i)=>i).filter(i=>i!==this.food)).slice(0,2);
 Phaser.Utils.Array.Shuffle([this.food,...distractors]).forEach((kind,i)=>{const x=1000+i*170;const item=this.add.image(x,450,ids[kind]).setDisplaySize(55,55).setInteractive();item.on('pointerdown',()=>{if(!this.started||this.stage!==1||Math.abs(this.player.x-x)>120)return;recordAnswer(words[this.food],kind===this.food);if(kind===this.food){this.bag.add(ids[kind]);refreshBag();item.setVisible(false);item.disableInteractive();this.next();}else{item.setTint(0xff5555);this.speak('Falsch. '+words[kind]+'. '+this.task());this.time.delayedCall(800,()=>item.clearTint());}});});
 this.add.text(220,420,'🏠',{fontSize:'48px'});this.add.text(1900,420,'🏠',{fontSize:'48px'});
 this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#fff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive().on('pointerdown',()=>{if(this.done)return;this.started=true;this.hud.setText('🔊 '+this.task());this.speak(this.task());});
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  const controls=installControls(this,()=>{if(!this.started)this.hud.emit('pointerdown');});this.keys=controls.keys;this.held=controls.held;
 }
 update(){if(!this.started||this.done)return;const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;this.player.setVelocityX(left?-240:right?240:0);const body=this.player.body as Phaser.Physics.Arcade.Body;if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);if(this.stage===3&&((this.direction===0&&this.player.x<260)||(this.direction===1&&this.player.x>1900))){recordAnswer(this.direction===0?'LINKS':'RECHTS',true);this.done=true;this.player.setVelocity(0);saveProgress(complete(forest[4],loadProgress()));saveReward(forest[4].id,1,10);this.hud.setText('SUPER! ★ HERBSTWALD');this.speak('Du hast den Igel gerettet!');}}
}
