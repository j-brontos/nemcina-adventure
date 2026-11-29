import Phaser from 'phaser';
class Forest extends Phaser.Scene {
 private player!: Phaser.Physics.Arcade.Image;
 private keys!: Phaser.Types.Input.Keyboard.CursorKeys;
 private held = {left:false,right:false,jump:false};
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
  this.add.text(20,18,'DINO – PROTOTYP',{fontSize:'24px',color:'#163c30'}).setScrollFactor(0);
  this.input.addPointer(2);
  const controls: Array<[number,string,keyof typeof this.held]>=[[65,'◀','left'],[155,'▶','right'],[890,'↑','jump']];
  for(const [x,label,key] of controls){
   const b=this.add.text(x,430,label,{fontSize:'42px',backgroundColor:'#254f48',padding:{x:18,y:10},color:'#fff'}).setScrollFactor(0).setInteractive().setDepth(10);
   b.on('pointerdown',()=>{this.held[key]=true;});
   b.on('pointerup',()=>{this.held[key]=false;});
   b.on('pointerout',()=>{this.held[key]=false;});
  }
  this.input.on('pointerup',()=>{this.held={left:false,right:false,jump:false};});
 }
 update(){
  const left=this.keys.left.isDown||this.held.left, right=this.keys.right.isDown||this.held.right;
  this.player.setVelocityX(left?-240:right?240:0);
  if(left||right)this.player.setFlipX(left);
  const body=this.player.body as Phaser.Physics.Arcade.Body;
  if((this.keys.up.isDown||this.held.jump)&&body.blocked.down)this.player.setVelocityY(-480);
 }
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:960,height:540,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{x:0,y:1000},debug:false}},scene:Forest});
