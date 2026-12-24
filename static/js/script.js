// Helper alert
function showAlert(msg) {
  alert(msg);
}

document.addEventListener('DOMContentLoaded', () => {
  // Live button alert
  const liveBtn = document.getElementById('watchLiveNowBtn');
  if (liveBtn) {
    liveBtn.addEventListener('click', () => {
      showAlert('🌐 LIVE STREAM: Join the worship now! Tune in via our YouTube channel.');
    });
  }

  // Modal logic
  const socialModal = document.getElementById('socialModal');
  const prayerModal = document.getElementById('prayerModal');
  const closeBtns = document.querySelectorAll('.close-modal');

  function openModal(modal) {
    if (modal) modal.style.display = 'flex';
  }
  function closeModal(modal) {
    if (modal) modal.style.display = 'none';
  }

  const joinCard = document.getElementById('joinCard');
  const liveCard = document.getElementById('liveCard');
  const prayerCard = document.getElementById('prayerCard');

  if (joinCard) joinCard.addEventListener('click', () => openModal(socialModal));
  if (liveCard) liveCard.addEventListener('click', () => window.open('https://www.youtube.com/@henryonyirioha_ppn', '_blank'));
  if (prayerCard) prayerCard.addEventListener('click', () => openModal(prayerModal));

  closeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      closeModal(socialModal);
      closeModal(prayerModal);
    });
  });
  window.addEventListener('click', (e) => {
    if (e.target === socialModal) closeModal(socialModal);
    if (e.target === prayerModal) closeModal(prayerModal);
  });

  // Hero slideshow (6 seconds)
  let slideIndex = 0;
  const slides = document.querySelectorAll('.slide');
  if (slides.length > 0) {
    function showSlides() {
      slides.forEach(slide => slide.classList.remove('active'));
      slideIndex++;
      if (slideIndex > slides.length) slideIndex = 1;
      if (slides[slideIndex - 1]) slides[slideIndex - 1].classList.add('active');
      setTimeout(showSlides, 6000);
    }
    showSlides();
  }

  // Gallery slideshow (6 seconds)
  let galleryIndex = 0;
  const gallerySlides = document.querySelectorAll('.gallery-slide');
  function showGallerySlides() {
    if (!gallerySlides.length) return;
    gallerySlides.forEach(slide => slide.classList.remove('active'));
    galleryIndex++;
    if (galleryIndex > gallerySlides.length) galleryIndex = 1;
    if (gallerySlides[galleryIndex - 1]) gallerySlides[galleryIndex - 1].classList.add('active');
    setTimeout(showGallerySlides, 6000);
  }
  if (gallerySlides.length > 0) showGallerySlides();

  // Mobile menu toggle
  const toggleBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => navLinks.classList.toggle('show'));
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('show'));
    });
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (targetId === "#" || targetId === "") return;
      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        e.preventDefault();
        targetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ========== TESTIMONY IMAGE CAROUSEL ==========
  const track = document.getElementById('testiCarouselTrack');
  const prevBtn = document.getElementById('testiPrevBtn');
  const nextBtn = document.getElementById('testiNextBtn');
  const dotsContainer = document.getElementById('testiDots');

  if (track && prevBtn && nextBtn && dotsContainer) {
    const images = Array.from(track.children);
    const imageCount = images.length;
    let currentIndex = 0;

    // Create dots
    images.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.classList.add('dot');
      if (idx === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goToImage(idx));
      dotsContainer.appendChild(dot);
    });
    const dots = document.querySelectorAll('.dot');

    function updateCarousel() {
      const width = images[0].getBoundingClientRect().width;
      track.style.transform = `translateX(-${currentIndex * width}px)`;
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });
    }

    function goToImage(index) {
      if (index < 0) index = 0;
      if (index >= imageCount) index = imageCount - 1;
      currentIndex = index;
      updateCarousel();
    }

    prevBtn.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + imageCount) % imageCount;
      updateCarousel();
    });
    nextBtn.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % imageCount;
      updateCarousel();
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    track.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    });
    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      if (touchEndX < touchStartX - 50) {
        currentIndex = (currentIndex + 1) % imageCount;
        updateCarousel();
      } else if (touchEndX > touchStartX + 50) {
        currentIndex = (currentIndex - 1 + imageCount) % imageCount;
        updateCarousel();
      }
    });

    window.addEventListener('resize', updateCarousel);
    updateCarousel();
  }
});

// 40 Days of Divine Mercy countdown (Jan 5 – Feb 13, 2027 · 40 Days · 10 PM UK Time / GMT)
const EVENT_START_MS = Date.UTC(2027, 0, 5, 22, 0, 0);    // Jan 5, 2027 22:00 UK (GMT/UTC)
const EVENT_END_MS = Date.UTC(2027, 1, 14, 0, 0, 0);      // End of Feb 13, 2027 UK (23:59:59 GMT)
const EVENT_START_DAY_UTC = Date.UTC(2027, 0, 5);         // Calendar day 1 anchor (Jan 5)
const EVENT_TOTAL_DAYS = 40;

function formatCountdownDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `${days}d ${hours}h ${mins}m ${secs}s`;
}

function getEventCountdownState(nowMs) {
  if (nowMs < EVENT_START_MS) {
    return {
      phase: 'upcoming',
      timerText: formatCountdownDuration(EVENT_START_MS - nowMs),
      metaText: 'Jan 5 – Feb 13, 2027 · 40 Days (Starts 10 PM UK)',
      done: false,
    };
  }
  if (nowMs < EVENT_END_MS) {
    const nowDate = new Date(nowMs);
    const todayUtc = Date.UTC(nowDate.getUTCFullYear(), nowDate.getUTCMonth(), nowDate.getUTCDate());
    const dayNumber = Math.min(
      EVENT_TOTAL_DAYS,
      Math.max(1, Math.floor((todayUtc - EVENT_START_DAY_UTC) / 86400000) + 1)
    );
    return {
      phase: 'ongoing',
      timerText: formatCountdownDuration(EVENT_END_MS - nowMs),
      metaText: `🔥 ONGOING · Day ${dayNumber} of ${EVENT_TOTAL_DAYS} (Jan 5 – Feb 13)`,
      done: false,
    };
  }
  return {
    phase: 'concluded',
    timerText: '🙏 EVENT CONCLUDED 🙏',
    metaText: '40 Days of Divine Mercy · Jan 5 – Feb 13, 2027',
    done: true,
  };
}

let manchesterCountdownTimer = null;

function startManchesterCountdown() {
  const countdownEl = document.getElementById('manchesterCountdown');
  if (!countdownEl) return;

  if (manchesterCountdownTimer) {
    clearInterval(manchesterCountdownTimer);
    manchesterCountdownTimer = null;
  }

  function renderCountdown() {
    const state = getEventCountdownState(Date.now());
    countdownEl.innerHTML =
      `<span class="countdown-timer">${state.timerText}</span>` +
      `<span class="countdown-meta">${state.metaText}</span>`;
    return state.done;
  }

  if (!renderCountdown()) {
    manchesterCountdownTimer = setInterval(() => {
      if (renderCountdown() && manchesterCountdownTimer) {
        clearInterval(manchesterCountdownTimer);
        manchesterCountdownTimer = null;
      }
    }, 1000);
  }
}
startManchesterCountdown();

document.querySelectorAll('.glass-card-light').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const rotateX = ((y / rect.height) - 0.5) * -10;
    const rotateY = ((x / rect.width) - 0.5) * 10;

    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0)';
  });
});