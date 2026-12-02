import {loadArt} from './forest-art';
import {characters,selectedCharacter,selectCharacter} from './characters';
import {inventoryView} from './inventory-view';
import {exploration} from './exploration';
import {answerFeedback} from './feedback';
import Phaser from 'phaser';
import {loadRewards,rewardTotals} from './rewards';
import {Inventory} from './inventory';
import {speakGerman,stopAudio} from './audio';
import {chooseWord,recordAnswer} from './learning';
import {installControls} from './controls';
import {Squirrel} from './squirrel';
import {Rain} from './rain';
import {Mushrooms} from './mushrooms';
import {Hedgehog} from './hedgehog';
import {MissionEngine,bridgeObjectives} from './mission-engine';
import {forest,loadProgress,unlocked} from './campaign';
class CampaignMenu extends Phaser.Scene {
 constructor(){super('campaign');}
 preload(){loadArt(this);}
 create(){
  this.cameras.main.setBackgroundColor('#c5e7dc');
  const g=this.make.graphics({x:0,y:0});
  g.fillStyle(0x8e5522).fillCircle(18,18,17);g.fillStyle(0xffcb49).fillCircle(18,17,14);g.lineStyle(2,0xffe98d).strokeCircle(18,17,10);g.fillStyle(0xffe98d).fillEllipse(17,17,5,14);if(!this.textures.exists('coin'))g.generateTexture('coin',36,36);g.clear();
  g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12);g.fillStyle(0xffffff).fillCircle(35,10,5);!this.textures.exists('dino')&&g.generateTexture('dino',48,40);g.clear();
  g.fillStyle(0x794b34).fillRoundedRect(0,1,128,30,7);
  g.fillStyle(0xaf7750).fillRoundedRect(1,6,126,21,6);
  for(let i=0;i<8;i++){
    const x=8+i*16, y=15+(i%3)*3;
    g.fillStyle(i%2?0xd4a26a:0x916040).fillEllipse(x,y,7,3);
  }
  g.fillStyle(0x517735).fillRoundedRect(0,0,128,11,4);
  for(let x=0;x<128;x+=8)g.fillStyle(x%16?0x91aa43:0xb4bd52).fillEllipse(x+4,3,10,5);
  !this.textures.exists('ground')&&g.generateTexture('ground',128,32);g.clear();
  g.fillStyle(0xb98243).fillRoundedRect(0,0,60,18,3);g.lineStyle(2,0x79502e).strokeRoundedRect(0,0,60,18,3);!this.textures.exists('board')&&g.generateTexture('board',60,18);g.clear();
  g.fillStyle(0x79502e).fillRect(0,0,24,110);!this.textures.exists('gate')&&g.generateTexture('gate',24,110);g.destroy();
  this.add.image(480,270,'mapArt').setDisplaySize(960,540).setDepth(-2);
  this.add.text(480,42,'HERBSTWALD',{fontFamily:'system-ui',fontStyle:'bold',fontSize:'32px',color:'#fff8df',backgroundColor:'#285340',padding:{x:22,y:6}}).setOrigin(.5);
  const progress=loadProgress(), rewards=loadRewards(), totals=rewardTotals(rewards);
  const icons=['blatt','eichhoernchen','gummistiefel','roter-pilz','igel'];
  const points=[[126,325],[299,211],[480,300],[662,193],[832,287]];
  const trail=this.add.graphics().lineStyle(12,0xffdb94,.92);
  trail.beginPath();points.forEach(([x,y],i)=>i?trail.lineTo(x,y):trail.moveTo(x,y));trail.strokePath();
  forest.forEach((level,i)=>{
    const [x,y]=points[i],open=unlocked(level,progress);
    const stop=this.add.circle(x,y,46,open?0xfff0cc:0xc2c5bd).setStrokeStyle(5,open?0x75532e:0x777e70).setData('levelIndex',i);
    this.add.image(x,y,icons[i]).setDisplaySize(60,60).setAlpha(open?1:.45);
    this.add.text(x,y+47,(i+1)+'. '+level.title,{fontFamily:'system-ui',fontStyle:'bold',fontSize:'14px',backgroundColor:'#2d4d39',padding:{x:6,y:4}}).setOrigin(.5,0);
    if(open)stop.setInteractive().on('pointerdown',()=>this.scene.start(['forest','squirrel','rain','mushrooms','hedgehog'][i]));
    else this.add.text(x+26,y-40,'🔒',{fontSize:'22px'});
  });
  this.add.text(35,475,'★ '+totals.stars+'   ● '+totals.coins,{fontSize:'24px',backgroundColor:'#294d39',padding:{x:8,y:5}});
  if(progress.completed.length===5)this.add.image(240,488,'cup').setDisplaySize(48,48);
  characters.forEach((c,i)=>{
    const x=590+i*88,open=progress.completed.length>=c.levels;
    const ring=this.add.circle(x,477,30,i===selectedCharacter()?0xffd460:0xf8efd6);
    this.add.image(x,477,c.texture).setDisplaySize(41,49).setAlpha(open?1:.4);
    if(open)ring.setInteractive().on('pointerdown',()=>{selectCharacter(i);this.scene.restart();});
    else this.add.text(x+11,484,'🔒',{fontSize:'15px'});
  });
 }
}
class Forest extends Phaser.Scene {
 constructor(){super('forest');}

