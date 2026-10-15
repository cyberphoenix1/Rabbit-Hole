const panel = document.getElementById('reveal-panel');
const wrongContent = document.getElementById('reveal-option1');
const rightContent = document.getElementById('reveal-option2');
const curiosityBox = document.querySelector('.curiosity-box');
const backBtn = document.getElementById('reveal-back');
let pendingReveal = null;

document.querySelectorAll('.option-check').forEach(option => {
    option.addEventListener('change', function () {
        const optionBox = this.closest('.option').querySelector('.option-box');
        const boxRect = optionBox.getBoundingClientRect();
        const containerRect = curiosityBox.getBoundingClientRect();

        // Compute the click origin relative to the curiosity-box
        const originX = Math.round(boxRect.left - containerRect.left + boxRect.width / 2);
        const originY = Math.round(boxRect.top - containerRect.top + boxRect.height / 2);

        panel.style.setProperty('--origin-x', originX + 'px');
        panel.style.setProperty('--origin-y', originY + 'px');

        // Reset any prior content
        wrongContent.classList.remove('active');
        rightContent.classList.remove('active');
        wrongContent.style.display = 'none';
        rightContent.style.display = 'none';
        if (pendingReveal) clearTimeout(pendingReveal);

        // Mount the panel (collapsed), then expand on next two frames
        panel.classList.remove('expanded');
        panel.style.display = 'flex';

        requestAnimationFrame(() => requestAnimationFrame(() => {
            panel.classList.add('expanded');
        }));

        // After the circle finishes expanding, fade in the right content
        const target = this.id === 'opt-stop' ? wrongContent : rightContent;
        pendingReveal = setTimeout(() => {
            target.style.display = 'block';
            requestAnimationFrame(() => requestAnimationFrame(() => {
                target.classList.add('active');
            }));
        }, 700);
    });
});

backBtn.addEventListener('click', () => {
    if (pendingReveal) clearTimeout(pendingReveal);

    // Fade content out instantly, collapse the circle
    wrongContent.classList.remove('active');
    rightContent.classList.remove('active');
    panel.classList.remove('expanded');

    // Uncheck radios
    document.querySelectorAll('.option-check').forEach(o => o.checked = false);

    // Hide the panel after the clip-path transition ends
    panel.addEventListener('transitionend', function handler(e) {
        if (e.propertyName !== 'clip-path') return;
        panel.style.display = 'none';
        wrongContent.style.display = 'none';
        rightContent.style.display = 'none';
        panel.removeEventListener('transitionend', handler);
    });
});

