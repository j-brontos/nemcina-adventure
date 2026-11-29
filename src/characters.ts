export interface Character { id:string; label:string; texture:string; available:boolean; }
export const characters: readonly Character[] = [
 {id:'dino',label:'DINO',texture:'dino',available:true},
 {id:'slot-2',label:'2',texture:'dino',available:false},
 {id:'slot-3',label:'3',texture:'dino',available:false},
 {id:'slot-4',label:'4',texture:'dino',available:false}
];
export const defaultCharacter=characters[0];
