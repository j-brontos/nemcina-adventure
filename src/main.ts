import Phaser from 'phaser';
import {items, Mission, speak, shuffled} from './education';
class Forest extends Phaser.Scene {
 private player!: Phaser.Physics.Arcade.Image;
 private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
 private held = {left:false,right:false,jump:false};
 private mission=new Mission();
 private hud!: Phaser.GameObjects.Text;
 private collectibles!: Phaser.Physics.Arcade.StaticGroup;
 private started=false;
 private wrongUntil=0;
 private lastWrong?: Phaser.Physics.Arcade.Image;
 preload(){
  for(const item of items)this.load.image(item.id,import.meta.env.BASE_URL+'library/images/'+item.image);
 }
 create() {
  this.cameras.main.setBackgroundColor('#b9e4df');
  const g=this.make.graphics({x:0,y:0});
  g.fillStyle(0x388b55).fillRoundedRect(0,0,48,40,12); g.fillStyle(0xffffff).fillCircle(35,10,5); g.generateTexture('dino',48,40); g.clear();
  g.fillStyle(0x826344).fillRect(0,0,128,32); g.fillStyle(0x5da74b).fillRect(0,0,128,8); g.generateTexture('ground',128,32); g.destroy();
  this.physics.world.setBounds(0,0,2400,540);
  const ground=this.physics.add.staticGroup();
  for(let x=64;x<2400;x+=128) ground.create(x,500,'ground');
  for(const [x,y] of [[350,400],[570,330],[850,400],[1100,320],[1450,400]]) ground.create(x,y,'ground');
  this.player=this.physics.add.image(90,450,'dino').setCollideWorldBounds(true);
  this.physics.add.collider(this.player,ground);
  this.cameras.main.setBounds(0,0,2400,540).startFollow(this.player,true,0.1,0.1);
  this.keys=this.input.keyboard!.createCursorKeys();
  this.collectibles=this.physics.add.staticGroup();
  shuffled(items).forEach((item,i)=>{const obj=this.collectibles.create(420+i*400,450,item.id) as Phaser.Physics.Arcade.Image;obj.setDisplaySize(58,58).refreshBody();obj.setData('item',item.id);});
  this.hud=this.add.text(20,18,'▶ ZAČÍT',{fontSize:'26px',color:'#163c30',backgroundColor:'#ffffff',padding:{x:12,y:8}}).setScrollFactor(0).setDepth(20).setInteractive();
  this.hud.on('pointerdown',()=>{this.started=true;this.showTask();});
  this.physics.add.overlap(this.player,this.collectibles,(_player,object)=>{
   if(!this.started||this.mission.done||this.time.now<this.wrongUntil)return;
   const obj=object as Phaser.Physics.Arcade.Image;
   if(obj===this.lastWrong)return;
   if(this.mission.collect(obj.getData('item'))){obj.disableBody(true,true);this.showTask();}
   else{this.lastWrong=obj;this.wrongUntil=this.time.now+900;obj.setTint(0xff5555);this.hud.setText('FALSCH');this.time.delayedCall(900,()=>{obj.clearTint();this.showTask();});}
  });
  this.input.addPointer(2);
  const controls: Array<[number,string,keyof typeof this.held]>=[[65,'◀','left'],[155,'▶','right'],[890,'↑','jump']];
  for(const [x,label,key] of controls){
   const b=this.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10},color:'#fff'}).setScrollFactor(0).setInteractive().setDepth(10);
   b.on('pointerdown',()=>{this.held[key]=true;});
   b.on('pointerup',()=>{this.held[key]=false;});
   b.on('pointerout',()=>{this.held[key]=false;});
  }
  this.input.on('pointerupoutside',()=>{this.held={left:false,right:false,jump:false};});
 }
 private showTask(){
  if(this.mission.done){this.hud.setText('SUPER! ★ 4 / 4');try{localStorage.setItem('forest-complete','true');}catch{}return;}
  this.hud.setText('🔊 '+this.mission.target.de.toLocaleUpperCase('de-DE')+'  '+this.mission.index+' / 4');
  void speak(this.mission.target);
 }
 update(){
  if(this.lastWrong&&!Phaser.Geom.Intersects.RectangleToRectangle(this.player.getBounds(),this.lastWrong.getBounds()))this.lastWrong=undefined;
  const left=this.keys.left.isDown||this.held.left, right=this.keys.right.isDown||this.held.right;
  this.player.setVelocityX(left?-240:right?240:0);
  if(left||right)this.player.setFlipX(left);
  const body=this.player.body as Phaser.Physics.Arcade.Body;
  if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-480);
 }
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:960,height:540,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{x:0,y:1000},debug:false}},scene:Forest});
