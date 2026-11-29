export type Action = 'collect'|'deliver'|'equip'|'bounce'|'repair'|'rescue'|'discover';
export interface Objective { id:string; action:Action; target:string; count:number; optional?:boolean; instruction:string; }
export interface GameEvent { action:Action; target:string; eventId:string; }
export class MissionEngine {
 private counts=new Map<string,number>();
 private seen=new Set<string>();
 readonly objectives: readonly Objective[];
 constructor(objectives: readonly Objective[]) { this.objectives = objectives; }
 get active(){return this.objectives.find(o=>!o.optional&&!this.finished(o));}
 finished(o:Objective){return (this.counts.get(o.id)||0)>=o.count;}
 get done(){return this.objectives.filter(o=>!o.optional).every(o=>this.finished(o));}
 progress(o:Objective){return this.counts.get(o.id)||0;}
 apply(event:GameEvent):boolean {
  if(this.seen.has(event.eventId))return false;
  const eligible=this.objectives.filter(o=>(o.optional||o===this.active)&&!this.finished(o)&&o.action===event.action&&o.target===event.target);
  if(!eligible.length)return false;
  this.seen.add(event.eventId);
  for(const o of eligible)this.counts.set(o.id,this.progress(o)+1);
  return true;
 }
}
export const bridgeObjectives:readonly Objective[]=[
 {id:'boards',action:'collect',target:'board',count:3,instruction:'HOL DREI BRETTER!'},
 {id:'bridge',action:'repair',target:'bridge',count:1,instruction:'REPARIERE DIE BRÜCKE!'},
 {id:'secret',action:'discover',target:'cave',count:1,optional:true,instruction:'FINDE DIE HÖHLE!'}
];
