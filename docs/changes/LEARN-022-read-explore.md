# LEARN-022 — Read & Explore pilot
Status: active / HOLD release. Owner request 2026-11-29. Baseline master 59ded2ee0d1becbe406a1864752e8460a09e69a5.

## Problem and decision
Existing English listening lab and Chinese Daily are separate; learner wants one daily theme, knowledge reading, daily-life story, dialogue and active retelling in both languages. Add one optional route, not a new LMS. Preserve daily automation, existing scoring, Done/review, auth, Japanese and database. Demo original material, not a copyrighted page. No private uploads, generated audio files, API calls, AI grading, persistent drafts or new dependency in this slice.

## Acceptance
- Given /learning, when choosing Read & Explore, then one shared theme with EN B1–B2 and Mandarin beginner adaptations appears.
- Given either language, when choosing reading, story or dialogue, then see independently authored appropriate content; toggle Vietnamese and Mandarin Pinyin; explanations link phrases to meaning.
- Given browser speech support and matching voices, when tapping listen, then device speech plays the selected material and stop/language switch/unmount cancels it. English honors existing accent selection; Mandarin uses Mandarin voice only or explicit unavailable notice. No claim of natural prerecorded audio.
- Given retelling prompt, when answering aloud and opening model, then self-compare; no score, Done or persistence. Reload resets demo controls, existing progress unaffected.
- Given no speech support/voice, text and manual practice remain available. 320/390px, keyboard, 44px targets and no forced animation.
- Source attribution: original demo, external listening search links clearly marked uncurated. No external traffic until clicking a link.

## Allowed scope
Read existing Learning landing, labShared, englishVoice, context, architecture, delivery and skills. May edit:
- docs/changes/LEARN-022-read-explore.md (this brief), docs/ISSUES.md (track pilot)
- src/app/learning/page.tsx (one entry)
- src/app/learning/explore/page.tsx (route)
- src/components/ReadExplore.tsx (shared learner UI)
- src/lib/readExplore.ts, src/lib/readExplore.test.ts (typed original fixture and validation)
- .claude/skills/learning-content-experience/SKILL.md (authoring and QA guidance)
Do not edit automation, daily packets, existing lesson engine, DB, auth, progress or dependencies.

## Candidate tools (not installed)
- PDF.js https://github.com/mozilla/pdf.js — extract selectable PDF text; Tesseract.js https://github.com/naptha/tesseract.js — image OCR, user-correct before adapting. Browser-local spike first; no cloud by default.
- pinyin-pro https://github.com/zh-lx/pinyin-pro — context-aware Pinyin candidate, human-check polyphonic words and tones.
- Kokoro https://huggingface.co/hexgrad/Kokoro-82M and https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh — pre-render English and Mandarin speech offline, compare with human recordings and verify model/voice licenses; no runtime inference on Vercel by default.
- Existing @huggingface/transformers + transcribeWorker: reuse for future speaking transcription; never equate transcription with pronunciation grading.
- Official YouTube player/link only; don't download or copy unauthorized audio/transcripts. Choose level, relevant topic, length, and captions manually.
Future import: extract → confirm source text/rights → adapt separately by language → validate → preview → optionally save private/local. No copyrighted original uploaded to public Git. Daily publishing only after schema and explicit approval.

## Gates
npm test, npm run lint, npm run build; 320/390px and real iPhone voice tests; verify preview SHA and existing progress unchanged. No production release until gates pass. Connector access is not a build environment; local checkout DNS blocked. Use draft PR and CI as available. No independent QA agent available.

## V2 — owner approved 2026-11-29
Within the existing allowed paths, add a paper-style article, original inline SVG tea and story illustrations (not photographs), clearly attributed UNESCO reference (not a copied book page), expanded EN reading >=250 words and ZH >=80 Han characters with Pinyin and Vietnamese, five dialogue keywords each with meaning, usage and new example, per-line device playback. Keep listening controls and existing boundaries. Verify new fixture test, CI and preview; real phone QA remains required before production.

## V3 — character audio and width (owner 2026-11-29)
Allow src/components/ReadExplore.module.css for route-scoped responsive constraints only. Root max 50rem, paper max 42rem, minmax(0,1fr) grid tracks and wrapping controls to address intrinsic sizing. No global CSS changes. Two named fictional characters with gender, age, role; best-effort voice-name matching within selected locale, stable assignment from full cast even when listening to one line, distinct voices when available and explicit one-voice fallback. Age influences pace only; browser voice metadata cannot certify gender/age. Verify fixture tests plus actual 320/390/1366px overflow and real voices before release. No production promotion.