 private feedback!: ReturnType<typeof answerFeedback>;
 private finish!: () => void;
 private player!: Phaser.Physics.Arcade.Image;
 private move!: ReturnType<typeof installControls>;
 private mission=new MissionEngine(bridgeObjectives);
 private hud!: Phaser.GameObjects.Text;
 private bag=new Inventory();
 private refreshBag!: () => void;
 private repaired=false;
 private won=false;
 private checkpoint=90;
 private secretFound=false;
 private requiredBoards=3;
 private objectives=bridgeObjectives;
 private ground!: Phaser.Physics.Arcade.StaticGroup;
 private gate!: Phaser.Physics.Arcade.Image;
 private colorGate!: Phaser.Physics.Arcade.Image;
 private colorSolved=false;
 private colorTarget=0;
 private colorButtons: Phaser.GameObjects.Rectangle[]=[];
 private colors=['ROT','GELB','BLAU'];
 private speak(text:string){speakGerman(text);}
 create(){

 this.feedback=answerFeedback(this);
  this.requiredBoards=Phaser.Math.Between(2,4);this.colorTarget=chooseWord(this.colors);this.colorSolved=false;this.colorButtons=[];
  const number=['','EIN','ZWEI','DREI','VIER'][this.requiredBoards];
  this.objectives=bridgeObjectives.map(o=>o.id==='boards'?{...o,count:this.requiredBoards,instruction:'HOL '+number+' BRETTER!'}:o);
  this.bag.clear();this.mission=new MissionEngine(this.objectives);this.repaired=false;this.won=false;this.checkpoint=90;this.secretFound=false;
  this.cameras.main.setBackgroundColor('#c5e7dc');

  this.physics.world.setBounds(0,0,2400,620);
  this.add.rectangle(1472,540,384,110,0x62b8d7).setDepth(-1);
  this.ground=this.physics.add.staticGroup();
  for(let x=64;x<2400;x+=128)if(x<1280||x>=1664)this.ground.create(x,500,'ground');
  for(const [x,y] of [[250,420],[420,360],[590,300],[760,370],[930,300],[1100,360],[930,220]])this.ground.create(x,y,'ground');
  this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);
  this.physics.add.collider(this.player,this.ground);
  this.gate=this.physics.add.staticImage(1260,429,'gate');this.physics.add.collider(this.player,this.gate);
  this.cameras.main.setBounds(0,0,2400,540).startFollow(this.player,true,.1,.1);
  
