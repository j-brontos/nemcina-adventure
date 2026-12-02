import {loadProgress} from './campaign';
export const characters=[
  {label:'DINO',texture:'hero',levels:0},
  {label:'EICHHÖRNCHEN',texture:'eichhoernchen',levels:2},
  {label:'VOGEL',texture:'vogel',levels:3},
  {label:'IGEL',texture:'igel',levels:5},
] as const;
export function selectedCharacter(){
  try{
    const index=Number(localStorage.getItem('adventure-character'));
    if(characters[index]?.levels<=loadProgress().completed.length)return index;
  }catch{}
  return 0;
}
export function selectCharacter(index:number){
  if(characters[index]?.levels<=loadProgress().completed.length){
    try{localStorage.setItem('adventure-character',String(index));}catch{}
  }
}
