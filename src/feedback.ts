import Phaser from 'phaser';
import {speakGerman, stopAudio} from './audio';

// Keep the answer target marked until all three utterances finish.
export function answerFeedback(scene: Phaser.Scene) {
  let busy = false;
  let active = true;
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => { active = false; stopAudio(); });
  return {
    get busy() { return busy; },
    async wrong(name: string, instruction: string, mark: (on: boolean) => void) {
      if (busy || !active) return;
      busy = true;
      mark(true);
      try { await speakGerman('Falsch!', name, instruction); }
      finally { if (active) mark(false); busy = false; }
    },
  };
}