## V4 — contextual voice pilot (owner 2026-11-29)
Decision: standard Azure Neural pre-rendering is first choice for EN-US, EN-GB and Mandarin, with existing browser voice as no-cost fallback. No paid subscription, public synthesis API, account creation, Vercel secret or automatic call. Kokoro remains a later local alternative if account setup or voice quality fails; Qwen/ElevenLabs deferred. Allow src/lib/readExploreAudio.ts, readExploreAudio.test.ts, readExploreAudioManifest.json (empty until verified generated clips), scripts/generate-explore-audio.mts (owner-only), and public/learning-audio/tea-welcome-v1/*.mp3 only after authorized synthesis, listening and rights check. Source is only original demo text; do not submit learner input. Use fixed character voices, slower beginner Mandarin, distinct narrators for reading/story, short natural pauses, no assumption about age/accent beyond actual voice metadata. Manifest binds exact text/voice/rate to same-origin file; no stale playback. Missing asset uses device voice. No new dependencies or modification to daily automation, progress, scoring or unrelated pages.
- Azure pricing: https://azure.microsoft.com/en-us/pricing/details/speech/ (F0 500,000 standard neural characters/month); https://learn.microsoft.com/en-us/azure/ai-services/speech-service/rest-text-to-speech and language-support for voice IDs. Check F0 resource and usage, quota and redistribution terms before generation.
- Dry-run: node --experimental-strip-types scripts/generate-explore-audio.mts (option --locale=en-GB). Prints new clips and estimated text characters; no requests. Owner configures AZURE_SPEECH_KEY, AZURE_SPEECH_REGION and AZURE_SPEECH_F0_CONFIRMED=yes in local shell, never chat or git. Same command with --generate explicitly invokes Azure; hard 20k text character estimate per run, no retry, not an account-level budget. Skip already generated matching assets; partial results persisted. Review the MP3s and manifest before committing allowed public lesson assets or deploying. No key available in this session and DNS blocks local synthesis; no audio generated.
- Tests: locale, cast stability, SSML escaping, manifest invalidation and local path; CI + preview, actual listening on iPhone still required. Fallback works without API setup. Keep release HOLD until verified.

## V5 — Kokoro owner-approved pilot
Kokoro replaces Azure as default, English v1.0 and Mandarin v1.1-zh. Allow scripts/export-kokoro-plan.mts and scripts/render-kokoro-audio.py plus a branch-scoped .github/workflows/explore-kokoro-pilot.yml to generate 24 actual MP3s on a CPU runner without paid API or credentials. Workflow runs only on pilot branch generator/content changes, publishes audio to the same branch using a separate write-permission job after generation. No force, no master writes. The original text is public; no private learner data. Model assets and transitive Python dependencies are downloaded at render time; no phone inference. Verify duration and non-silence mechanically; human audio/tones and real phone remain unverified until listened to. If workflow unavailable, run exporter and renderer locally after installing Kokoro dependencies. Do not mark the preview ready until the generated asset commit is deployed. Device fallback explicitly labeled. No changes to daily automation, auth, progress or production.

## V6 — fix real Kokoro asset build and voice controls
All 24 pilot MP3s generated and committed in 3b72aea; Vercel build failed TS2322 because JSON import widened provider to string. Allow readExploreAudioCatalog.ts and its test; parse/narrow raw JSON before manifest resolution. Test all actual files and signature matches. Replace browser AccentPicker on Read & Explore with actual accent selector, Kokoro narrator/cast labels and per-character sample buttons using matching MP3. Device fallback explicitly separate; no promise of arbitrary voices beyond pre-rendered assets. Preserve the existing listening lab and real VOA audio. No regenerated assets or production release. CI/preview and human listening required.

## V7 — six-day connected library (owner requested)
Expand only Read & Explore with six published-text pilot lessons, including travel and technology. Allow src/lib/exploreLibrary.ts and exploreLibrary.test.ts, existing reader, CSS and landing link. One topic/day using Hanoi date starting Nov 29; ordered by relative conceptual difficulty, no random reshuffle; after six days show last lesson for review. Both languages independently graded; list/gallery, filters, setting/cast, source/attribution, story, dialogue, keywords, previous-topic bridge, next lesson. Source texts are paraphrases/original examples, not verbatim modern books; law uses UDHR as an international principle, not jurisdictional legal advice. Keep 24 existing Kokoro MP3 assets untouched and only match them to tea lesson; five new lessons explicitly use device voice until separately rendered, no expensive bulk CI job. No changes to daily automation, storage, streak, production. Verify actual preview, CI and phone before release.
