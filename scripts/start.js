// Learn page: clicking a subject card plays the press effect, then a circle
// in the destination page's own background color expands from that spot to
// cover the screen before navigating. This makes the transition blend
// straight into the next page instead of flashing a different color.
(function () {
  // Each subject's destination page and the background-color its <body>
  // uses. Update the bg value here whenever a subject page's actual
  // background changes, or the transition color will no longer match it.
  const pages = {
    physics:     { href: 'subjects/physics.html',     bg: '#121a2c' },
    biology:     { href: 'subjects/biology.html',     bg: '#121a2c' },
    chemistry:   { href: 'subjects/chemistry.html',   bg: '#121a2c' },
    astronomy:   { href: 'subjects/astronomy.html',   bg: '#121a2c' },
    mathematics: { href: 'subjects/mathematics.html', bg: '#121a2c' },
    earth:       { href: 'subjects/earth.html',       bg: '#121a2c' },
    technology:  { href: 'subjects/technology.html',  bg: '#121a2c' }
  };

  // Used if a card's subject isn't found in the map above.
  const FALLBACK_BG = '#0b0f19';

  // How long to wait after a click before starting the expand animation.
  // This gives the CSS :active press-down effect (0.1s) time to actually
  // be seen before the overlay covers the screen.
  const PRESS_DELAY = 130;

  const options = document.querySelectorAll('.Subjects .option');
  const transition = document.getElementById('page-transition');
  const subjectKeys = Object.keys(pages);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Expands the transition overlay from the clicked card's position, then
  // navigates to `destination` once the circle finishes covering the screen.
  function go(link, destination, bg) {
    if (reduceMotion || !transition) {
      window.location.href = destination;
      return;
    }

    // Circle should originate from the center of the card that was clicked.
    const rect = link.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    transition.style.setProperty('--origin-x', originX + 'px');
    transition.style.setProperty('--origin-y', originY + 'px');
    transition.style.setProperty('--transition-bg', bg || FALLBACK_BG);

    // Reset the overlay in case a previous transition left it expanded,
    // then force a reflow so the browser registers the reset before we
    // re-add the class below — otherwise it won't animate the second time.
    transition.classList.remove('expand');
    void transition.offsetWidth;

    requestAnimationFrame(() => {
      transition.classList.add('expand');
    });

    // Navigate once the expand transition finishes. Guarded so it can only
    // fire once, since both the event and the fallback timer call it.
    let navigated = false;
    const finish = () => {
      if (navigated) return;
      navigated = true;
      window.location.href = destination;
    };

    transition.addEventListener('transitionend', function handler(e) {
      if (e.propertyName !== 'clip-path') return;
      transition.removeEventListener('transitionend', handler);
      finish();
    });

    // Fallback in case transitionend never fires (e.g. the tab loses focus
    // mid-animation), so navigation can't get stuck.
    setTimeout(finish, 900);
  }

  options.forEach(option => {
    option.addEventListener('click', function (e) {
      e.preventDefault();

      // "Surprise Me" has no fixed subject, so pick one at random.
      const key = this.id === 'surprise-link'
        ? subjectKeys[Math.floor(Math.random() * subjectKeys.length)]
        : this.dataset.subject;

      const target = pages[key];
      const destination = target ? target.href : this.getAttribute('href');
      const bg = target ? target.bg : FALLBACK_BG;

      setTimeout(() => go(this, destination, bg), PRESS_DELAY);
    });
  });
})();
