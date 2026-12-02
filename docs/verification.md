# HERBSTWALD verification

## Incident on 30 November 2026

The backup branch `backup/pre-p0-20261130-4661ec0` preserves main before the input refactor. Build 46486998919 passed at 4661ec0. Pages run 46486336184 had deployed f4eb489. The live HTML loaded index-CaXTQYbh.js. Replaying those downloaded HTML/JS bytes in desktop Chromium, with a reference to the Phaser instance for measurement, produced the following Arcade body observations in the bridge scene.

| Input | X | Y | Horizontal speed |
| --- | ---: | ---: | ---: |
| Settled on the floor | 90 | 464 | 0 |
| Right held for 450 ms before START | 90 | 464 | 0 |
| Right held for 450 ms after START | 198 | 464 | 240 |

All five deployed scenes gated movement on the instruction button. The camera followed the player and the floor collision settled the body as expected. The old canvas controls handled releases on individual objects, shared booleans between contacts, and occupied the playfield at the height of interactive props. The newer main branch had a first-input workaround but its push workflow had no deployment job.

## Current controls

All five scenes install one controller. Keyboard and DOM pointer capture drive the same Arcade velocity. The control strip occupies its own safe-area-aware layout row. The instruction can replay independently. The controller clears input on blur, cancellation and scene shutdown. Returning to the map removes its listeners. A single jump press queues one jump.

Run `npm ci`, `npm test`, `npm run build`, `npx playwright install --with-deps chromium webkit`, then `npm run test:e2e`. Tests enter scenes through the campaign map. The control suite seeds prerequisite completions, observes real physics, and uses keyboard input, pointer input, touch taps and Chromium multitouch. The two WebKit profiles emulate iPhone 15 and 10.2-inch iPad landscape. Real device Safari and acoustic quality require device testing.

## Deployment and recovery

The checked-in Pages workflow runs on main and accepts manual dispatch on main. Verification builds the static site once, tests that build, then uploads it. The deployment job depends on successful verification. It polls the deployed version.json for the expected Git SHA and checks the HTML entry point. Roll back by reverting the affected commits on main, running the same checks and deploying the resulting artifact. The pre-P0 backup preserves the old manual workflow as well as the old application.

## Outstanding at P0

Full campaign playthroughs, task generation, speech completion and reward integration need dedicated tests. The original scenes still contain fixed feedback timers, prototype graphics and repeated mission UI. The bridge supports two stars and the other levels one. Character slots beyond Dino are placeholders. The input tests do not establish that these features are complete.

Local P0 result on 30 November: all 13 Node tests, the production build and all 20 browser cases passed. The browser matrix crossed five scenes with four profiles. No physical iOS device was connected.

## HERBSTWALD campaign update

The campaign now uses an illustrated map and the local artwork for four selectable characters. The squirrel unlocks after level two, the bird after level three, and the hedgehog after finishing the world. The same collision body drives every character. Movement, airborne pose and landing are animated procedurally. Each level awards one completion star, one for its three physical coins, and one for the hidden acorn. Repeat runs retain the best result. The bridge inventory uses the shared panel. Rain equipment follows the player; the rescued hedgehog accompanies the player home.

The German narration includes 109 indexed cues and the existing imported recordings. Wrong answers lock selection while FALSCH, the selected object's name and the original instruction play. The audio manager releases the highlight at the end of playback. Recent performance affects difficulty. Color-specific fruit requests include both pear colors. The campaign browser test starts with empty storage, enters every level through the map, uses keyboard and pointer input, then reloads and checks saved progress. The two-touch scenario uses mobile Chromium. WebKit tests use mobile device profiles.
