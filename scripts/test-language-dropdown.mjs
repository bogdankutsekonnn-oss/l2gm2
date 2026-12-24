import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const header = readFileSync(new URL('../components/AppHeader.vue', import.meta.url), 'utf8')
const dropdown = readFileSync(new URL('../components/LanguageDropdown.vue', import.meta.url), 'utf8')

assert.equal((header.match(/<LanguageDropdown\b/g) || []).length, 2, 'Desktop and mobile headers must render the dropdown')
assert.ok(!header.includes('<select') && !dropdown.includes('<select'), 'Native selects must be replaced by the custom dropdown')
assert.ok(dropdown.includes('class="lang-select"'), 'Closed state must keep the compact language pill')
assert.ok(dropdown.includes('{{ currentLanguage.short }}'), 'Pill must show the active language code')
assert.ok(dropdown.includes('class="lang-menu"'), 'Open state must use the custom menu card')
assert.ok(dropdown.includes('role="menu"') && dropdown.includes('role="menuitemradio"'), 'Menu must expose accessible roles')
assert.ok(dropdown.includes(':aria-expanded="isOpen'), 'Trigger must expose its expanded state')
assert.ok(dropdown.includes(':aria-checked="language.code === locale'), 'Options must expose the active language')
assert.ok(dropdown.includes('v-for="(language, index) in languageOptions"'), 'Menu must render options from the locale list')
assert.ok(dropdown.includes('{{ language.name }}'), 'Menu items must show full language names')
assert.ok(dropdown.includes('locales.value.map((item) =>'), 'Options must follow the configured i18n locales')
assert.ok(dropdown.includes('navigateTo(getSwitchLocaleUrl(code))'), 'Selection must use existing locale URLs')
assert.ok(dropdown.includes("event.key !== 'Escape'"), 'Menu must close with Escape')
assert.ok(dropdown.includes('max-height: min(320px'), 'Long language lists must scroll')

console.log('Language dropdown structure: OK')
