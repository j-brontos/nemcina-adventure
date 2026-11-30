import Phaser from 'phaser';
import {Inventory} from './inventory';
export function inventoryView(scene:Phaser.Scene,bag:Inventory){
 const panel=scene.add.container(20,78).setScrollFactor(0).setDepth(22);
 const bg=scene.add.rectangle(0,0,240,54,0xffffff,.92).setOrigin(0);
 const label=scene.add.text(8,15,'🎒',{fontSize:'24px'});
 panel.add([bg,label]);
 const slots:Phaser.GameObjects.GameObject[]=[];
 return ()=>{
  for(const slot of slots)slot.destroy();slots.length=0;
  bag.entries().slice(0,3).forEach(([id,count],i)=>{
   const x=48+i*62;
   const item=scene.textures.exists(id)?scene.add.image(x+16,26,id).setDisplaySize(34,34):scene.add.text(x,12,'📦',{fontSize:'24px'});
   const qty=scene.add.text(x+32,30,String(count),{fontSize:'16px',color:'#163c30'});
   panel.add([item,qty]);slots.push(item,qty);
  });
 };
}
