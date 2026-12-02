export const foods = [
  {id:'braune-kastanie', name:'DIE KASTANIE', one:'EINE KASTANIE', acc:'DIE KASTANIE', plural:'KASTANIEN'},
  {id:'roter-apfel', name:'DER APFEL', one:'EINEN APFEL', acc:'DEN APFEL', plural:'ÄPFEL'},
  {id:'gruene-birne', name:'DIE BIRNE', one:'EINE BIRNE', acc:'DIE BIRNE', plural:'BIRNEN'},
  {id:'banane', name:'DIE BANANE', one:'EINE BANANE', acc:'DIE BANANE', plural:'BANANEN'},
  {id:'orange', name:'DIE ORANGE', one:'EINE ORANGE', acc:'DIE ORANGE', plural:'ORANGEN'},
  {id:'kirsche', name:'DIE KIRSCHE', one:'EINE KIRSCHE', acc:'DIE KIRSCHE', plural:'KIRSCHEN'},
] as const;
export type FoodTask = ReturnType<typeof foodTask>;

export function foodTask(target: number, level: 1|2|3, random = Math.random) {
  const food = foods[target];
  const count = level === 1 ? 1 : (random() < .5 ? 2 : 3);
  const variants = level === 3 && food.id === 'gruene-birne';
  const yellow = variants && random() < .5;
  const correct = yellow ? 'gelbe-birne' : food.id;
  const different = foods.filter(f => f.id !== food.id).map(f => f.id);
  const take = () => different.splice(Math.floor(random()*different.length),1)[0];
  const distractors = [variants ? (yellow ? 'gruene-birne' : 'gelbe-birne') : take(), take()];
  const choices = [correct,...distractors].flatMap(id => [id,id,id]);
  for (let i=choices.length-1;i>0;i--) {
    const j = Math.floor(random()*(i+1));
    [choices[i],choices[j]] = [choices[j],choices[i]];
  }
  const quantity = count === 2 ? 'ZWEI' : 'DREI';
  const adjective = variants ? (yellow ? 'GELBE ' : 'GRÜNE ') : '';
  const instruction = 'BRING MIR '+(count===1 ? food.one : quantity+' '+adjective+food.plural)+'!';
  return {correct, count, instruction, choices, variants};
}
export function foodName(id: string, colored: boolean) {
  if (id==='gelbe-birne') return 'DIE GELBE BIRNE';
  if (id==='gruene-birne' && colored) return 'DIE GRÜNE BIRNE';
  return foods.find(f => f.id===id)!.name;
}
