/* ============================================================
   PRAYER POWER NETWORK – CHRISTMAS DAY INTERACTIVE THEME (UK TIME)
   Auto-active ONLY on December 25 (Europe/London) every year
   ============================================================ */

function isClientChristmasDayUK(nowMs = Date.now()) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    month: '2-digit',
    day: '2-digit',
  });
  let month = 0;
  let day = 0;
  for (const part of formatter.formatToParts(new Date(nowMs))) {
    if (part.type === 'month') month = Number(part.value);
    if (part.type === 'day') day = Number(part.value);
  }
  return month === 12 && day === 25;
}

(function () {
  'use strict';

  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const body = document.body;
  if (!body || !body.classList.contains('xmas-active')) return;

  // Client-side UK date safeguard in case of cached HTML outside December 25 (Europe/London)
  const isForced = body.dataset.festiveForce === 'true';

  if (!isForced && !isClientChristmasDayUK(Date.now())) {
    body.classList.remove('xmas-active');
    document.querySelectorAll('.xmas-element').forEach((el) => el.remove());
    return;
  }

  const STORAGE_PAUSED_KEY = 'ppn_xmas_effects_paused';
  const STORAGE_RIBBON_KEY = 'ppn_xmas_ribbon_dismissed';
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const phase = body.dataset.festivePhase || 'christmas';
  const celebrationYear = body.dataset.festiveYear || String(new Date().getFullYear());

  // ============================================================
  // 1. TOP RIBBON DISMISSAL
  // ============================================================
  const ribbon = document.getElementById('xmasRibbon');
  const ribbonClose = document.getElementById('xmasRibbonClose');
  if (ribbon) {
    try {
      if (sessionStorage.getItem(STORAGE_RIBBON_KEY) === '1') {
        ribbon.classList.add('is-dismissed');
      }
    } catch (_) {}

    if (ribbonClose) {
      ribbonClose.addEventListener('click', () => {
        ribbon.classList.add('is-dismissed');
        try {
          sessionStorage.setItem(STORAGE_RIBBON_KEY, '1');
        } catch (_) {}
      });
    }
  }

  // ============================================================
  // 2. NAVBAR FAIRY-LIGHT GARLAND & LOGO SANTA HAT
  // ============================================================
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    // Add fairy-light garland hanging under sticky navbar
    const lightsContainer = document.createElement('div');
    lightsContainer.className = 'xmas-lights xmas-element';
    lightsContainer.setAttribute('aria-hidden', 'true');

    const wire = document.createElement('div');
    wire.className = 'xmas-lights-wire';
    lightsContainer.appendChild(wire);

    const strand = document.createElement('div');
    strand.className = 'xmas-lights-strand';
    lightsContainer.appendChild(strand);

    const colors = ['gold', 'ruby', 'ice', 'emerald'];
    function buildBulbs() {
      const count = Math.max(10, Math.min(28, Math.floor(window.innerWidth / 58)));
      strand.innerHTML = '';
      for (let i = 0; i < count; i++) {
        const bulb = document.createElement('span');
        const color = colors[i % colors.length];
        bulb.className = `xmas-bulb xmas-bulb--${color}`;
        bulb.style.setProperty('--twinkle-dur', `${(2.2 + (i % 5) * 0.45).toFixed(2)}s`);
        bulb.style.setProperty('--twinkle-delay', `${((i * 0.37) % 2.5).toFixed(2)}s`);
        strand.appendChild(bulb);
      }
    }
    buildBulbs();

    let resizeLightsTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeLightsTimer);
      resizeLightsTimer = setTimeout(buildBulbs, 250);
    });

    navbar.appendChild(lightsContainer);

    // Add cute SVG Santa hat perched on the logo (Dec 1 – Dec 31)
    const logoLink = navbar.querySelector('.logo');
    if (logoLink && phase !== 'newyear') {
      const hat = document.createElement('span');
      hat.className = 'xmas-logo-hat xmas-element';
      hat.setAttribute('aria-hidden', 'true');
      hat.innerHTML = `
        <svg viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 38 C14 14, 34 6, 52 16 C44 19, 41 27, 42 36 Z" fill="#c81e3a"/>
          <path d="M12 36 C17 17, 34 10, 48 16 C37 16, 26 23, 22 36 Z" fill="#e11d48" opacity="0.55"/>
          <rect x="6" y="34" width="38" height="10" rx="5" fill="#fffaf0"/>
          <circle cx="53" cy="18" r="6" fill="#fffaf0"/>
        </svg>
      `;
      logoLink.appendChild(hat);
    }
  }

  // ============================================================
  // 3. MULTI-LAYERED CANVAS SNOWFALL + GOLDEN STARDUST
  // ============================================================
  const canvas = document.getElementById('xmasSnowCanvas');
  let effectsPaused = prefersReducedMotion;
  try {
    const saved = localStorage.getItem(STORAGE_PAUSED_KEY);
    if (saved === '1') effectsPaused = true;
    if (saved === '0') effectsPaused = false;
  } catch (_) {}

  let animationFrameId = null;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let windTarget = 0;
    let windCurrent = 0;

    function createFlake(randomY) {
      const depth = Math.random(); // 0 = far, 1 = near
      const isGoldSparkle = Math.random() < 0.14;
      const isCrystal = !isGoldSparkle && depth > 0.78 && Math.random() < 0.45;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -12 - Math.random() * 40,
        r: isCrystal ? 3.2 + Math.random() * 2.4 : 1.1 + depth * 2.8,
        speedY: 0.38 + depth * 1.15,
        swayAmp: 0.25 + depth * 0.75,
        swayFreq: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        opacity: isGoldSparkle ? 0.5 + Math.random() * 0.45 : 0.35 + depth * 0.55,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.02,
        isGoldSparkle,
        isCrystal,
      };
    }

    function resizeCanvas() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 640 ? 45 : width < 1024 ? 72 : 98;
      if (flakes.length === 0) {
        for (let i = 0; i < targetCount; i++) {
          flakes.push(createFlake(true));
        }
      } else if (flakes.length < targetCount) {
        while (flakes.length < targetCount) flakes.push(createFlake(true));
      } else if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    }

    function drawCrystal(x, y, r, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(240, 248, 255, ${alpha})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();
    }

    function drawStarMote(x, y, r, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(255, 217, 102, ${alpha})`;
      ctx.shadowColor = 'rgba(255, 205, 92, 0.85)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      const outer = r * 1.45;
      const inner = r * 0.45;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const angle = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
        else ctx.lineTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function tick() {
      if (effectsPaused || document.hidden) {
        animationFrameId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);
      windCurrent += (windTarget - windCurrent) * 0.03;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += f.swayFreq;
        f.y += f.speedY;
        f.x += Math.sin(f.phase) * f.swayAmp + windCurrent;
        f.rot += f.rotSpeed;

        if (f.y > height + 16) {
          flakes[i] = createFlake(false);
          continue;
        }
        if (f.x > width + 16) f.x = -12;
        if (f.x < -16) f.x = width + 12;

        if (f.isGoldSparkle) {
          const pulse = 0.65 + 0.35 * Math.sin(f.phase * 2.5);
          drawStarMote(f.x, f.y, f.r, f.opacity * pulse);
        } else if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.r, f.rot, f.opacity);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
          ctx.fill();
        }
      }

      animationFrameId = window.requestAnimationFrame(tick);
    }

    function startSnow() {
      if (!effectsPaused && !animationFrameId && !document.hidden) {
        animationFrameId = window.requestAnimationFrame(tick);
      }
    }

    function stopSnow() {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      }
    }

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener(
      'mousemove',
      (e) => {
        if (!width) return;
        windTarget = ((e.clientX / width) - 0.5) * 0.7;
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopSnow();
      else startSnow();
    });

    resizeCanvas();

    // Hook up snow toggle button
    const toggleBtn = document.getElementById('xmasToggleBtn');
    function applyEffectsState() {
      body.classList.toggle('xmas-effects-paused', effectsPaused);
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-pressed', effectsPaused ? 'true' : 'false');
        const label = toggleBtn.querySelector('.xmas-toggle-label');
        if (label) label.textContent = effectsPaused ? 'Snow Off' : 'Snow On';
      }
      if (effectsPaused) {
        stopSnow();
        ctx.clearRect(0, 0, width, height);
      } else {
        startSnow();
      }
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        effectsPaused = !effectsPaused;
        try {
          localStorage.setItem(STORAGE_PAUSED_KEY, effectsPaused ? '1' : '0');
        } catch (_) {}
        applyEffectsState();
      });
    }

    applyEffectsState();
  }

  // ============================================================
  // 4. INTERACTIVE SEASONAL BLESSING CARD MODAL
  // ============================================================
  const BLESSINGS = [
    {
      verse:
        'For to us a child is born, to us a son is given, and the government will be on his shoulders. And he will be called Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace.',
      ref: 'Isaiah 9:6',
      prayer:
        'May the Prince of Peace guard your heart, fill your home with joy, and guide every step you take this season.',
    },
    {
      verse:
        'Glory to God in the highest heaven, and on earth peace to those on whom his favor rests.',
      ref: 'Luke 2:14',
      prayer:
        'We declare uncommon favor, divine peace, and joyful celebration over you and your loved ones.',
    },
    {
      verse:
        'The light shines in the darkness, and the darkness has not overcome it.',
      ref: 'John 1:5',
      prayer:
        'May the light of Christ illuminate every path ahead of you and turn every shadow into testimony.',
    },
    {
      verse:
        'The virgin will conceive and give birth to a son, and they will call him Immanuel — which means "God with us."',
      ref: 'Matthew 1:23',
      prayer:
        'Walk boldly into every day knowing that Immanuel — God Himself — is right beside you.',
    },
    {
      verse:
        'The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you.',
      ref: 'Numbers 6:24–25',
      prayer:
        'May the face of the Lord shine brightly upon your family, your work, and your ministry this season.',
    },
    {
      verse:
        'You crown the year with your bounty, and your carts overflow with abundance.',
      ref: 'Psalm 65:11',
      prayer:
        `May God crown this season and ${celebrationYear} with overflowing grace, open doors, and joyful testimonies.`,
    },
    {
      verse:
        'Every good and perfect gift is from above, coming down from the Father of the heavenly lights.',
      ref: 'James 1:17',
      prayer:
        'Receive fresh gifts of strength, wisdom, healing, and laughter from the Father of Lights today.',
    },
    {
      verse:
        'Thanks be to God for his indescribable gift!',
      ref: '2 Corinthians 9:15',
      prayer:
        'May gratitude overflow in your heart as you experience the richness of God’s unfailing love.',
    },
    {
      verse:
        'For I know the plans I have for you, declares the Lord, plans to prosper you and not to harm you, plans to give you hope and a future.',
      ref: 'Jeremiah 29:11',
      prayer:
        `Step forward with expectation: God is unfolding fresh hope and breakthrough for you in ${celebrationYear}.`,
    },
    {
      verse:
        'May the God of hope fill you with all joy and peace as you trust in him, so that you may overflow with hope by the power of the Holy Spirit.',
      ref: 'Romans 15:13',
      prayer:
        'Be refreshed by the Holy Spirit today — overflowing with unshakable joy, peace, and expectant faith.',
    },
  ];

  const giftBtn = document.getElementById('xmasGiftBtn');
  const modal = document.getElementById('xmasBlessingModal');
  const modalClose = document.getElementById('xmasModalClose');
  const verseBox = document.getElementById('xmasVerseBox');
  const verseTextEl = document.getElementById('xmasVerseText');
  const verseRefEl = document.getElementById('xmasVerseRef');
  const prayerEl = document.getElementById('xmasBlessingPrayer');
  const nextBtn = document.getElementById('xmasNextBlessingBtn');
  const copyBtn = document.getElementById('xmasCopyBlessingBtn');

  let currentIdx = -1;

  function burstSparkles(originX, originY) {
    if (prefersReducedMotion) return;
    const symbols = ['✦', '❄', '✧', '★'];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'xmas-sparkle';
      sp.textContent = symbols[i % symbols.length];
      sp.style.left = `${originX}px`;
      sp.style.top = `${originY}px`;
      document.body.appendChild(sp);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 48 + Math.random() * 75;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 18;

      if (sp.animate) {
        const anim = sp.animate(
          [
            { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1.15)`, opacity: 0 },
          ],
          { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' }
        );
        anim.onfinish = () => sp.remove();
      } else {
        setTimeout(() => sp.remove(), 600);
      }
    }
  }

  function showBlessing(animateSwap) {
    let nextIdx = Math.floor(Math.random() * BLESSINGS.length);
    if (nextIdx === currentIdx) nextIdx = (nextIdx + 1) % BLESSINGS.length;
    currentIdx = nextIdx;
    const item = BLESSINGS[currentIdx];

    const applyText = () => {
      if (verseTextEl) verseTextEl.textContent = `“${item.verse}”`;
      if (verseRefEl) verseRefEl.textContent = `— ${item.ref}`;
      if (prayerEl) prayerEl.textContent = item.prayer;
    };

    if (animateSwap && verseBox) {
      verseBox.classList.add('is-swapping');
      setTimeout(() => {
        applyText();
        verseBox.classList.remove('is-swapping');
      }, 190);
    } else {
      applyText();
    }
  }

  function openModal(e) {
    if (!modal) return;
    showBlessing(false);
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (e && typeof e.clientX === 'number') {
      burstSparkles(e.clientX, e.clientY);
    }
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
  }

  if (giftBtn) giftBtn.addEventListener('click', openModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      showBlessing(true);
      burstSparkles(e.clientX, e.clientY);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const item = BLESSINGS[currentIdx] || BLESSINGS[0];
      const text = `✨ Seasonal Blessing from Prayer Power Network ✨\n"${item.verse}" — ${item.ref}\n\n${item.prayer}`;
      const label = copyBtn.querySelector('span');
      const setCopied = () => {
        if (label) {
          const orig = label.textContent;
          label.textContent = 'Copied!';
          setTimeout(() => {
            label.textContent = orig;
          }, 1800);
        }
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(setCopied).catch(() => {});
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          setCopied();
        } catch (_) {}
        ta.remove();
      }
    });
  }
})();
