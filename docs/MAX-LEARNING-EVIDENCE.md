# Max Learning — evidence-led learning modes
## Goal
Make it easy to start and sustain meaningful practice, not maximize clicks, streaks, or time on site. Focus and Cozy Pixel use identical learning content, grading and storage.
## Evidence and references
- Sailer & Homner (2020), gamification meta-analysis: https://doi.org/10.1007/s10648-019-09498-w — average effects vary; aesthetics alone are not learning.
- Dunlosky et al. (2013), effective learning techniques: https://doi.org/10.1177/1529100612453266 — practice testing and distributed practice.
- Nation (2007), Four Strands: https://doi.org/10.2167/illt039.0 — meaning-focused input/output, language-focused learning, fluency.
- WCAG reduced motion: https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html
- Reference projects (not imported dependencies): Lute https://github.com/LuteOrg/lute-v3 ; ts-fsrs https://github.com/open-spaced-repetition/ts-fsrs ; Playwright https://playwright.dev/ ; axe-core https://github.com/dequelabs/axe-core .
- Engineering review: Vercel React Best Practices; use scoped styles, event cleanup, limited render work, native controls. Existing CI runs unit tests, lint, production build and mobile E2E. Do not claim new browser/axe coverage until executed.
## 14-day voluntary comparison
Alternate Cozy Pixel (day 1) and Focus (day 2), same lesson difficulty/language, similar time of day. User selects suggested mode each day, can override. Mixed days excluded from mode summaries; missing days not zero. Daily minutes and focus ease self-reported; recorded activity totals from existing local progress (not attributable to a particular mode if used elsewhere). First seven days record five distinct words, day +7 recall meanings/use in new sentences before checking; self-score 0–5. Later recall attributed to original day. No causal claims, no CEFR inference. Small single-user comparison, order, recency and recall-context effects remain. Data local per learner profile; no new telemetry, uploads or migrations.
## Presentation boundary
Max Learning is a language-learning app with optional pixel aesthetics, not a game. Lessons and navigation precede settings. No XP, combat, inventory, skill trees or gameplay gates. The old internal mode identifier `immersive` remains stable for saved preferences and trial history. Cursor is opt-in; ordinary controls use brief feedback and learning outcomes keep accessible text.
## Implementation boundary
Focus unmounts radio, interaction FX and cursor; hides decorative motion, retains native learning audio. Strategies accessible irrespective of skin. Existing 1–3–7–14 review scheduling unchanged. Evaluate migration to FSRS separately after review logs are trustworthy, including license and migration/rollback tests. H5P/Lute ideas are references, not imported code.
