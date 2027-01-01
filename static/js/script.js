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

  // Mobile menu toggle & mobile dropdown accordion
  const toggleBtn = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });

    // Toggle dropdown submenus on mobile without closing the navbar
    navLinks.querySelectorAll('.dropdown > .dropbtn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        if (window.innerWidth <= 920) {
          e.preventDefault();
          const parent = btn.closest('.dropdown');
          if (!parent) return;
          const wasOpen = parent.classList.contains('open');
          navLinks.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
          if (!wasOpen) parent.classList.add('open');
        }
      });
    });

    // Close mobile menu only when an actual navigation link (not a dropdown toggle) is tapped
    navLinks.querySelectorAll('a:not(.dropbtn)').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('show');
        navLinks.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
      });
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

// 40 Days Prayer & Fasting programme counter (Jan 5 – Feb 13, 2027 · DAY 1 to DAY 40 Grand Finale · UK Time / GMT)
const DAY_MS = 86400000;
const EVENT_TOTAL_DAYS = 40;
const EVENT_START_MS = Date.UTC(2027, 0, 5, 0, 0, 0);                  // Jan 5, 2027 00:00 UK (Day 1 starts)
const EVENT_END_MS = EVENT_START_MS + EVENT_TOTAL_DAYS * DAY_MS;       // Feb 14, 2027 00:00 UK (after Day 40 / Feb 13 ends)
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function getOrdinalDay(dayOfMonth) {
  const mod100 = dayOfMonth % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${dayOfMonth}th`;
  switch (dayOfMonth % 10) {
    case 1: return `${dayOfMonth}st`;
    case 2: return `${dayOfMonth}nd`;
    case 3: return `${dayOfMonth}rd`;
    default: return `${dayOfMonth}th`;
  }
}

function formatProgrammeDayDate(dayNumber) {
  const dateObj = new Date(EVENT_START_MS + (dayNumber - 1) * DAY_MS);
  const day = getOrdinalDay(dateObj.getUTCDate());
  const month = MONTH_NAMES[dateObj.getUTCMonth()];
  const year = dateObj.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function formatProgrammeDayLabel(dayNumber) {
  return `DAY ${dayNumber}: ${formatProgrammeDayDate(dayNumber)}`;
}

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
      dayNumber: 0,
      isGrandFinale: false,
      timerText: formatCountdownDuration(EVENT_START_MS - nowMs),
      metaText: 'Countdown to DAY 1: 5th January 2027 · Ends DAY 40: 13th February 2027 (10 PM UK)',
      done: false,
    };
  }
  if (nowMs < EVENT_END_MS) {
    const dayNumber = Math.min(
      EVENT_TOTAL_DAYS,
      Math.max(1, Math.floor((nowMs - EVENT_START_MS) / DAY_MS) + 1)
    );
    const isGrandFinale = dayNumber === EVENT_TOTAL_DAYS;
    return {
      phase: 'ongoing',
      dayNumber,
      isGrandFinale,
      timerText: formatProgrammeDayLabel(dayNumber),
      metaText: isGrandFinale
        ? '🔥 GRAND FINALE · 40 Days Prayer & Fasting (10 PM UK)'
        : `Day ${dayNumber} of ${EVENT_TOTAL_DAYS} · 40 Days Prayer & Fasting (10 PM UK)`,
      done: false,
    };
  }
  return {
    phase: 'concluded',
    dayNumber: EVENT_TOTAL_DAYS,
    isGrandFinale: false,
    timerText: '🙏 EVENT CONCLUDED 🙏',
    metaText: '40 Days Prayer & Fasting · 5th January – 13th February 2027',
    done: true,
  };
}

let fortyDaysCountdownTimer = null;

function startFortyDaysCountdown() {
  const countdownEl =
    document.getElementById('fortyDaysCountdown') ||
    document.getElementById('manchesterCountdown');
  if (!countdownEl) return;

  if (fortyDaysCountdownTimer) {
    clearInterval(fortyDaysCountdownTimer);
    fortyDaysCountdownTimer = null;
  }

  let lastHtml = '';

  function renderCountdown() {
    const state = getEventCountdownState(Date.now());
    const nextHtml =
      `<span class="countdown-timer">${state.timerText}</span>` +
      `<span class="countdown-meta">${state.metaText}</span>`;
    if (nextHtml !== lastHtml) {
      countdownEl.innerHTML = nextHtml;
      lastHtml = nextHtml;
    }
    return state.done;
  }

  if (!renderCountdown()) {
    fortyDaysCountdownTimer = setInterval(() => {
      if (renderCountdown() && fortyDaysCountdownTimer) {
        clearInterval(fortyDaysCountdownTimer);
        fortyDaysCountdownTimer = null;
      }
    }, 1000);
  }
}
startFortyDaysCountdown();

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