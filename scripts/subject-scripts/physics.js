// ─── Entropy card: glass breaks on exit, not on click ───
// The cracked-glass image stays hidden for the entire visit. Only when the
// person leaves this page do we flag it broken in localStorage — so the
// *next* time they open it, the glass is already shattered from the first
// frame (see the inline <head> script in physics.html), with no reveal
// animation on either visit.
(function () {
  const STORAGE_KEY = 'rabbitHole:entropyGlassBroken';

  // Already broken from a previous visit — html.entropy-broken has already
  // rendered it that way before paint. Nothing left to do this visit.
  if (localStorage.getItem(STORAGE_KEY) === '1') return;

  // pagehide covers navigating away, closing the tab, and back/forward —
  // more reliable than beforeunload, including on mobile.
  window.addEventListener('pagehide', function () {
    localStorage.setItem(STORAGE_KEY, '1');
  });
})();
