export interface WordStats {correct:number; wrong:number; recent?:boolean[]}
export type LearningStats=Record<string,WordStats>;
const key='adventure-learning-v1';
export function loadLearning():LearningStats {
  const valid:LearningStats=Object.create(null);
  try {
    const data=JSON.parse(localStorage.getItem(key)||'{}');
    for(const [word,value] of Object.entries(data??{})) {
      const row=value as WordStats;
      if(!row||!Number.isSafeInteger(row.correct)||row.correct<0||!Number.isSafeInteger(row.wrong)||row.wrong<0)continue;
      valid[word]={correct:row.correct,wrong:row.wrong};
      if(Array.isArray(row.recent))valid[word].recent=row.recent.filter(x=>typeof x==='boolean').slice(-8);
    }
  } catch { return {}; }
  return valid;
}
export function recordAnswer(word:string,correct:boolean) {
  const stats=loadLearning(), id=word.toLocaleLowerCase('de-DE');
  const old=stats[id]??{correct:0,wrong:0};
  stats[id]={correct:old.correct+Number(correct),wrong:old.wrong+Number(!correct),recent:[...(old.recent??[]),correct].slice(-8)};
  try{localStorage.setItem(key,JSON.stringify(stats));}catch{}
}
function accuracy(s:WordStats) {
  const lifetime=s.correct/Math.max(1,s.correct+s.wrong);
  if(!s.recent||s.recent.length<3)return lifetime;
  return .25*lifetime+.75*s.recent.filter(Boolean).length/s.recent.length;
}
export function chooseWord(words:readonly string[],stats:LearningStats=loadLearning(),random=Math.random):number {
  if(!words.length)throw new RangeError('Empty vocabulary');
  const weights=words.map(word=>{
    const row=stats[word.toLocaleLowerCase('de-DE')];
    return row?1+3*(1-accuracy(row)):2.5;
  });
  let pick=random()*weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<weights.length;i++){pick-=weights[i];if(pick<0)return i;}
  return weights.length-1;
}
export function instructionLevel(word:string,stats:LearningStats=loadLearning()):1|2|3 {
  const s=stats[word.toLocaleLowerCase('de-DE')];
  if(!s)return 1;
  const rate=accuracy(s);
  if(s.correct>=10&&rate>=.85)return 3;
  if(s.correct>=4&&rate>=.7)return 2;
  return 1;
}
