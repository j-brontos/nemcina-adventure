import cueMap from './voice-cues.json';

const root = import.meta.env.BASE_URL;
const normalize = (text: string) => text.trim().toLocaleLowerCase('de-DE').replace(/[.!?]+$/, '');
const cues: Record<string, number[]> = cueMap;
const recordings: Record<string, string> = Object.create(null);
const catalog = fetch(root + 'library/catalog.json').then(async response => {
  if (response.ok) Object.assign(recordings, (await response.json()).recordings);
}).catch(() => {});
let context: AudioContext | undefined;
let current: AbortController | undefined;
const buffers = new Map<string, Promise<AudioBuffer>>();
const sprite = root + 'voice/herbstwald.mp3';

export function unlockAudio() {
  if (!window.AudioContext) return;
  context ??= new AudioContext();
  if (context.state !== 'running') void context.resume().catch(() => {});
}
window.addEventListener('pointerdown', unlockAudio, {capture: true});
window.addEventListener('keydown', unlockAudio, {capture: true});
window.addEventListener('pagehide', stopAudio);

function buffer(url: string) {
  const cached = buffers.get(url);
  if (cached) return cached;
  const audioContext = context!;
  const result = fetch(url).then(async response => {
    if (!response.ok) throw new Error('Audio unavailable');
    return audioContext.decodeAudioData(await response.arrayBuffer());
  }).catch(error => { buffers.delete(url); throw error; });
  if (buffers.size >= 24) {
    const oldestWord = Array.from(buffers.keys()).find(key => key !== sprite);
    if (oldestWord) buffers.delete(oldestWord);
  }
  buffers.set(url, result);
  return result;
}

export function stopAudio() {
  current?.abort();
  current = undefined;
}

async function playClip(url: string, cue: number[] | undefined, signal: AbortSignal) {
  const decoded = await buffer(url);
  if (signal.aborted) return;
  if (context?.state !== 'running') throw new Error('Playback suspended');
  const source = context.createBufferSource();
  source.buffer = decoded;
  source.connect(context.destination);
  await new Promise<void>(resolve => {
    const stop = () => { source.stop(); };
    source.onended = () => {
      signal.removeEventListener('abort', stop);
      source.disconnect();
      resolve();
    };
    signal.addEventListener('abort', stop, {once: true});
    source.start(0, cue?.[0] ?? 0, cue?.[1] ?? decoded.duration);
  });
}

function pronounce(text: string, signal: AbortSignal) {
  if (!window.speechSynthesis || signal.aborted) return Promise.resolve();
  return new Promise<void>(resolve => {
    const utterance = new SpeechSynthesisUtterance(text.toLocaleLowerCase('de-DE'));
    utterance.lang = 'de-DE';
    utterance.rate = 0.9;
    const voice = speechSynthesis.getVoices().find(v => v.lang.startsWith('de'));
    if (voice) utterance.voice = voice;
    const finish = () => {
      clearTimeout(watchdog);
      signal.removeEventListener('abort', cancel);
      resolve();
    };
    const cancel = () => { speechSynthesis.cancel(); finish(); };
    const watchdog = window.setTimeout(cancel, Math.max(4000, text.length * 140));
    utterance.onend = finish;
    utterance.onerror = finish;
    signal.addEventListener('abort', cancel, {once:true});
    speechSynthesis.speak(utterance);
  });
}

export async function speakGerman(...sentences: string[]) {
  stopAudio();
  const controller = new AbortController();
  current = controller;
  const {signal} = controller;
  await catalog;
  for (const sentence of sentences.flatMap(s => s.match(/[^.!?]+[.!?]*/g) ?? [])) {
    if (signal.aborted) return;
    const key = normalize(sentence);
    const cue = cues[key];
    const file = recordings[key];
    if (context && (cue || file)) {
      try {
        await playClip(cue ? sprite : root+'library/audio/'+encodeURIComponent(file), cue, signal);
        continue;
      } catch { /* Use the installed German voice if a recording cannot play. */ }
    }
    await pronounce(sentence.trim(), signal);
  }
  if (current === controller) current = undefined;
}
