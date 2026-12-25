# LEARN-023 — Cat companion cursor

- Status: active / HOLD production pending CI/preview
- Owner: Max Learning owner request; date: 2026-12-26
- Baseline: 6327d858ea520470b51f660581160915952308c3
- Risk: UI-only, no lesson, account, progress or data changes.

## Problem & acceptance
Learner wants a lively cat companion on desktop mouse movement, inspired by a video but independently drawn. Use a lightweight original Canvas 2.5D cat, not a copied asset or real 3D model.
- In immersive mode, cat follows with easing, faces both directions, walks/runs, pounces, sits/blinks and sleeps. Native pointer stays visible; mouse events pass through.
- Cat / existing RPG character / Off options, with the current preference key and prior Off respected.
- Hide for text input/selection, dragging, keyboard, touch, reduced motion, Focus mode, motion off, scroll, blur and background tabs. No frames during sleep.
- Desktop browser check and 320/390px mobile regression are required. No learning activity or proficiency changes.

## Allowed edits
- src/components/PixelCharacterCursor.tsx — reuse existing control and RPG option.
- src/lib/catCursor.mjs — dependency-free, independently drawn cat renderer and event lifecycle.
- src/lib/catCursor.test.mjs — deterministic DOM/animation mock test.
- src/app/learning/retro.css — size and existing visibility rule.
- package.json — include the new JS test in npm test; no dependencies.
- scripts/learning-mobile-smoke.mjs — desktop browser verification using existing production harness.
- This brief. Existing lesson, world/village, storage, auth, content and scoring code must not change.

## Test & release
Local standalone module syntax and deterministic event/frame test passed. Next dependency tree and executable Chromium are unavailable locally: full npm test/lint/build and integration browser QA not run. The relevant pinned Next client-component guide was read from the corresponding source version; no Next-specific API changes.
CI/preview must validate build, actual routes and reduced motion/touch before merge; real iPhone remains separate. Rollback: revert this single isolated commit. No independent QA signoff; sequential role check only.
