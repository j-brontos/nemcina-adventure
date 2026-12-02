export type Mechanic = 'repair' | 'deliver' | 'equip' | 'bounce' | 'rescue';
export interface Level { id: string; title: string; mechanic: Mechanic; instruction: string; vocabulary: readonly string[]; }
export const forest: readonly Level[] = [
 {id:'bridge',title:'DIE KAPUTTE BRÜCKE',mechanic:'repair',instruction:'HOL DREI BRETTER!',vocabulary:['das Brett','die Brücke','drei','der Fluss']},
 {id:'squirrel',title:'DAS EICHHÖRNCHEN',mechanic:'deliver',instruction:'BRING MIR VIER KASTANIEN!',vocabulary:['das Eichhörnchen','die Kastanie','die Eichel','vier']},
 {id:'rain',title:'DER REGEN',mechanic:'equip',instruction:'ZIEH DIE GUMMISTIEFEL AN!',vocabulary:['der Regen','die Gummistiefel','der Regenschirm']},
 {id:'mushrooms',title:'DIE PILZE',mechanic:'bounce',instruction:'SPRING AUF DEN GELBEN PILZ!',vocabulary:['der Pilz','gelb','rot','blau','springen']},
 {id:'hedgehog',title:'RETTE DEN IGEL!',mechanic:'rescue',instruction:'FINDE DEN IGEL!',vocabulary:['der Igel','die Höhle','links','rechts']}
];
export interface Progress { completed: string[]; }
export function unlocked(level: Level, progress: Progress): boolean {
 const index=forest.findIndex(x=>x.id===level.id);
 return index===0 || (index>0 && forest.slice(0,index).every(x=>progress.completed.includes(x.id)));
}
export function complete(level: Level, progress: Progress): Progress {
 if(!unlocked(level,progress)) return progress;
 return {completed:[...new Set([...progress.completed,level.id])]};
}
export function loadProgress(): Progress {
 try { const data=JSON.parse(localStorage.getItem('adventure-campaign-v1')||'{}'); return {completed:Array.isArray(data.completed)?data.completed.filter((x:unknown)=>typeof x==='string'&&forest.some(l=>l.id===x)):[]}; } catch {return {completed:[]};}
}
export function saveProgress(progress: Progress): void {
 try {localStorage.setItem('adventure-campaign-v1',JSON.stringify(progress));}catch{}
}

export const herbstwald = {id:'herbstwald', title:'HERBSTWALD', levels:forest} as const;
export const worlds = [herbstwald];
