# Lua Apparel: Chrome extension prototype

Two versions, switched with "Version" in the bar at the bottom (the address's states are kept):

- **Minimal · Nov 26** (`/`, `index.html`): no side panel. A small window 344 px wide, 8 px from the top and right of the page (Figma, section "7. Chrome extension · Simple", component "Extension: Window"). Hover a photo for "Add to Lua" in its centre over a scrim; a click or Alt + L selects it (small Lua mark in the corner, hover shows "Remove" with an X). The window shows the count with "Add N images" and "Unselect all"; "Find all outfits on this page" (Alt + A) selects every photo loaded so far. The Toast sits under the window, as wide as it. Settings and Sign out are in the ··· menu. No dark mode. Shortcuts are set in IBM Plex Mono.
- **Side panel · Nov 25** (`/side-panel.html`): the first version, described below.

A clickable prototype of the Lua Chrome extension: a sample profile page on the left and the extension's side panel on the right.
Source of truth: Figma, section "7. Chrome extension" (screens 7.0 to 7.8) in the Lua Apparel file.

Static site, no build step. Each version is one HTML file.

## What the prototype does

- The left side is a sample profile page (a fictional person, generated images) with 24 photos to scroll.
- The right side is the extension as a Chrome side panel.
- Hover a photo: it darkens and shows "Add to Lua". A click, or Alt + L while pointing at it, puts the photo on a ticked list in the panel; a second click takes it off.
- "Find outfits on this page" lists every photo from the top of the page down to the bottom edge of the window (what has loaded so far).
- "Add N images" shows the photos loading in the panel (Figma 7.5), then marks them on the page with the small Lua mark in the corner and shows a Toast.
- A photo on the list carries the same mark. Hovering the photo turns the mark into an X; clicking it removes the photo from the list, or from Lua if it was already added (Figma 7.11).
- The grid has 2 px gaps and only its four outer corners are rounded.
- Motion uses the Serenity motion tokens (feedback 100 ms, enter 150 and 250 ms, exit 200 ms, stagger 50 ms): hover and press feedback, the button popping in on a photo, list items entering one after another, the Toast and the panel sliding, and none of it under reduced motion.

States that are hard to reach by clicking open through the address:

- The prototype starts signed out (Figma 7.7 Sign in); `?signedin` skips it
- `?fail` makes the first Add fail (Figma 7.7)
- `?empty` makes the search find nothing (Figma 7.8)

With the panel closed, a 24 px Lua mark in the top right corner opens it again (Figma 7.10).

## Dark mode and the bar at the bottom

- The extension has a Dark version (Figma "7.N.a Extension dark"); only the panel changes, the page being browsed stays as it is.
- The bar at the bottom is a prototype tool, not part of the extension: Light / Dark, and the states that are hard to reach by clicking (Sign in, Add fails, No outfits). `?theme=dark` opens the dark panel directly.
- The "more" button beside the heading opens a menu with the account (avatar), Settings and Sign out (Figma 7.12).
- Settings (Figma 7.13) replaces the panel content: Button on photos (switch, hides the hover button; Alt + L still works), Shortcut, Theme (Auto, Light, Dark; the same state as the bar) and an outlined button that opens the Lua Apparel settings in a new tab.
- As in Chrome, the page's top right corner is rounded next to the open panel and the panel's colour shows behind it; there is no line between the page and the panel.
- Icons in the panel menu and settings (more, settings, sign-out, arrow-left, external-link) are the Serenity 2 stroke icons, exported from the library (24 px grid, 1.5 stroke, drawn at 16). The menu has a Serenity Separator after the account row: 1 px Stroke/Default with 4 px above and below.
- Minimal version, Nov 26: the window's description text is 16/24 (Body/Large); the ready view has one two-line description. Every view has a close button at the top right (More sits to its left); it turns the extension off, leaving a 24 px Lua button in the corner that turns it back on (Figma 7.14).
- Minimal version: every icon is a Serenity 2 stroke icon exported from the library (more, close, arrow-left, settings, sign-out, external-link, check-circle, alert-circle, info). The window, the menu and the turn-on button share the Serenity popover surface: edge #E4E3E2 (Stroke/Subtle over the white inner stroke on Lua / Surface/Page) and Elevation/Overlay.
- Both versions start with the extension closed: only the small Lua button shows; click it to open, then sign in. The bar's version switch reads V1 (side panel, Nov 25) and V2 (minimal, Nov 26).
- V3 (`/v3.html`, Nov 28, 2026; Figma section "7. Chrome extension · V3"): no window. Hover a photo and click Add to Lua, or point at it and press Alt+L: the photo shows a scrim with a loader, then a Lua mark, and a toast says Saved to Lua with Undo. Signed out, the first save shows a toast with Sign in and then saves the photo. The bar shows Signed out, Save fails and Turned off (the toolbar icon's on/off).
- V3 update, Nov 28: starts signed out with the V2 sign-in window (logo, Continue with Google, close). After a save the photo itself says Added to Lua for a moment; there is no toast for a success, only for a failed save. Hovering a saved photo shows Added to Lua and when it was added, in Caption/Small, instead of a button. Undo is gone with the toast.
- V3: while signed out nothing shows on the photos (no hover action, no shortcut). The hover action appears once the extension is running and the person has signed in. Turning the extension on while signed out shows the sign-in window again.
- V3: the saved mark sits top left on the photo; hovering it turns it into X with the label Remove from Lua, and a click removes the photo from Lua. A toast confirms sign-in. A floating More button (three dots, top right) opens the V2 menu: account, Settings, Sign out; Settings opens the V2 settings window.
- V3 motion: the hover button pops in and lightens on hover; the loader fades in; the check draws itself after a save; the mark pops in, and on hover the Lua mark and X cross-fade while the label slides in; the More button, menu, window and toast enter with the Serenity enter patterns. X is drawn as thick as the line of the Lua mark (1 px at 12 px). Reduced motion turns all of it off.
- V3 sign-in: Continue with Google shows a loader on the button, then Signed in with a check on the button, and the window leaves by itself; no toast for a success. A failed sign-in shows a toast under the window with Try again (bar: Sign-in fails).

## The real extension (`extension/`)

Manifest V3, for Chrome and Brave. It follows V3 of the prototype (Figma "7. Chrome extension · V3").

- Install: open `chrome://extensions` (Brave: `brave://extensions`), turn on Developer mode, Load unpacked, choose the `extension` folder. Reload the tabs that were already open.
- It runs on every http and https page. All of its UI lives in one shadow root, so the page's styles and its own never mix.
- Photos are any `<img>` at least 140 px on each side under the pointer. A save is keyed by the image address without its query string.
- Demo build, Nov 28, 2026: saves are kept in this browser only (`chrome.storage.local`, key `lua`). Set `ENDPOINT` at the top of `content.js` to POST each save as JSON. Sign-in is simulated and the account shown is the fictional one from the mock-ups.
- The toolbar icon turns the extension on and off for every tab (badge "off").
- Fonts: Inter Regular and Medium 4.1 and IBM Plex Mono Regular (for the shortcut key) are bundled (`extension/fonts`, both under the SIL Open Font License).
