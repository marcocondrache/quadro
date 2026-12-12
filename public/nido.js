// The panel_custom entry. Its URL never changes, so browsers and Cloudflare
// may cache it for hours: it only loads boot.js under a fresh URL, and boot.js
// points at the content-hashed chunks of the current release.
await import(new URL(`./boot.js?t=${Date.now()}`, import.meta.url).href);
