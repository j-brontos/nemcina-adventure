export type Rewards=Record<string,{stars:number;coins:number}>;
const key='adventure-rewards-v1';
export function loadRewards():Rewards{
 try{const raw=JSON.parse(localStorage.getItem(key)||'{}');const result:Rewards=Object.create(null);for(const [id,v] of Object.entries(raw)){const r=v as Rewards[string];if(r&&Number.isSafeInteger(r.stars)&&r.stars>=0&&r.stars<=3&&Number.isSafeInteger(r.coins)&&r.coins>=0)result[id]=r;}return result;}catch{return {};}
}
export function award(rewards:Rewards,id:string,stars:number,coins:number):Rewards{
 if(!id.trim()||!Number.isSafeInteger(stars)||stars<0||stars>3||!Number.isSafeInteger(coins)||coins<0)throw new RangeError('Invalid reward');
 const old=rewards[id]??{stars:0,coins:0};return {...rewards,[id]:{stars:Math.max(old.stars,stars),coins:Math.max(old.coins,coins)}};
}
export function saveReward(id:string,stars:number,coins:number){const result=award(loadRewards(),id,stars,coins);try{localStorage.setItem(key,JSON.stringify(result));}catch{}return result;}
export function rewardTotals(rewards:Rewards){return Object.values(rewards).reduce((a,r)=>({stars:a.stars+r.stars,coins:a.coins+r.coins}),{stars:0,coins:0});}
