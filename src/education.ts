export const items = [
 {id:'apple',de:'der Apfel',image:'roter-apfel.webp',audio:'der_20Apfel.mp3'},
 {id:'mushroom',de:'der Pilz',image:'roter-pilz.webp',audio:'der_20Pilz.mp3'},
 {id:'chestnut',de:'die Kastanie',image:'braune-kastanie.webp',audio:'die_20Kastanie.mp3'},
 {id:'pear',de:'die Birne',image:'gruene-birne.webp',audio:'die_20Birne.mp3'}
] as const;
export type Item = typeof items[number];
export function shuffled<T>(values:readonly T[]):T[]{
 const result=[...values];for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}return result;
}
export class Mission {
 readonly order=shuffled(items);
 index=0;
 get target(){return this.order[this.index];}
 get done(){return this.index>=this.order.length;}
 collect(id:string){if(this.done||this.target.id!==id)return false;this.index++;return true;}
}
let active:HTMLAudioElement|undefined;
export async function speak(item:Item){
 active?.pause();
 const audio=new Audio(import.meta.env.BASE_URL+'library/audio/'+item.audio);
 active=audio;
 try{await audio.play();}catch{ /* replay button permits another user gesture */ }
}
