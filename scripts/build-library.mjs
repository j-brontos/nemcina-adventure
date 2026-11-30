import {readdir,writeFile,readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const root=resolve('public/library');
const manifest=await import(pathToFileURL(resolve(root,'imageManifest.js')).href);
const expanded=await import(pathToFileURL(resolve(root,'expandedVocabulary.js')).href);
const images=new Set(await readdir(resolve(root,'images')));
const audio=new Set(await readdir(resolve(root,'audio')));
const normalize=s=>s.trim().toLocaleLowerCase('de-DE').replace(/[.!?]+$/,'');
const entries=new Map();
for(const [de,id] of Object.entries(manifest.imageManifest))entries.set(normalize(de),{de,image:images.has(id+'.webp')?id+'.webp':null});
for(const list of Object.values(expanded))if(Array.isArray(list))for(const item of list)if(typeof item?.de==='string'){
 const key=normalize(item.de);entries.set(key,{...entries.get(key),de:item.de,cs:item.cs??null,kind:item.kind??null});
}
const recordings={};
for(const file of audio)if(file.endsWith('.mp3')){try{const de=decodeURIComponent(file.slice(0,-4).replace(/_([0-9a-f]{2})/gi,'%$1'));recordings[normalize(de)]=file;}catch{}}
for(const [key,item] of entries)item.audio=recordings[key]??null;
const result={source:(await readFile(resolve(root,'source-commit.txt'),'utf8')).trim(),entries:[...entries.values()],recordings};
await writeFile(resolve(root,'catalog.json'),JSON.stringify(result,null,2)+'\n');
console.log('Vocabulary:',entries.size,'Audio:',Object.keys(recordings).length,'Images:',images.size);
if(!entries.size||!audio.size||!images.size)throw new Error('Incomplete library');
for (const [de, id] of Object.entries(manifest.imageManifest)) {
  if (!images.has(id+'.webp')) throw new Error('Missing image for '+de+': '+id);
}
