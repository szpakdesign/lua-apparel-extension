// Lua: the toolbar icon turns the extension on and off for every tab. State lives in chrome.storage.local under "lua".
const DEFAULTS = { on: true, signedIn: false, winDismissed: false, hoverBtn: true, saved: {} };
const badge = (on) => { chrome.action.setBadgeText({ text: on ? '' : 'off' }); chrome.action.setBadgeBackgroundColor({ color: '#2B2721' }); chrome.action.setTitle({ title: on ? 'Lua is on. Click to turn it off.' : 'Lua is off. Click to turn it on.' }); };
const read = () => chrome.storage.local.get('lua').then((r) => Object.assign({}, DEFAULTS, r.lua || {}));
chrome.runtime.onInstalled.addListener(async () => { const s = await read(); await chrome.storage.local.set({ lua: s }); badge(s.on); });
chrome.runtime.onStartup.addListener(async () => { badge((await read()).on); });
chrome.action.onClicked.addListener(async () => {
  const s = await read(); s.on = !s.on;
  if (s.on && !s.signedIn) s.winDismissed = false;   // turning it on while signed out shows the sign-in window again
  await chrome.storage.local.set({ lua: s }); badge(s.on);
});

// Toolbar icon: the Lua mark alone, light on a dark toolbar and dark on a light one. Chrome has no theme-aware icons for
// extensions, so a page tells us the colour scheme and we remember it; until then the icon is a neutral grey.
const barIcon = (scheme) => chrome.action.setIcon({ path: { 16: 'icons/bar-' + scheme + '-16.png', 32: 'icons/bar-' + scheme + '-32.png' } });
chrome.storage.local.get('luaScheme').then((r) => { if (r.luaScheme) barIcon(r.luaScheme); });
chrome.runtime.onMessage.addListener((msg) => { if (msg && (msg.scheme === 'dark' || msg.scheme === 'light')) { chrome.storage.local.set({ luaScheme: msg.scheme }); barIcon(msg.scheme); } });
