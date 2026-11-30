import Phaser from 'phaser';

type Action = 'left' | 'right' | 'jump';
const keyActions: Record<string, Action> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', Space: 'jump', KeyW: 'jump',
};

export function installControls(scene: Phaser.Scene) {
  const panel = document.querySelector<HTMLElement>('#controls')!;
  const buttons = Array.from(panel.querySelectorAll<HTMLButtonElement>('button'));
  const sources = new Map<string, Action>();
  const listeners = new AbortController();
  const options = {signal: listeners.signal};
  let jumpUntil = -Infinity;

  function held(action: Action) {
    return Array.from(sources.values()).includes(action);
  }
  function paint() {
    for (const button of buttons) button.dataset.held = String(held(button.dataset.action as Action));
  }
  function press(id: string, action: Action) {
    if (action === 'jump' && !held('jump')) jumpUntil = scene.time.now + 150;
    sources.set(id, action);
    paint();
  }
  function release(id: string) {
    if (sources.delete(id)) paint();
  }
  function reset() {
    sources.clear();
    jumpUntil = -Infinity;
    paint();
  }
  for (const button of buttons) {
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(String(event.pointerId), button.dataset.action as Action);
    }, options);
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      button.addEventListener(type, event => release(String(event.pointerId)), options);
    }
    button.addEventListener('contextmenu', event => event.preventDefault(), options);
  }
  window.addEventListener('keydown', event => {
    const action = keyActions[event.code];
    if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    if (!event.repeat) press(event.code, action);
  }, options);
  window.addEventListener('keyup', event => release(event.code), options);
  window.addEventListener('blur', reset, options);
  window.addEventListener('pagehide', reset, options);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); }, options);
  scene.events.on(Phaser.Scenes.Events.PAUSE, reset);
  scene.events.on(Phaser.Scenes.Events.SLEEP, reset);
  panel.hidden = false;
  scene.scale.getParentBounds();
  scene.scale.refresh();
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    listeners.abort();
    scene.events.off(Phaser.Scenes.Events.PAUSE, reset);
    scene.events.off(Phaser.Scenes.Events.SLEEP, reset);
    reset();
    panel.hidden = true;
    scene.scale.getParentBounds();
    scene.scale.refresh();
  });

  return (player: Phaser.Physics.Arcade.Image) => {
    const direction = Number(held('right')) - Number(held('left'));
    player.setVelocityX(direction * 240);
    if (direction) player.setFlipX(direction < 0);
    if (scene.time.now <= jumpUntil && (player.body as Phaser.Physics.Arcade.Body).blocked.down) {
      player.setVelocityY(-550);
      jumpUntil = -Infinity;
    }
  };
}
