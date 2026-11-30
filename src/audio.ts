const recordings:Record<string,string>={'der apfel':'der_20Apfel.mp3','der pilz':'der_20Pilz.mp3','die kastanie':'die_20Kastanie.mp3','die birne':'die_20Birne.mp3'};
let catalogReady:Promise<void>|undefined;
export function prepareAudio():Promise<void>{
 return catalogReady??=fetch(import.meta.env.BASE_URL+'library/catalog.json').then(async response=>{
 if(!response.ok)throw new Error('Catalog unavailable');
 const data=await response.json();
 for(const [key,file] of Object.entries(data.recordings??{}))if(typeof file==='string'&&/^[^/\\]+\.mp3$/i.test(file))recordings[key]=file;
 }).catch(()=>{catalogReady=undefined;});
}
void prepareAudio();
let generation=0;
let current:HTMLAudioElement|undefined;
export function stopAudio(){generation++;if(current){current.pause();current=undefined;}if('speechSynthesis' in window)window.speechSynthesis.cancel();}
function speech(text:string,token:number):Promise<void>{return new Promise(resolve=>{
 if(token!==generation||!('speechSynthesis' in window)){resolve();return;}
 const u=new SpeechSynthesisUtterance(text.toLocaleLowerCase('de-DE'));u.lang='de-DE';u.rate=.85;
 const voice=window.speechSynthesis.getVoices().find(v=>v.lang.startsWith('de'));if(voice)u.voice=voice;
 u.onend=()=>resolve();u.onerror=()=>resolve();window.speechSynthesis.speak(u);
});}
async function playPart(text:string,token:number){
 if(token!==generation)return;
 const file=recordings[text.trim().toLocaleLowerCase('de-DE').replace(/[.!?]+$/,'')];
 if(!file){await speech(text,token);return;}
 const audio=new Audio(import.meta.env.BASE_URL+'library/audio/'+encodeURIComponent(file));current=audio;
 try{await audio.play();await new Promise<void>(resolve=>{if(audio.ended||token!==generation){resolve();return;}audio.onended=()=>resolve();audio.onerror=()=>resolve();audio.onpause=()=>resolve();});}
 catch{await speech(text,token);}
 if(current===audio)current=undefined;
}
export function speakGerman(text:string){stopAudio();const token=generation;void (async()=>{const parts=/^falsch[.!]/i.test(text)?text.split(/(?<=[.!?])\s+/):[text];for(const part of parts){if(token!==generation)return;await playPart(part,token);}})();}
