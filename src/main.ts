import Phaser from 'phaser';
import {Squirrel} from './squirrel';
import {Rain} from './rain';
import {Mushrooms} from './mushrooms';
import {Hedgehog} from './hedgehog';
import {MissionEngine,bridgeObjectives} from './mission-engine';
import {forest,complete,loadProgress,saveProgress,unlocked} from './campaign';
class CampaignMenu extends Phaser.Scene {
 constructor(){super('campaign');}
 create(){
  this.cameras.main.setBackgroundColor('#c5e7dc');
  this.add.text(480,45,'HERBSTWALD',{fontSize:'40px',color:'#163c30'}).setOrigin(.5);
  const progress=loadProgress();
  forest.forEach((level,i)=>{
   const open=unlocked(level,progress), ready=true;
   const label=(progress.completed.includes(level.id)?'★ ':open?'▶ ':'🔒 ')+(i+1)+'. '+level.title;
   const button=this.add.text(480,125+i*75,label,{fontSize:'26px',color:open&&ready?'#ffffff':'#53685e',backgroundColor:open&&ready?'#254f48':'#dce8dc',padding:{x:18,y:12}}).setOrigin(.5);
   if(open&&ready)button.setInteractive().on('pointerdown',()=>this.scene.start(['forest','squirrel','rain','mushrooms','hedgehog'][i]));
   if(!ready)this.add.text(810,125+i*75,'BALD',{fontSize:'16px',color:'#53685e'}).setOrigin(.5);
  });
 }
}
class Forest extends Phaser.Scene {
 constructor(){super('forest');}