// ─── Innovation Slider & YouTube API Overhaul ───
(function () {
  const viewport = document.getElementById('innovation-viewport');
  const track    = document.getElementById('innovation-track');
  const prevBtn  = document.getElementById('slide-prev');
  const nextBtn  = document.getElementById('slide-next');
  const fadeOverlay = document.querySelector('.slider-fade');
 
  if (!viewport || !track || !prevBtn || !nextBtn) return;
 
  // 💡 PLACEHOLDER FOR YOUR YOUTUBE DATA API V3 KEY:
  const YOUTUBE_API_KEY = 'YOUR_API_KEY';

  const GAP = 32; // Syncs with 2rem space assignments
  const cards = Array.from(track.querySelectorAll('.video-card'));
  const total = cards.length;
  let currentIndex = 0;
 
  // Dynamic visible card counter based on viewport window size
  function getVisibleCount() {
    return window.innerWidth <= 768 ? 1.75 : 3.25;
  }

  // Dynamic max index boundary based on visibility count
  function getMaxIndex() {
    return total - Math.floor(getVisibleCount());
  }

  // Custom parsing formatting helper (e.g., 8430000 views -> 8.4M views)
  function formatViews(num) {
    if (!num) return '';
    if (num >= 1e6) return (num / 1e6).toFixed(1).replace('.0', '') + 'M views';
    if (num >= 1e3) return (num / 1e3).toFixed(1).replace('.0', '') + 'K views';
    return num + ' views';
  }

  // Active YouTube Data Client Link
  async function syncLiveYouTubeData() {
    if (!YOUTUBE_API_KEY || YOUTUBE_API_KEY === 'YOUR_API_KEY') return;

    const videoIds = cards.map(card => card.getAttribute('data-video-id')).filter(Boolean);
    if (videoIds.length === 0) return;

    try {
      const response = await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoIds.join(',')}&key=${YOUTUBE_API_KEY}`);
      if (!response.ok) throw new Error('Network response connection was not functional');
      
      const data = await response.json();
      
      data.items.forEach(item => {
        const card = track.querySelector(`[data-video-id="${item.id}"]`);
        if (!card) return;

        // Sync fresh title string dynamically
        const titleEl = card.querySelector('.card-title');
        if (titleEl && item.snippet.title) {
          titleEl.textContent = item.snippet.title;
        }

        // Parse and render real-time view counts + channel names
        const sourceEl = card.querySelector('.card-source');
        if (sourceEl && item.statistics.viewCount) {
          const channelTitle = item.snippet.channelTitle || 'Science Engine';
          const totalViews = formatViews(parseInt(item.statistics.viewCount, 10));
          sourceEl.textContent = `${channelTitle} · ${totalViews}`;
        }

        // Process ISO 8601 string parsing format down to clock intervals (e.g. PT11M26S -> 11:26)
        const durationEl = card.querySelector('.card-duration');
        if (durationEl && item.contentDetails.duration) {
          const timestampMatch = item.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
          if (timestampMatch) {
            let hours = timestampMatch[1] ? timestampMatch[1] + ':' : '';
            let minutes = timestampMatch[2] ? timestampMatch[2].padStart(2, '0') : '00';
            let seconds = timestampMatch[3] ? timestampMatch[3].padStart(2, '0') : '00';
            if (hours) minutes = minutes.padStart(2, '0');
            durationEl.textContent = `${hours}${minutes}:${seconds}`;
          }
        }
      });
    } catch (err) {
      console.warn('YouTube API connection dropped. Reverting safely to robust theme defaults.', err);
    }
  }
 
  function getCardWidth() {
    const visible = getVisibleCount();
    const minWidth = window.innerWidth <= 768 ? 140 : 260;
    return Math.max(minWidth, (viewport.clientWidth - Math.floor(visible) * GAP) / visible);
  }
 
  function getSlideAmount() {
    return getCardWidth() + GAP;
  }
 
  function setCardWidths() {
    const w = getCardWidth();
    cards.forEach(c => { c.style.width = w + 'px'; });
  }
 
  function updateButtons() {
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= getMaxIndex();
  }
 
  function slideTo(i) {
    currentIndex = Math.max(0, Math.min(getMaxIndex(), i));
    viewport.scrollTo({ left: currentIndex * getSlideAmount(), behavior: 'smooth' });
    updateButtons();
  }
 
  prevBtn.addEventListener('click', () => slideTo(currentIndex - 1));
  nextBtn.addEventListener('click', () => slideTo(currentIndex + 1));
 
  let snapTimer;
  viewport.addEventListener('scroll', () => {
    if (fadeOverlay) {
      const distanceToRightEdge = viewport.scrollWidth - (viewport.scrollLeft + viewport.clientWidth);
      
      if (distanceToRightEdge <= 15) {
        fadeOverlay.style.opacity = '0';  // Hide the blur smoothly
      } else {
        fadeOverlay.style.opacity = '1';  // Bring it back if they scroll left
      }
    }

    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      const idx = Math.round(viewport.scrollLeft / getSlideAmount());
      currentIndex = Math.max(0, Math.min(getMaxIndex(), idx));
      updateButtons();
    }, 120);
  });
 
  // Mouse Drag Smooth Handling
  let dragging = false, dragStartX = 0, dragStartScroll = 0;
 
  viewport.addEventListener('mousedown', e => {
    dragging = true;
    dragStartX = e.clientX;
    dragStartScroll = viewport.scrollLeft;
    viewport.classList.add('is-grabbing');
    e.preventDefault();
  });
 
  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    viewport.scrollLeft = dragStartScroll - (e.clientX - dragStartX);
  });
 
  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove('is-grabbing');
    const idx = Math.round(viewport.scrollLeft / getSlideAmount());
    slideTo(idx);
  });
 
  cards.forEach(card => {
    card.addEventListener('click', e => {
      if (Math.abs(viewport.scrollLeft - dragStartScroll) > 8) e.preventDefault();
    });
  });
 
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      setCardWidths();
      viewport.scrollLeft = currentIndex * getSlideAmount();
      updateButtons();
    }, 150);
  });
 
  // Runtime Initialization Engine
  setCardWidths();
  updateButtons();
  syncLiveYouTubeData();
})();
