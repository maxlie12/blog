# Max Learning Pixel Edition — asset & release notes

- **In use:** Pixelarticons free SVG paths by Gerrit Halfmann, MIT, https://github.com/halfmage/pixelarticons ; full license: public/licenses/pixelarticons.txt.
- **Original:** SVG story scenes and Max Learning app icon, authored for this repo. No third-party runtime image requests.
- **References only (not imported):** Kenney Pixel Adventure (CC0), https://kenney.nl/assets/ui-pack-pixel-adventure ; OpenGameArt Isometric Miniature Library (CC0), https://opengameart.org/content/isometric-miniature-library .
- **Design review references:** Anthropic frontend-design and Vercel React Best Practices. Preserve Vietnamese/Chinese readability, keyboard focus, real learning state, 44px controls, and reduced motion.
- **PWA:** /learning-app.webmanifest, scoped /learning, apple touch icon, mobile safe-area navigation. Service worker is network-first navigation with offline fallback; it does not cache user data or allow downloading lessons for offline study. No push notifications or native App Store build.
- **Checks:** npm test includes learningPixel.test.ts. Run npm run build; verify 320/390/768px layouts, theme switching and persisted state, open a book in each language, tap glossary and continue story, review vocabulary, play audio, open listening and speaking. On a real iPhone, use Safari Add to Home Screen and verify standalone launch and icon.