 private player!: Phaser.Physics.Arcade.Image;
 private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
 private held={left:false,right:false,jump:false};
 private mission=new MissionEngine(bridgeObjectives);
 private hud!: Phaser.GameObjects.Text;
 private inventory!: Phaser.GameObjects.Text;
 private started=false;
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
 private feedbackUntil=0;
 private colors=['ROT','GELB','BLAU'];
 private speak(text:string){
  if(!this.started||!('speechSynthesis' in window))return;
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text.toLocaleLowerCase('de-DE'));u.lang='de-DE';u.rate=.85;
  const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(voice)u.voice=voice;
  window.speechSynthesis.speak(u);
 }
 create(){
  this.held={left:false,right:false,jump:false};
  this.requiredBoards=Phaser.Math.Between(2,4);this.colorTarget=Phaser.Math.Between(0,2);this.colorSolved=false;this.feedbackUntil=0;
  const number=['','EIN','ZWEI','DREI','VIER'][this.requiredBoards];
  this.objectives=bridgeObjectives.map(o=>o.id==='boards'?{...o,count:this.requiredBoards,instruction:'HOL '+number+' BRETTER!'}:o);
  this.mission=new MissionEngine(this.objectives);this.started=false;this.repaired=false;this.won=false;this.checkpoint=90;this.secretFound=false;
  this.cameras.main.setBackgroundColor('#c5e7dc');
  const g=this.make.graphics({x:0,y:0});
  g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12);g.fillStyle(0xffffff).fillCircle(35,10,5);!this.textures.exists('dino')&&g.generateTexture('dino',48,40);g.clear();
  g.fillStyle(0x826344).fillRect(0,0,128,32);g.fillStyle(0x5da74b).fillRect(0,0,128,8);!this.textures.exists('ground')&&g.generateTexture('ground',128,32);g.clear();
  g.fillStyle(0xb98243).fillRoundedRect(0,0,60,18,3);g.lineStyle(2,0x79502e).strokeRoundedRect(0,0,60,18,3);!this.textures.exists('board')&&g.generateTexture('board',60,18);g.clear();
  g.fillStyle(0x79502e).fillRect(0,0,24,110);!this.textures.exists('gate')&&g.generateTexture('gate',24,110);g.destroy();
  this.physics.world.setBounds(0,0,2400,620);
  for(let x=100;x<2400;x+=190){this.add.rectangle(x,300,24,260,0x91b69a).setDepth(-2);this.add.circle(x,190,80,0x9ac8a1).setDepth(-2);}
  this.add.rectangle(1472,540,384,110,0x62b8d7).setDepth(-1);
  this.ground=this.physics.add.staticGroup();
  for(let x=64;x<2400;x+=128)if(x<1280||x>=1664)this.ground.create(x,500,'ground');
  for(const [x,y] of [[250,420],[420,360],[590,300],[760,370],[930,300],[1100,360],[930,220]])this.ground.create(x,y,'ground');
  this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);
  this.physics.add.collider(this.player,this.ground);
  this.gate=this.physics.add.staticImage(1260,429,'gate');this.physics.add.collider(this.player,this.gate);
  this.cameras.main.setBounds(0,0,2400,540).startFollow(this.player,true,.1,.1);
  this.keys=this.input.keyboard!.createCursorKeys();
  const boards=this.physics.add.staticGroup();
  Phaser.Utils.Array.Shuffle([[250,390],[420,330],[590,270],[760,340],[1100,330]]).slice(0,this.requiredBoards).forEach(([x,y],i)=>{const b=boards.create(x,y,'board') as Phaser.Physics.Arcade.Image;b.setData('id','board-'+i);});
  this.physics.add.overlap(this.player,boards,(_p,o)=>{
   if(!this.started)return;const b=o as Phaser.Physics.Arcade.Image;
   if(this.mission.apply({action:'collect',target:'board',eventId:b.getData('id')})){b.disableBody(true,true);this.refresh();const count=this.mission.progress(this.objectives[0]);this.speak(['Ein Brett','Zwei Bretter','Drei Bretter','Vier Bretter'][count-1]+(count===this.requiredBoards?'. Repariere die Brücke!':''));}
  });
  const cave=this.add.zone(930,185,80,65);this.physics.add.existing(cave,true);
  this.add.text(900,145,'★',{fontSize:'38px',color:'#d8a329'});
  this.physics.add.overlap(this.player,cave,()=>{
   if(!this.started||this.secretFound)return;
   if(this.mission.apply({action:'discover',target:'cave',eventId:'secret-cave'})){
    this.secretFound=true;this.refresh();this.speak('Du hast die Höhle gefunden!');
   }
  });
  this.add.text(1160,395,'🔨',{fontSize:'42px'}).setInteractive().on('pointerdown',()=>this.repair());
  this.colorGate=this.physics.add.staticImage(1850,429,'gate');this.physics.add.collider(this.player,this.colorGate);
  const palette=[0xd94a45,0xf2c84b,0x4286d4];
  Phaser.Utils.Array.Shuffle([0,1,2]).forEach((color,i)=>{
   const button=this.add.rectangle(1700+i*55,440,44,44,palette[color]).setStrokeStyle(3,0xffffff).setInteractive();
   button.on('pointerdown',()=>this.chooseColor(color));
  });
  this.add.text(1950,420,'🏁',{fontSize:'48px'});
  this.hud=this.add.text(20,16,'▶ START',{fontSize:'25px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
  this.hud.on('pointerdown',()=>{this.started=true;this.refresh();this.speak(this.mission.active?.instruction||this.colorInstruction());});
  this.inventory=this.add.text(20,72,'🪵 0 / '+this.requiredBoards,{fontSize:'24px',color:'#163c30',backgroundColor:'#ffffff'}).setScrollFactor(0).setDepth(20);
  this.add.text(810,16,'⌂',{fontSize:'32px',backgroundColor:'#254f48',padding:{x:12,y:6}}).setScrollFactor(0).setDepth(21).setInteractive().on('pointerdown',()=>{if('speechSynthesis' in window)window.speechSynthesis.cancel();this.scene.start('campaign');});
  if(this.input.manager.pointers.length<3)this.input.addPointer(2);
  for(const [x,label,key] of [[45,'◀','left'],[145,'▶','right'],[850,'↑','jump']] as const){
   const b=this.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10},color:'#fff'}).setScrollFactor(0).setInteractive().setDepth(10);
   b.on('pointerdown',()=>{this.held[key]=true;});b.on('pointerup',()=>{this.held[key]=false;});b.on('pointerout',()=>{this.held[key]=false;});
  }
  this.input.on('pointerupoutside',()=>{this.held={left:false,right:false,jump:false};});
 }
 private refresh(){this.hud.setText('🔊 '+(this.mission.active?.instruction||this.colorInstruction()));this.inventory.setText('🪵 '+this.mission.progress(this.objectives[0])+' / '+this.requiredBoards+(this.secretFound?'  ★':''));}
 private colorInstruction(){return this.colorSolved?'GEH ZUM ZIEL!': 'DRÜCK DEN '+['ROTEN','GELBEN','BLAUEN'][this.colorTarget]+' KNOPF!';}
 private chooseColor(color:number){
  if(!this.repaired||this.colorSolved||this.won||this.player.x<1650||this.player.x>1850||this.time.now<this.feedbackUntil)return;
  if(color===this.colorTarget){this.colorSolved=true;this.colorGate.disableBody(true,true);this.refresh();this.speak('Richtig! Geh zum Ziel!');}
  else{this.feedbackUntil=this.time.now+1800;this.hud.setText('FALSCH – '+this.colors[color]);this.speak('Falsch. '+this.colors[color]+'. '+this.colorInstruction());this.time.delayedCall(1800,()=>this.refresh());}
 }
 private repair(){
  if(!this.started||this.repaired||Math.abs(this.player.x-1200)>150)return;
  if(!this.mission.apply({action:'repair',target:'bridge',eventId:'repair-1'})){this.speak(this.objectives[0].instruction);return;}
  this.repaired=true;this.gate.disableBody(true,true);
  for(const x of [1344,1472,1600])this.ground.create(x,500,'ground');
  this.checkpoint=1200;this.refresh();this.speak('Super! Geh über die Brücke! '+this.colorInstruction());
 }
 update(){
  if(!this.started||this.won)return;
  const left=this.keys.left.isDown||this.held.left,right=this.keys.right.isDown||this.held.right;
  this.player.setVelocityX(left?-240:right?240:0);if(left||right)this.player.setFlipX(left);
  const body=this.player.body as Phaser.Physics.Arcade.Body;
  if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-550);
  if(this.player.y>570){this.player.setPosition(this.checkpoint,440).setVelocity(0);}
  if(this.player.x>1170&&this.player.x<1260&&this.mission.active?.action==='repair')this.repair();
  if(this.repaired&&this.colorSolved&&this.player.x>1950){this.won=true;this.player.setVelocity(0);saveProgress(complete(forest[0],loadProgress()));this.hud.setText('SUPER! '+(this.secretFound?'★★':'★')+' LEVEL 1');this.speak('Das hast du geschafft!');this.add.text(480,230,'▶ KARTE',{fontSize:'36px',backgroundColor:'#254f48',padding:{x:24,y:16}}).setOrigin(.5).setScrollFactor(0).setDepth(30).setInteractive().on('pointerdown',()=>this.scene.start('campaign'));}
 }
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:960,height:540,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{x:0,y:1000},debug:false}},scene:[CampaignMenu,Forest,Squirrel,Rain,Mushrooms,Hedgehog]});
