# DINO – Deutsch Abenteuer

Independent 2D educational platformer for pre-readers. Phaser 3, TypeScript, Vite. Mobile landscape and keyboard controls.

## Boundaries
- No runtime or build dependency on nemcina-hrou. Import a reviewed snapshot of vocabulary, images and recorded German audio into this repository; record source commit and provenance. Never modify source repository.
- Validate asset references, unique vocabulary IDs and audio coverage. No external asset URLs in production.
- Four selectable character slots; Dino default. Final character designs deferred. Equal movement capabilities initially.
- Separate scenes, physics, input, character registry, mission engine, audio queue and local progress storage.
- Audio enabled by default, unlocked by initial user gesture on iOS. Wrong answer: short German error feedback, then repeat task. No punitive lives or timers.
- Uppercase visible learning text; spoken German tasks; large touch controls.

## MVP
Forest level, horizontal movement, jumping, collision, camera follow, collect requested objects, completion reward. Placeholder character art until design approval.

## Quality gates
Type checking, unit tests for mission logic, browser tests for keyboard/touch, asset integrity, production build, manual iOS audio check. Offline caching after initial load. GitHub Pages deployment with repository-relative base path.
