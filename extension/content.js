/* Lua: Chrome extension, V3 (one click saves a photo). Design: Figma "7. Chrome extension · V3", prototype /v3.html.
   Everything the extension draws lives in one shadow root, so the page's styles and ours never mix. */
(() => {
  if (window.__luaExtension) return; window.__luaExtension = true;

  // Where saved photos go. Empty: they are kept in this browser only (demo). Set a URL to POST each save as JSON.
  const ENDPOINT = '';
  const LUA_URL = 'https://lua-apparel.vercel.app/?screen=grid';   // straight to the feed: the person is already signed in
  const MIN_SIDE = 140;            // smaller images (avatars, icons) are ignored
  const SAVE_MS = 900, JUST_MS = 1800, SIGNIN_MS = 1200, SIGNED_MS = 1100, EXIT_MS = 200;
  const DEFAULTS = { on: true, signedIn: false, winDismissed: false, hoverBtn: true, saved: {} };

  const SYMBOL = '<svg viewBox="0 0 29.4 24" fill="none" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M14.6619 1.90035C18.2304 -0.880343 23.4044 -0.606816 26.7135 2.70525C30.2529 6.24784 30.2652 12.0323 26.7135 15.5872C23.6931 18.6103 20.3804 21.1807 16.9184 23.3688L16.9172 23.3703L16.9092 23.3752C15.5299 24.2137 13.7998 24.2032 12.4596 23.3749L12.4591 23.3748C8.98762 21.2013 5.66039 18.5712 2.67914 15.5872C-0.913713 11.9911 -0.87232 6.25992 2.67914 2.70525C5.95794 -0.576415 11.1219 -0.849321 14.6619 1.90035ZM12.9261 3.63522C10.314 1.78832 6.72111 2.07691 4.38625 4.41386C1.77671 7.02579 1.75941 11.2496 4.38625 13.8788C7.25271 16.7478 10.39 19.2501 13.7185 21.3374C14.2873 21.6869 15.0697 21.7085 15.6425 21.3381L15.9504 21.1381C19.1293 19.063 22.2068 16.6807 25.0062 13.8788C27.6154 11.2673 27.5803 6.99028 25.0062 4.41386C22.6625 2.06805 19.0192 1.8004 16.4016 3.63508C18.4185 6.06717 19.6027 9.16716 19.6031 12.5599L19.6043 12.6539C19.6118 14.6232 18.4688 16.2777 16.833 17.0633C16.1878 17.3833 15.4715 17.5299 14.6644 17.5299C13.9527 17.5299 13.2731 17.3853 12.6509 17.105L12.5272 17.0472C10.8553 16.2343 9.7266 14.5513 9.73579 12.5948C9.73694 9.20012 10.9373 6.0766 12.9261 3.63522ZM14.6638 5.32786C13.1029 7.33688 12.15 9.86012 12.139 12.5838C12.1509 13.5729 12.6964 14.4133 13.4919 14.8264L13.5698 14.8652L13.5712 14.8658C13.9167 15.0384 14.2039 15.1293 14.6659 15.1293C15.1299 15.1293 15.4568 15.0369 15.7572 14.8677L15.7619 14.8652C16.5932 14.4673 17.2046 13.6011 17.1927 12.5824V12.5812C17.2042 9.85628 16.2884 7.34862 14.6638 5.32786Z" fill="currentColor"/></svg>';
  const GOOGLE = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"> <path d="M17.5 10.3232C17.5 9.69391 17.4489 9.23473 17.3384 8.75854H10.153V11.5986H14.3707C14.2857 12.3045 13.8265 13.3674 12.8061 14.0816L12.7918 14.1767L15.0637 15.9367L15.2211 15.9524C16.6666 14.6174 17.5 12.6531 17.5 10.3232Z" fill="#4285F4" /> <path d="M10.1531 17.8062C12.2194 17.8062 13.954 17.1259 15.2211 15.9525L12.8061 14.0817C12.1599 14.5324 11.2925 14.847 10.1531 14.847C8.12927 14.847 6.4116 13.512 5.79929 11.6667L5.70954 11.6744L3.34721 13.5026L3.31631 13.5885C4.5748 16.0885 7.15984 17.8062 10.1531 17.8062Z" fill="#34A853" /> <path d="M5.79929 11.6667C5.63772 11.1905 5.54422 10.6802 5.54422 10.1531C5.54422 9.62581 5.63773 9.11562 5.79079 8.63944L5.78651 8.53802L3.39457 6.68042L3.31631 6.71764C2.79762 7.75507 2.5 8.92006 2.5 10.1531C2.5 11.386 2.79762 12.551 3.31631 13.5884L5.79929 11.6667Z" fill="#FBBC05" /> <path d="M10.1531 5.45916C11.5901 5.45916 12.5595 6.07991 13.1122 6.59865L15.2721 4.4898C13.9456 3.25681 12.2194 2.5 10.1531 2.5C7.15984 2.5 4.5748 4.21767 3.31631 6.71765L5.79079 8.63945C6.4116 6.79421 8.12927 5.45916 10.1531 5.45916Z" fill="#EB4335" /> </svg>';
  const icon = (d, size) => '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  // Serenity 2 icons (stroke), exported from the library
  const I = {
    close: 'M18 6L6 18M6 6L18 18',
    check: 'M4.5 12.38L9.75 17.4L19.5 7.12',
    more: 'M6.25 12C6.25 12.41 5.91 12.75 5.5 12.75C5.09 12.75 4.75 12.41 4.75 12C4.75 11.59 5.09 11.25 5.5 11.25C5.91 11.25 6.25 11.59 6.25 12ZM12.75 12C12.75 12.41 12.41 12.75 12 12.75C11.59 12.75 11.25 12.41 11.25 12C11.25 11.59 11.59 11.25 12 11.25C12.41 11.25 12.75 11.59 12.75 12ZM19.25 12C19.25 12.41 18.91 12.75 18.5 12.75C18.09 12.75 17.75 12.41 17.75 12C17.75 11.59 18.09 11.25 18.5 11.25C18.91 11.25 19.25 11.59 19.25 12Z',
    back: 'M10.25 6L4.25 12L10.25 18M4.25 12H19.75',
    settings: 'M10.32 4.65L10.44 3.73C10.51 3.24 10.93 2.86 11.43 2.86H12.57C13.07 2.86 13.49 3.24 13.56 3.73L13.68 4.65C13.72 5 13.96 5.31 14.29 5.44L15.02 5.75C15.35 5.88 15.73 5.83 16.01 5.62L16.74 5.05C17.14 4.75 17.7 4.78 18.06 5.14L18.86 5.94C19.22 6.3 19.25 6.86 18.95 7.26L18.39 7.99C18.17 8.27 18.12 8.65 18.25 8.98L18.56 9.71C18.69 10.04 19 10.28 19.35 10.32L20.27 10.44C20.76 10.51 21.14 10.93 21.14 11.43V12.57C21.14 13.07 20.76 13.49 20.27 13.56L19.35 13.68C19 13.72 18.69 13.96 18.56 14.29L18.25 15.02C18.12 15.35 18.17 15.73 18.39 16.01L18.95 16.74C19.25 17.14 19.22 17.7 18.86 18.06L18.06 18.86C17.7 19.22 17.14 19.25 16.74 18.95L16.01 18.39C15.73 18.17 15.35 18.12 15.02 18.25L14.29 18.56C13.96 18.69 13.72 19 13.68 19.35L13.56 20.27C13.49 20.76 13.07 21.14 12.57 21.14H11.43C10.93 21.14 10.51 20.76 10.44 20.27L10.32 19.35C10.28 19 10.04 18.69 9.71 18.56L8.98 18.25C8.65 18.12 8.27 18.17 7.99 18.39L7.26 18.95C6.86 19.25 6.3 19.22 5.94 18.86L5.14 18.06C4.78 17.7 4.75 17.14 5.05 16.74L5.62 16.01C5.83 15.73 5.88 15.35 5.75 15.02L5.44 14.29C5.31 13.96 5 13.72 4.65 13.68L3.73 13.56C3.24 13.49 2.86 13.07 2.86 12.57V11.43C2.86 10.93 3.24 10.51 3.73 10.44L4.65 10.32C5 10.28 5.31 10.04 5.44 9.71L5.75 8.98C5.88 8.65 5.83 8.27 5.62 7.99L5.05 7.26C4.75 6.86 4.78 6.3 5.14 5.94L5.94 5.14C6.3 4.78 6.86 4.75 7.26 5.05L7.99 5.62C8.27 5.83 8.65 5.88 8.98 5.75L9.71 5.44C10.04 5.31 10.28 5 10.32 4.65ZM14.75 12C14.75 13.52 13.52 14.75 12 14.75C10.48 14.75 9.25 13.52 9.25 12C9.25 10.48 10.48 9.25 12 9.25C13.52 9.25 14.75 10.48 14.75 12Z',
    signout: 'M16.25 16L20.25 12L16.25 8M20.25 12H9M10.5 3.75H7.12C4.42 3.75 3.75 4.42 3.75 7.12V16.88C3.75 19.57 4.42 20.25 7.12 20.25H10.5',
    external: 'M20 10V4H14M20 4L11.5 12.5M11 4H7.5C4.7 4 4 4.7 4 7.5V14.75C4 18.95 5.05 20 9.25 20H16.5C19.3 20 20 19.3 20 16.5V13'
  };
  const ALERT = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="#D95C5C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6.04167V10.625M17.5 10C17.5 14.1417 14.1417 17.5 10 17.5C5.85833 17.5 2.5 14.1417 2.5 10C2.5 5.85833 5.85833 2.5 10 2.5C14.1417 2.5 17.5 5.85833 17.5 10ZM10.625 13.75C10.625 14.0917 10.3417 14.375 10 14.375C9.65833 14.375 9.375 14.0917 9.375 13.75C9.375 13.4083 9.65833 13.125 10 13.125C10.3417 13.125 10.625 13.4083 10.625 13.75Z"/></svg>';

  const CSS = `
:host { all: initial; }
.root { --surface: #F4F2ED; --primary: #2B2721; --control: #ECE9E4; --text-2: rgba(0,0,0,.72); --text-btn: #4A4A4A; --stroke: rgba(0,0,0,.10); --edge: #E4E3E2;
  --elev: 0 1px 0 rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.08), 0 4px 4px rgba(0,0,0,.04), 0 2px 2px rgba(0,0,0,.04), 0 1px 1px rgba(0,0,0,.04), 0 0 0 1px rgba(0,0,0,.08);
  --m-feedback: 100ms; --m-toggle: 150ms; --m-enter-s: 150ms; --m-enter-m: 250ms; --m-exit-m: 200ms; --m-stagger: 50ms; --m-spin: 800ms;
  --e-default: cubic-bezier(.2,0,0,1); --e-enter: cubic-bezier(0,0,0,1); --e-exit: cubic-bezier(.3,0,1,1);
  position: fixed; inset: 0; z-index: 2147483647; pointer-events: none; color: var(--primary); font: 400 14px/20px "Lua Inter", Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; -webkit-font-smoothing: antialiased; text-align: left; letter-spacing: normal; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; margin: 0; }
:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
[hidden] { display: none !important; }
svg { display: block; flex: none; }

/* Photo states */
.card { position: fixed; overflow: hidden; pointer-events: none; }
.scrim { position: absolute; inset: 0; background: rgba(0,0,0,.48); animation: fade var(--m-enter-s) var(--e-enter) both; }
.action { position: absolute; left: 50%; top: 50%; display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 6px 10px 6px 8px; border: 0; border-radius: 9999px; background: var(--surface); color: var(--primary); font-size: 14px; line-height: 20px; white-space: nowrap; pointer-events: auto; transform: translate(-50%, -50%); box-shadow: 0 1px 2px rgba(0,0,0,.08), 0 8px 24px rgba(0,0,0,.08); animation: pop-c var(--m-enter-s) var(--e-enter) both; transition: background var(--m-feedback) var(--e-default); }
.action:hover { background: #fff; }
.action:active { transform: translate(-50%, -50%) scale(.98); }
.action svg { width: 20px; height: 16px; }
.spin { position: absolute; left: 50%; top: 50%; width: 24px; height: 24px; margin: -12px 0 0 -12px; border-radius: 50%; border: 2.5px solid rgba(255,255,255,.32); border-top-color: #fff; animation: spin var(--m-spin) linear infinite, fade var(--m-enter-s) var(--e-enter) both; }
.status { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; padding: 8px; color: #fff; text-align: center; animation: rise var(--m-enter-m) var(--e-enter) both; }
.status .msg { display: inline-flex; align-items: center; gap: 4px; font-size: 14px; line-height: 20px; }
.status .when { font-size: 12px; line-height: 16px; color: rgba(255,255,255,.72); }
.draw path { stroke-dasharray: 24; stroke-dashoffset: 24; animation: draw var(--m-enter-m) var(--e-default) var(--m-enter-s) forwards; }

/* Saved mark, top left of a saved photo: on hover it shows X and the label beside it */
.mark { position: fixed; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 9999px; background: var(--surface); color: var(--primary); pointer-events: auto; animation: pop var(--m-enter-m) var(--e-default) both; transition: background var(--m-feedback) var(--e-default); }
.mark:hover { background: #fff; }
.mark .m, .mark .x { position: absolute; inset: 0; margin: auto; transition: opacity var(--m-toggle) var(--e-default), transform var(--m-toggle) var(--e-default); }
.mark .m { width: 12px; height: 10px; }
.mark .x { width: 12px; height: 12px; stroke-width: 2; opacity: 0; transform: rotate(-45deg) scale(.6); }
.mark .lbl { position: absolute; left: 26px; top: 2px; color: #fff; font-size: 12px; line-height: 16px; white-space: nowrap; pointer-events: none; opacity: 0; transform: translateX(-4px); transition: opacity var(--m-enter-s) var(--e-enter), transform var(--m-enter-s) var(--e-enter); }
.mark:hover .m, .mark:focus-visible .m { opacity: 0; transform: scale(.6); }
.mark:hover .x, .mark:focus-visible .x { opacity: 1; transform: none; }
.mark:hover .lbl, .mark:focus-visible .lbl { opacity: 1; transform: none; }

/* Window: sign-in and settings */
.win { position: fixed; right: 8px; top: 8px; width: 344px; max-width: calc(100vw - 16px); display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 1px solid var(--edge); border-radius: 16px; background: var(--surface); box-shadow: var(--elev); pointer-events: auto; transform-origin: top right; animation: win-in var(--m-enter-m) var(--e-enter) both; }
.win.is-leaving { animation: leave var(--m-exit-m) var(--e-exit) both; pointer-events: none; }
.head { display: flex; align-items: center; gap: 8px; min-height: 32px; }
.head h2 { flex: 1; margin: 0; font: inherit; font-weight: 500; font-size: 18px; line-height: 24px; }
.head .logo svg { width: 29px; height: 24px; }
.head .end { margin-left: auto; display: flex; gap: 4px; }
.icon-btn { flex: none; width: 32px; height: 32px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 9999px; background: transparent; color: var(--text-btn); transition: background var(--m-feedback) var(--e-default), transform var(--m-feedback) var(--e-default); }
.icon-btn:hover { background: rgba(0,0,0,.06); }
.icon-btn:active { transform: scale(.98); }
.back { margin-left: -8px; }
.desc { margin: 0; font-size: 16px; line-height: 24px; color: var(--text-2); }
.btn { width: 100%; height: 40px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 0 16px; border: 1px solid transparent; border-radius: 9999px; font-size: 14px; line-height: 20px; text-decoration: none; transition: opacity var(--m-feedback) var(--e-default), background var(--m-feedback) var(--e-default), transform var(--m-feedback) var(--e-default); }
.btn:active { transform: scale(.98); }
.btn--xs { height: 32px; padding: 0 12px; }
.btn--google { height: 48px; padding: 4px 20px 4px 16px; font-size: 16px; background: var(--primary); color: #fff; }
.btn--google:hover { opacity: .9; }
.btn--google[aria-disabled="true"] { cursor: default; opacity: 1; }
.btn--google .spinner { width: 20px; height: 20px; border-radius: 50%; border: 2px solid rgba(255,255,255,.24); border-top-color: #fff; animation: spin var(--m-spin) linear infinite; }
.btn--google.is-done { animation: rise var(--m-enter-s) var(--e-enter) both; }
.btn--outlined { background: transparent; border-color: var(--stroke); color: var(--text-btn); }
.btn--ghost { background: transparent; color: var(--text-btn); }
.btn--outlined:hover, .btn--ghost:hover { background: rgba(0,0,0,.04); }
.acct, .row { display: flex; align-items: center; gap: 12px; }
.acct img { flex: none; width: 40px; height: 40px; border-radius: 9999px; object-fit: cover; background: var(--control); }
.acct b, .row b, .user b { display: block; font-weight: 400; font-size: 14px; line-height: 20px; color: var(--primary); }
.acct span, .row span { display: block; margin-top: 2px; font-size: 12px; line-height: 18px; color: var(--text-2); }
.row > div { flex: 1; min-width: 0; }
.kbd { display: inline-flex; align-items: center; height: 20px; padding: 0 6px 2px; border-radius: 9999px; background: var(--control); color: var(--text-btn); font: 400 12px/18px "Lua Plex Mono", "IBM Plex Mono", ui-monospace, Menlo, monospace; }
.switch { flex: none; position: relative; width: 36px; height: 20px; padding: 0; border: 0; border-radius: 9999px; background: var(--control); transition: background var(--m-toggle) var(--e-default); }
.switch::after { content: ''; position: absolute; left: 2px; top: 2px; width: 16px; height: 16px; border-radius: 9999px; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.2); transition: transform var(--m-toggle) var(--e-default); }
.switch[aria-checked="true"] { background: var(--primary); }
.switch[aria-checked="true"]::after { transform: translateX(16px); background: var(--surface); }
.sep { height: 1px; margin: 0; border: 0; background: var(--stroke); }

/* Floating More button and its menu */
.fab-wrap { position: fixed; right: 16px; top: 16px; width: 24px; height: 24px; pointer-events: auto; }
.fab { width: 24px; height: 24px; display: grid; place-items: center; padding: 0; border: 1px solid var(--edge); border-radius: 9999px; background: var(--surface); color: var(--primary); box-shadow: var(--elev); animation: pop var(--m-enter-m) var(--e-default) both; transition: background var(--m-feedback) var(--e-default), transform var(--m-feedback) var(--e-default); }
.fab:hover, .fab[aria-expanded="true"] { background: #fff; }
.fab:active { transform: scale(.92); }
.menu { position: absolute; right: 0; top: 28px; width: 240px; padding: 4px; border: 1px solid var(--edge); border-radius: 12px; background: var(--surface); box-shadow: var(--elev); transform-origin: top right; animation: pop-menu var(--m-enter-s) var(--e-enter) both; }
.user { display: flex; align-items: center; gap: 8px; padding: 6px 8px; }
.user img { flex: none; width: 32px; height: 32px; border-radius: 9999px; object-fit: cover; background: var(--control); }
.user span { display: block; font-size: 12px; line-height: 16px; color: var(--text-2); }
.menu .sep { margin: 4px 0; }
.menu button, .menu a { text-decoration: none; width: 100%; height: 32px; display: flex; align-items: center; gap: 8px; padding: 0 8px; border: 0; border-radius: 8px; background: transparent; color: var(--primary); font-size: 14px; line-height: 20px; text-align: left; transition: background var(--m-feedback) var(--e-default); }
.menu button:hover, .menu button:focus-visible, .menu a:hover, .menu a:focus-visible { background: rgba(0,0,0,.06); }

/* Toast: errors only */
.toast { position: fixed; right: 8px; width: 344px; max-width: calc(100vw - 16px); display: flex; align-items: center; gap: 12px; min-height: 64px; padding: 12px; border-radius: 12px; background: var(--primary); color: #fff; font-size: 16px; line-height: 20px; box-shadow: 0 8px 24px rgba(0,0,0,.18), 0 2px 6px rgba(0,0,0,.1); pointer-events: auto; animation: toast-in var(--m-enter-m) var(--e-enter) both; }
.toast span { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toast button { flex: none; height: 32px; display: inline-flex; align-items: center; justify-content: center; padding: 0 12px; border: 0; border-radius: 9999px; background: transparent; color: inherit; font-size: 14px; line-height: 20px; transition: background var(--m-feedback) var(--e-default); }
.toast button:hover { background: rgba(255,255,255,.12); }
.toast .x { width: 32px; padding: 0; }

@keyframes fade { from { opacity: 0; } }
@keyframes rise { from { opacity: 0; transform: translateY(4px); } }
@keyframes pop { from { opacity: 0; transform: scale(.6); } }
@keyframes pop-c { from { opacity: 0; transform: translate(-50%, -50%) scale(.96); } }
@keyframes pop-menu { from { opacity: 0; transform: scale(.96); } }
@keyframes win-in { from { opacity: 0; transform: translateY(-4px) scale(.96); } }
@keyframes leave { to { opacity: 0; transform: translateY(-8px); } }
@keyframes toast-in { from { opacity: 0; transform: translateY(-8px); } }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { * { animation-duration: .01ms !important; transition-duration: .01ms !important; } }
`;

  // ---------- state ----------
  let st = Object.assign({}, DEFAULTS);                       // kept in chrome.storage.local, shared by every tab
  const ui = { menu: false, settings: false, win: false, signing: false, signedOk: false, toast: null };
  const saving = new Map(), just = new Map();               // key -> img, for the states that outlive the hover
  let target = null, savedImgs = [], frame = 0, toastN = 0, lastX = -1, lastY = -1;

  const store = (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) ? chrome.storage.local : null;
  const asset = (p) => (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) ? chrome.runtime.getURL(p) : p;
  const persist = () => new Promise((res, rej) => { if (!store) return res(); try { store.set({ lua: st }, () => { const e = chrome.runtime.lastError; e ? rej(e) : res(); }); } catch (e) { rej(e); } });

  // ---------- DOM ----------
  const host = document.createElement('lua-extension');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<style>' + CSS + '</style><div class="root" lang="en"><div id="cards"></div><div id="marks"></div><section class="win" id="win" aria-label="Lua" hidden></section><div class="fab-wrap" id="fabwrap" hidden><button class="fab" id="fab" type="button" aria-label="Lua menu" aria-haspopup="menu" aria-expanded="false">' + icon(I.more) + '</button><div id="menu"></div></div><div id="toast"></div></div>';
  const $ = (id) => shadow.getElementById(id);
  const cardsEl = $('cards'), marksEl = $('marks'), win = $('win'), fabWrap = $('fabwrap'), fab = $('fab'), menuEl = $('menu'), toastEl = $('toast');
  const mount = () => { if (!host.isConnected) (document.documentElement || document.body).appendChild(host); };
  mount();

  // Inter comes with the extension; a font built from data is not subject to the page's font rules. Falls back to the system font.
  [['Lua Inter', 'Inter-Regular', '400'], ['Lua Inter', 'Inter-Medium', '500'], ['Lua Plex Mono', 'IBMPlexMono-Regular', '400']].forEach((f) => {
    fetch(asset('fonts/' + f[1] + '.woff2')).then((r) => r.arrayBuffer()).then((buf) => { const face = new FontFace(f[0], buf, { weight: f[2], style: 'normal' }); return face.load().then(() => document.fonts.add(face)); }).catch(() => {});
  });

  // ---------- helpers ----------
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const stamp = (ms) => { const d = new Date(ms); let h = d.getHours(); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + ':' + String(d.getMinutes()).padStart(2, '0') + ap + ' ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); };
  const srcOf = (img) => img.currentSrc || img.src || '';
  const keyOf = (img) => { const s = srcOf(img); if (!s) return ''; try { const u = new URL(s, location.href); return u.protocol === 'data:' || u.protocol === 'blob:' ? s.slice(0, 200) : u.origin + u.pathname; } catch (e) { return s; } };
  const eligible = (img) => { if (!img || !img.isConnected || !srcOf(img)) return false; const r = img.getBoundingClientRect(); return r.width >= MIN_SIDE && r.height >= MIN_SIDE; };
  const active = () => st.on && st.signedIn;
  const ours = (e) => e.composedPath && e.composedPath().indexOf(host) > -1;

  // The part of the photo you actually see, and its corners. Sites crop and round a photo with boxes around it
  // (Pinterest and Instagram both do), so the photo's own box and radius are not enough: walk up through the boxes
  // that clip it, cut the rectangle to them, and take each corner's radius from whichever box that corner belongs to.
  const px = (v, w, h) => { const parts = String(v).split(' '); const one = (s, side) => s.indexOf('%') > -1 ? parseFloat(s) * side / 100 : parseFloat(s) || 0; return Math.max(one(parts[0], w), one(parts[1] || parts[0], h)); };
  const radii = (cs, b) => [cs.borderTopLeftRadius, cs.borderTopRightRadius, cs.borderBottomRightRadius, cs.borderBottomLeftRadius].map((v) => px(v, b.width, b.height));
  function boxOf(img) {
    const r = img.getBoundingClientRect(); let L = r.left, T = r.top, R = r.right, B = r.bottom;
    const ics = getComputedStyle(img), clips = [{ b: r, rad: radii(ics, r) }];
    // object-fit: contain leaves empty bands beside the photo; cover only the photo (centred, the default position)
    if ((ics.objectFit === 'contain' || ics.objectFit === 'scale-down') && img.naturalWidth && img.naturalHeight && r.width && r.height) {
      let k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight); if (ics.objectFit === 'scale-down') k = Math.min(k, r.width / img.offsetWidth || 1);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      if (r.width - w > 2) { L += (r.width - w) / 2; R = L + w; } if (r.height - h > 2) { T += (r.height - h) / 2; B = T + h; }
    }
    for (let el = img.parentElement, i = 0; el && el !== document.documentElement && i < 12; el = el.parentElement, i++) {
      const cs = getComputedStyle(el); if (cs.display === 'contents') continue;
      const clipsX = cs.overflowX !== 'visible', clipsY = cs.overflowY !== 'visible', hasClipPath = cs.clipPath && cs.clipPath !== 'none';
      if (!clipsX && !clipsY && !hasClipPath) continue;
      const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
      if (clipsX || hasClipPath) { L = Math.max(L, b.left); R = Math.min(R, b.right); }
      if (clipsY || hasClipPath) { T = Math.max(T, b.top); B = Math.min(B, b.bottom); }
      const own = radii(cs, b), round = hasClipPath && /inset\([^)]*round\s+([^)]+)\)/.exec(cs.clipPath);
      if (round) { const v = px(round[1].trim().split(/\s+/)[0], b.width, b.height); for (let n = 0; n < 4; n++) own[n] = Math.max(own[n], v); }
      clips.push({ b: b, rad: own });
    }
    const selfClip = ics.clipPath && /inset\([^)]*round\s+([^)]+)\)/.exec(ics.clipPath);
    if (selfClip) { const v = px(selfClip[1].trim().split(/\s+/)[0], r.width, r.height); for (let n = 0; n < 4; n++) clips[0].rad[n] = Math.max(clips[0].rad[n], v); }
    const rad = [0, 0, 0, 0], near = (p, q) => Math.abs(p - q) <= 2;
    clips.forEach((k) => {
      if (near(k.b.left, L) && near(k.b.top, T)) rad[0] = Math.max(rad[0], k.rad[0]);
      if (near(k.b.right, R) && near(k.b.top, T)) rad[1] = Math.max(rad[1], k.rad[1]);
      if (near(k.b.right, R) && near(k.b.bottom, B)) rad[2] = Math.max(rad[2], k.rad[2]);
      if (near(k.b.left, L) && near(k.b.bottom, B)) rad[3] = Math.max(rad[3], k.rad[3]);
    });
    // Nothing found: some sites round the photo with a box of the same size that does not clip (a mask, a hover layer)
    if (!rad.some(Boolean)) for (let el = img.parentElement, i = 0; el && el !== document.documentElement && i < 12; el = el.parentElement, i++) {
      const b = el.getBoundingClientRect(); if (!near(b.left, L) || !near(b.top, T) || !near(b.right, R) || !near(b.bottom, B)) continue;
      const own = radii(getComputedStyle(el), b); if (own.some(Boolean)) { own.forEach((v, n) => { rad[n] = v; }); break; }
    }
    const cap = Math.min(R - L, B - T) / 2;
    return { left: L, top: T, width: Math.max(0, R - L), height: Math.max(0, B - T), right: R, bottom: B, radius: rad.map((v) => Math.max(0, Math.min(v, cap)) + 'px').join(' ') };
  }
  function imageAt(x, y) {
    const els = document.elementsFromPoint(x, y);
    for (let i = 0; i < els.length; i++) { const el = els[i]; if (el === host) continue; if (el.tagName === 'IMG' && eligible(el)) return el; }
    return null;
  }

  // ---------- photo cards and marks ----------
  const cards = new Map();                                   // key -> { el, img, state }
  function cardState(key, img) {
    if (saving.has(key)) return 'saving';
    if (just.has(key)) return 'just';
    if (img !== target) return '';
    if (st.saved[key]) return 'saved';
    return st.hoverBtn ? 'add' : '';
  }
  function cardHtml(state, key) {
    const scrim = '<div class="scrim"></div>';
    if (state === 'add') return scrim + '<button class="action" type="button" data-act="save">' + SYMBOL + 'Add to Lua</button>';
    if (state === 'saving') return scrim + '<span class="spin" role="progressbar" aria-label="Saving to Lua"></span>';
    if (state === 'just') return scrim + '<div class="status" role="status"><span class="msg"><span class="draw">' + icon(I.check) + '</span>Added to Lua</span></div>';
    return scrim + '<div class="status"><span class="msg">Already in Lua</span><span class="when">Added ' + stamp(st.saved[key].time) + '</span></div>';
  }
  function place(el, img) { const r = boxOf(img); el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; el.style.width = r.width + 'px'; el.style.height = r.height + 'px'; el.style.borderRadius = r.radius; }
  function layout() {
    frame = 0; mount();
    const want = new Map();
    if (target && !target.isConnected) target = lastX < 0 ? null : imageAt(lastX, lastY);   // the page replaced the element
    if (active()) {
      saving.forEach((img, k) => want.set(k, img)); just.forEach((img, k) => want.set(k, img));
      if (target && eligible(target)) { const k = keyOf(target); if (k && !want.has(k) && cardState(k, target)) want.set(k, target); }
    }
    cards.forEach((c, k) => { if (!want.has(k) || !want.get(k).isConnected) { c.el.remove(); cards.delete(k); } });
    want.forEach((img, k) => {
      if (!img.isConnected) return;
      const state = cardState(k, img); let c = cards.get(k);
      if (!c) { c = { el: document.createElement('div'), img: img, state: '' }; c.el.className = 'card'; c.el.dataset.key = k; cardsEl.appendChild(c.el); cards.set(k, c); }
      c.img = img;
      if (c.state !== state) { c.state = state; c.el.innerHTML = cardHtml(state, k); }
      place(c.el, img);
    });
    // marks on saved photos that are on screen
    const seen = new Set(), vh = innerHeight, vw = innerWidth;
    if (active()) savedImgs.forEach((img) => {
      const k = keyOf(img); if (!img.isConnected || !st.saved[k] || seen.has(k) || !eligible(img)) return;
      const r = boxOf(img); if (r.width < 40 || r.height < 40 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) return;
      seen.add(k);
      let m = null;
      for (const el of marksEl.children) if (el.dataset.key === k) { m = el; break; }
      if (!m) { m = document.createElement('button'); m.type = 'button'; m.className = 'mark'; m.dataset.key = k; m.dataset.act = 'remove'; m.setAttribute('aria-label', 'Remove from Lua'); m.innerHTML = '<span class="m">' + SYMBOL + '</span>' + icon(I.close, 12).replace('<svg ', '<svg class="x" ') + '<span class="lbl">Remove from Lua</span>'; m._img = img; marksEl.appendChild(m); }
      m._img = img; m.style.left = r.left + 8 + 'px'; m.style.top = r.top + 8 + 'px';
    });
    for (const el of Array.from(marksEl.children)) if (!seen.has(el.dataset.key)) el.remove();
  }
  const schedule = () => { if (!frame) frame = requestAnimationFrame(layout); };
  function rescan() { const keys = st.saved; savedImgs = []; if (!Object.keys(keys).length) return schedule(); const imgs = document.images; for (let i = 0; i < imgs.length; i++) if (keys[keyOf(imgs[i])]) savedImgs.push(imgs[i]); schedule(); }

  // ---------- window, menu, toast ----------
  function chromeUi() {
    const closeB = '<button class="icon-btn" type="button" data-act="win-close" aria-label="Close">' + icon(I.close) + '</button>';
    const view = !st.on ? '' : (!st.signedIn && (ui.win || !st.winDismissed) ? 'signin' : (st.signedIn && ui.settings ? 'settings' : ''));
    const account = '<img src="' + asset('img/account.jpg') + '" alt=""><div><b>Alex Morgan</b><span>alex.morgan@gmail.com</span></div>';
    let h = '';
    if (view === 'signin') {
      const b = ui.signing ? '<button class="btn btn--google" type="button" aria-disabled="true" aria-label="Signing in"><span class="spinner"></span></button>'
        : (ui.signedOk ? '<button class="btn btn--google is-done" type="button" aria-disabled="true"><span class="draw">' + icon(I.check, 20) + '</span>Signed in</button>'
          : '<button class="btn btn--google" type="button" data-act="signin">' + GOOGLE + 'Continue with Google</button>');
      h = '<div class="head"><span class="logo">' + SYMBOL + '</span><span class="end">' + closeB + '</span></div><p class="desc">Save photos from any site to Lua.</p>' + b;
    } else if (view === 'settings') {
      h = '<div class="head"><button class="icon-btn back" type="button" data-act="win-close" aria-label="Back">' + icon(I.back) + '</button><h2>Settings</h2><span class="end">' + closeB + '</span></div>'
        + '<div class="acct">' + account + '</div>'
        + '<div class="row"><div><b id="lh">Button on photos</b><span>Show Add to Lua on hover</span></div><button class="switch" type="button" role="switch" aria-labelledby="lh" aria-checked="' + st.hoverBtn + '" data-act="hover-btn"></button></div>'
        + '<div class="row"><div><b>Shortcut</b><span>Adds the photo you point at</span></div><kbd class="kbd">Alt+L</kbd></div>'
        + '<a class="btn btn--outlined btn--xs" href="' + LUA_URL + '" target="_blank" rel="noopener">Open Lua' + icon(I.external) + '</a>'
        + '<hr class="sep">'
        + '<button class="btn btn--ghost btn--xs" type="button" data-act="signout">' + icon(I.signout) + 'Sign out</button>';
    }
    const key = view + '|' + ui.signing + '|' + ui.signedOk + '|' + st.hoverBtn;
    if (win.dataset.k !== key) { win.dataset.k = key; win.innerHTML = h; }
    win.hidden = !view;
    fabWrap.hidden = !st.on || !!view; fab.setAttribute('aria-expanded', ui.menu ? 'true' : 'false');
    const mKey = ui.menu && st.signedIn ? '1' : '';
    if (menuEl.dataset.k !== mKey) { menuEl.dataset.k = mKey; menuEl.innerHTML = mKey ? '<div class="menu" role="menu" aria-label="Account"><div class="user">' + account + '</div><hr class="sep"><a role="menuitem" href="' + LUA_URL + '" target="_blank" rel="noopener" data-link="1">' + icon(I.external) + 'Go to Lua Apparel</a><hr class="sep"><button role="menuitem" type="button" data-act="settings">' + icon(I.settings) + 'Settings</button><button role="menuitem" type="button" data-act="signout">' + icon(I.signout) + 'Sign out</button></div>' : ''; }
    const t = ui.toast, tk = t ? t.kind + ':' + t.n : '';
    if (toastEl.dataset.k !== tk) {
      toastEl.dataset.k = tk;
      toastEl.innerHTML = !t ? '' : '<div class="toast" role="alert">' + ALERT + '<span>' + (t.kind === 'signin' ? 'Couldn\'t sign in' : 'Couldn\'t save') + '</span><button type="button" data-act="' + (t.kind === 'signin' ? 'signin' : 'retry') + '">Try again</button><button class="x" type="button" data-act="toast-close" aria-label="Close">' + icon(I.close) + '</button></div>';
    }
    const te = toastEl.firstChild; if (te) te.style.top = (win.hidden ? 48 : win.offsetTop + win.offsetHeight + 8) + 'px';
    schedule();
  }
  const toast = (t) => { if (t) t.n = ++toastN; ui.toast = t; };
  const leave = (change) => { win.classList.add('is-leaving'); setTimeout(() => { win.classList.remove('is-leaving'); change(); chromeUi(); }, EXIT_MS); };

  // ---------- actions ----------
  function save(img) {
    if (!active() || !eligible(img)) return; const k = keyOf(img); if (!k || st.saved[k] || saving.has(k)) return;
    saving.set(k, img); toast(null); chromeUi();
    const entry = { src: srcOf(img), page: location.href, alt: img.alt || '', time: Date.now() };
    const send = ENDPOINT ? fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) }).then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); }) : Promise.resolve();
    Promise.all([send, new Promise((r) => setTimeout(r, SAVE_MS))]).then(() => { st.saved[k] = entry; return persist(); }).then(() => {
      saving.delete(k); just.set(k, img); rescan(); chromeUi();
      setTimeout(() => { just.delete(k); schedule(); }, JUST_MS);
    }).catch(() => { saving.delete(k); delete st.saved[k]; toast({ kind: 'save', img: img }); chromeUi(); });
  }
  function remove(k) { delete st.saved[k]; just.delete(k); persist().catch(() => {}); rescan(); chromeUi(); }
  function act(a, el) {
    if (a === 'save') { const c = el.closest('.card'); const card = c && cards.get(c.dataset.key); if (card) save(card.img); }
    else if (a === 'remove') remove(el.dataset.key);
    else if (a === 'retry') { const t = ui.toast; toast(null); chromeUi(); if (t && t.img) save(t.img); }
    else if (a === 'toast-close') { toast(null); chromeUi(); }
    else if (a === 'signin') {
      if (ui.signing || ui.signedOk) return; ui.signing = true; ui.win = true; toast(null); chromeUi();
      // Sign-in is simulated in this build: there is no Lua account service to talk to yet.
      setTimeout(() => { ui.signing = false; ui.signedOk = true; chromeUi();
        setTimeout(() => leave(() => { ui.signedOk = false; ui.win = false; ui.settings = false; st.signedIn = true; st.winDismissed = false; persist().catch(() => {}); rescan(); }), SIGNED_MS);
      }, SIGNIN_MS);
    }
    else if (a === 'win-close') leave(() => { ui.win = false; ui.settings = false; if (!st.signedIn) { st.winDismissed = true; persist().catch(() => {}); } });
    else if (a === 'settings') { ui.menu = false; ui.settings = true; chromeUi(); }
    else if (a === 'signout') { ui.menu = false; ui.settings = false; ui.win = true; st.signedIn = false; st.winDismissed = false; target = null; persist().catch(() => {}); chromeUi(); }
    else if (a === 'hover-btn') { st.hoverBtn = !st.hoverBtn; persist().catch(() => {}); chromeUi(); const sw = win.querySelector('.switch'); if (sw) sw.focus(); }
  }

  // ---------- events ----------
  shadow.addEventListener('click', (e) => {
    const el = e.target.closest && e.target.closest('[data-act]');
    if (el) { e.preventDefault(); e.stopPropagation(); act(el.dataset.act, el); return; }
    if (e.target.closest && e.target.closest('[data-link]')) { ui.menu = false; setTimeout(chromeUi, 0); return; }
    if (e.target.closest && e.target.closest('#fab')) { if (!st.signedIn) { ui.win = true; } else ui.menu = !ui.menu; chromeUi(); return; }
  });
  // Clicks on our controls must not reach the page under them (links, lightboxes)
  ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'touchend', 'contextmenu'].forEach((t) => host.addEventListener(t, (e) => e.stopPropagation()));
  marksEl.addEventListener('pointerover', (e) => { const m = e.target.closest && e.target.closest('.mark'); if (m && m._img) { target = m._img; schedule(); } });
  document.addEventListener('pointermove', (e) => {
    if (!active()) { if (target) { target = null; schedule(); } return; }
    lastX = e.clientX; lastY = e.clientY;
    // Sites such as Pinterest redraw a photo when the pointer moves onto our button, so look the photo up again every time
    const img = imageAt(lastX, lastY);
    if (!img && ours(e) && target && target.isConnected) return;   // over our own button or mark: keep the photo
    if (img !== target) { target = img; schedule(); }
  }, { capture: true, passive: true });
  // Only when the pointer leaves the page itself; a capture listener for pointerleave would also fire when it moves from the photo onto our button
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget && !ours(e)) { target = null; lastX = lastY = -1; schedule(); } }, true);
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.code === 'KeyL' && !e.ctrlKey && !e.metaKey && active() && target) { e.preventDefault(); e.stopPropagation(); save(target); }
    else if (e.key === 'Escape' && (ui.menu || ui.settings)) { ui.menu = false; if (ui.settings) leave(() => { ui.settings = false; }); else chromeUi(); }
  }, true);
  document.addEventListener('click', (e) => { if (ui.menu && !ours(e)) { ui.menu = false; chromeUi(); } }, true);
  addEventListener('scroll', schedule, { capture: true, passive: true });
  addEventListener('resize', schedule, { passive: true });
  let scanTimer = 0;
  new MutationObserver(() => { clearTimeout(scanTimer); scanTimer = setTimeout(rescan, 250); }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset'] });

  // Tell the toolbar icon which colour scheme the browser uses
  try { const mq = matchMedia('(prefers-color-scheme: dark)'); const tell = () => { try { chrome.runtime.sendMessage({ scheme: mq.matches ? 'dark' : 'light' }, () => void chrome.runtime.lastError); } catch (e) {} }; if (window.top === window && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) { tell(); mq.addEventListener('change', tell); } } catch (e) {}

  // ---------- start ----------
  const apply = (v) => { st = Object.assign({}, DEFAULTS, v || {}); if (!st.saved) st.saved = {}; if (!st.on || !st.signedIn) { target = null; ui.menu = false; ui.settings = false; } rescan(); chromeUi(); };
  if (store) {
    store.get('lua', (r) => apply(r && r.lua));
    chrome.storage.onChanged.addListener((ch, area) => { if (area === 'local' && ch.lua) apply(ch.lua.newValue); });
  } else apply(null);
})();
