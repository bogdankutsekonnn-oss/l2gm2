# Language Dropdown Implementation Plan

**Goal:** Replace the language switch in the header with a compact custom dropdown that keeps the existing locale URLs and scales to more languages.

**Architecture:** `LanguageDropdown.vue` owns the trigger, custom dark menu, keyboard/focus handling and locale selection. `AppHeader.vue` renders it in the desktop actions and mobile actions; the mobile navigation drawer keeps its existing language links.

**Tech stack:** Nuxt 3, Vue 3 `<script setup>`, Node.js structural test, static build.

## Constraints

- Do not change locale routing, translations, available languages, or drawer links.
- Do not touch pre-existing untracked HTML mockups in `docs/`.
- Do not commit or push without an explicit owner request.

## Completed

- [x] Replace the header language controls with `LanguageDropdown` on desktop and mobile.
- [x] Keep the closed trigger as the compact dark pill with the active language code and chevron.
- [x] Build the open menu as a custom dark card with full language names, hover/focus states, an active-language marker and scrolling for long lists.
- [x] Generate options from the configured i18n locales and navigate through `getSwitchLocaleUrl()`.
- [x] Add menu accessibility: ARIA roles and state, arrow/Home/End navigation, Enter/Space selection, Escape, outside click and focus-out closing.
- [x] Update `scripts/test-language-dropdown.mjs` for the custom dropdown structure.
- [x] Verify with `node scripts/test-language-dropdown.mjs`, `npm run generate`, `npm run check:build`, and headless Chrome checks on desktop and mobile.