  const boards=this.physics.add.staticGroup();
  Phaser.Utils.Array.Shuffle([[250,390],[420,330],[590,270],[760,340],[1100,330]]).slice(0,this.requiredBoards).forEach(([x,y],i)=>{const b=boards.create(x,y,'board') as Phaser.Physics.Arcade.Image;b.setData('id','board-'+i);});
  this.physics.add.overlap(this.player,boards,(_p,o)=>{
   const b=o as Phaser.Physics.Arcade.Image;
   if(this.mission.apply({action:'collect',target:'board',eventId:b.getData('id')})){this.bag.add('board');b.disableBody(true,true);this.refresh();const count=this.mission.progress(this.objectives[0]);this.speak(['Ein Brett','Zwei Bretter','Drei Bretter','Vier Bretter'][count-1]+(count===this.requiredBoards?'. Repariere die Brücke!':''));}
  });
  const cave=this.add.zone(930,185,80,65);this.physics.add.existing(cave,true);
  this.add.text(900,145,'★',{fontSize:'38px',color:'#d8a329'});
  this.physics.add.overlap(this.player,cave,()=>{
   if(this.secretFound)return;
   if(this.mission.apply({action:'discover',target:'cave',eventId:'secret-cave'})){
    this.secretFound=true;this.refresh();this.speak('Du hast die Höhle gefunden!');
   }
  });
  this.add.text(1160,395,'🔨',{fontSize:'42px'}).setInteractive().on('pointerdown',()=>this.repair());
  this.colorGate=this.physics.add.staticImage(1850,429,'gate');this.physics.add.collider(this.player,this.colorGate);
  const palette=[0xd94a45,0xf2c84b,0x4286d4];
  Phaser.Utils.Array.Shuffle([0,1,2]).forEach((color,i)=>{
   const button=this.add.rectangle(1700+i*55,440,44,44,palette[color]).setStrokeStyle(3,0xffffff).setInteractive();
   this.colorButtons[color]=button;
   button.on('pointerdown',()=>this.chooseColor(color));
  });
  this.add.text(1950,420,'🏁',{fontSize:'48px'});
  this.hud=this.add.text(20,16,'🔊',{fontSize:'25px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
  const repeatInstruction=()=>{if(this.feedback.busy)return;this.refresh();this.speak(this.mission.active?.instruction||this.colorInstruction());};
  this.hud.on('pointerdown', repeatInstruction);
  this.refreshBag=inventoryView(this,this.bag);
  this.add.text(810,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{stopAudio();this.scene.start('campaign');});
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,stopAudio);
  this.finish=exploration(this,this.player,0);
  this.move=installControls(this);
  repeatInstruction();
 }
 private refresh(){this.hud.setText('🔊 '+(this.mission.active?.instruction||this.colorInstruction()));this.refreshBag();}
 private colorInstruction(){return this.colorSolved?'GEH ZUM ZIEL!': 'DRÜCK DEN '+['ROTEN','GELBEN','BLAUEN'][this.colorTarget]+' KNOPF!';}
 private chooseColor(color:number){
  if(!this.repaired||this.colorSolved||this.won||this.player.x<1650||this.player.x>1850||this.feedback.busy)return;
  recordAnswer(this.colors[this.colorTarget],color===this.colorTarget);
  if(color===this.colorTarget){this.colorSolved=true;this.colorGate.disableBody(true,true);this.refresh();this.speak('Richtig! Geh zum Ziel!');}
  else{
    const button=this.colorButtons[color], original=button.fillColor;
    void this.feedback.wrong('DER '+['ROTE','GELBE','BLAUE'][color]+' KNOPF',this.colorInstruction(),on=>{
      button.setFillStyle(on?0xe42d39:original).setStrokeStyle(on?7:3,on?0x9a1522:0xffffff);
    });
  }
 }
 private repair(){
  if(this.repaired||Math.abs(this.player.x-1200)>150)return;
  if(this.bag.count('board')<this.requiredBoards){this.speak(this.objectives[0].instruction);return;}
  if(!this.mission.apply({action:'repair',target:'bridge',eventId:'repair-1'})){this.speak(this.objectives[0].instruction);return;}
  this.bag.consume('board',this.requiredBoards);this.repaired=true;this.gate.disableBody(true,true);
  for(const x of [1344,1472,1600])this.ground.create(x,500,'ground');
  this.checkpoint=1200;this.refresh();this.speak('Super! Geh über die Brücke! '+this.colorInstruction());
 }
 update(){
  if(this.won)return;
  this.move(this.player);
  if(this.player.y>570){this.player.setPosition(this.checkpoint,440).setVelocity(0);}
  if(this.player.x>1170&&this.player.x<1260&&this.mission.active?.action==='repair')this.repair();
  if(this.repaired&&this.colorSolved&&this.player.x>1950){this.won=true;this.finish();}
 }
}
const game = new Phaser.Game({type:Phaser.AUTO,parent:'game',width:960,height:540,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{x:0,y:1000},debug:false}},scene:[CampaignMenu,Forest,Squirrel,Rain,Mushrooms,Hedgehog]});

// Local browser tests observe physics while driving the normal UI.
if (['127.0.0.1', 'localhost'].includes(location.hostname)) {
  window.dispatchEvent(new CustomEvent('adventure-ready', {detail: game}));
}
