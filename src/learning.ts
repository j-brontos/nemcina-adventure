export interface WordStats {correct:number;wrong:number;}
export type LearningStats=Record<string,WordStats>;
const key='adventure-learning-v1';
export function loadLearning():LearningStats{
 try{const raw=JSON.parse(localStorage.getItem(key)||'{}');const out:LearningStats=Object.create(null);for(const [word,value] of Object.entries(raw??{})){const v=value as WordStats;if(v&&Number.isSafeInteger(v.correct)&&v.correct>=0&&Number.isSafeInteger(v.wrong)&&v.wrong>=0)out[word]=v;}return out;}catch{return {};}
}
export function recordAnswer(word:string,correct:boolean){const stats=loadLearning();const id=word.toLocaleLowerCase('de-DE');const old=stats[id]??{correct:0,wrong:0};stats[id]={correct:old.correct+Number(correct),wrong:old.wrong+Number(!correct)};try{localStorage.setItem(key,JSON.stringify(stats));}catch{}}
export function chooseWord(words:readonly string[],stats:LearningStats=loadLearning(),random=Math.random):number{
 if(!words.length)throw new RangeError('Empty vocabulary');
 const weights=words.map(word=>{const s=stats[word.toLocaleLowerCase('de-DE')]??{correct:0,wrong:0};return 1+3*(s.wrong+1)/(s.correct+s.wrong+2);});
 let pick=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<weights.length;i++){pick-=weights[i];if(pick<0)return i;}return weights.length-1;
}

export function instructionLevel(word:string,stats:LearningStats=loadLearning()):1|2|3{
 const s=stats[word.toLocaleLowerCase('de-DE')];if(!s)return 1;
 const total=s.correct+s.wrong;const accuracy=total?s.correct/total:0;
 if(s.correct>=10&&accuracy>=.85)return 3;
 if(s.correct>=4&&accuracy>=.7)return 2;
 return 1;
}
