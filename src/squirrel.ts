import {exploration} from './exploration';
import {foods,foodTask,foodName,type FoodTask} from './food';
import {answerFeedback} from './feedback';
import Phaser from 'phaser';
import {Inventory} from './inventory';
import {inventoryView} from './inventory-view';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer,instructionLevel} from './learning';
import {installControls} from './controls';
export class Squirrel extends Phaser.Scene {
 constructor(){super('squirrel');}
 private feedback!: ReturnType<typeof answerFeedback>;
 private finish!: () => void;
 private player!:Phaser.Physics.Arcade.Image;
 private move!: ReturnType<typeof installControls>;
 private inventory=new Inventory();
 private count=0;
 private target=0;
 private assignment!: FoodTask;
 private done=false;
 private hud!:Phaser.GameObjects.Text;
 private speak(text:string){speakGerman(text);}
 private task(){return this.assignment.instruction;}
 private refresh(){this.hud.setText('🔊 '+this.task()+' '+this.count+'/'+this.assignment.count);}
 preload(){[...foods.map(f=>f.id),'gelbe-birne'].forEach(id=>{if(!this.textures.exists(id))this.load.image(id,import.meta.env.BASE_URL+'library/images/'+id+'.webp');});}
 create(){
 this.feedback=answerFeedback(this);
 this.inventory.clear();const refreshBag=inventoryView(this,this.inventory);refreshBag();this.count=0;this.target=chooseWord(foods.map(f=>f.name));
 this.assignment=foodTask(this.target,instructionLevel(foods[this.target].name));this.done=false;
 this.cameras.main.setBackgroundColor('#d9e8bd');
 const g=this.make.graphics({x:0,y:0});
 if(!this.textures.exists('dino')){g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12);g.generateTexture('dino',48,40);g.clear();}
 if(!this.textures.exists('ground')){g.fillStyle(0x826344).fillRect(0,0,128,32);g.fillStyle(0x5da74b).fillRect(0,0,128,8);g.generateTexture('ground',128,32);}g.destroy();
 this.physics.world.setBounds(0,0,2100,540);
 const ground=this.physics.add.staticGroup();for(let x=64;x<2100;x+=128)ground.create(x,500,'ground');
 for(const [x,y] of [[350,410],[520,340],[690,280],[860,350],[1030,410],[1200,340],[1370,280],[1540,350]])ground.create(x,y,'ground');
 this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);this.physics.add.collider(this.player,ground);
 this.cameras.main.setBounds(0,0,2100,540).startFollow(this.player,true,.1,.1);
 const group=this.physics.add.staticGroup();
 const assignment=this.assignment;
 assignment.choices.forEach((id,i)=>{
   const item=group.create(280+i*155,450,id) as Phaser.Physics.Arcade.Image;
   item.setDisplaySize(48,48).refreshBody();
   item.setInteractive().on('pointerdown',()=>{
     if(this.done||this.feedback.busy||Math.abs(this.player.x-item.x)>100||this.count>=assignment.count)return;
     const correct=id===assignment.correct;
     recordAnswer(foods[this.target].name,correct);
     if(!correct){
       void this.feedback.wrong(foodName(id,assignment.variants),this.task(),on=>on?item.setTint(0xff5555):item.clearTint());
       return;
     }
     this.inventory.add(id);refreshBag();this.count=this.inventory.count(id);
     item.disableInteractive().disableBody(true,true);this.refresh();this.speak(foodName(id,assignment.variants));
   });
 });
 const npc=this.add.image(1775,438,'eichhoernchen').setDisplaySize(72,78).setInteractive();npc.on('pointerdown',()=>{if(this.done||this.feedback.busy||Math.abs(this.player.x-1750)>120)return;if(this.count!==assignment.count){this.speak(this.task());return;}if(!this.inventory.consume(assignment.correct,assignment.count))return;refreshBag();this.done=true;this.finish();});
 this.hud=this.add.text(20,16,'🔊',{fontSize:'25px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
 const repeatInstruction=()=>{if(this.feedback.busy)return;if(this.done)return;this.refresh();this.speak(this.task());};
 this.hud.on('pointerdown',repeatInstruction);
 this.add.text(850,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  this.finish=exploration(this,this.player,1);
  this.move=installControls(this);
  repeatInstruction();
 }
 update(){if(this.done)return;this.move(this.player);}
}
