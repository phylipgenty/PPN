/* ============================================================
   PRAYER POWER NETWORK – NEW YEAR FIREWORKS EXPLOSION (UK TIME)
   Triggers on every page load during Jan 1 – Jan 15 (Europe/London),
   and auto-triggers at midnight UK if a visitor is on the site on Dec 31.
   ============================================================ */

const NY_UK_TIMEZONE = 'Europe/London';
const NY_ACTIVE_END_DAY = 15; // Jan 1 – Jan 15 inclusive (UK time)

function getUkDateParts(nowMs) {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: NY_UK_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const parts = {};
  for (const part of formatter.formatToParts(new Date(nowMs))) {
    if (part.type !== 'literal') {
      parts[part.type] = Number(part.value);
    }
  }
  return {
    year: parts.year,
    month: parts.month,
    day: parts.day,
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  };
}

function getNewYearFireworksState(nowMs, forced = false) {
  const uk = getUkDateParts(nowMs);
  const inWindow = uk.month === 1 && uk.day >= 1 && uk.day <= NY_ACTIVE_END_DAY;
  const isEve = uk.month === 12 && uk.day === 31;
  const year = uk.month === 12 ? uk.year + 1 : uk.year;

  if (forced) {
    return { active: true, armed: false, year, uk };
  }
  if (inWindow) {
    return { active: true, armed: false, year, uk };
  }
  if (isEve) {
    return { active: false, armed: true, year, uk };
  }
  return { active: false, armed: false, year, uk };
}

(function () {
  'use strict';

  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const canvas = document.getElementById('nyFireworksCanvas');
  if (!canvas || !canvas.getContext) return;

  const toastEl = document.getElementById('nyCelebrationToast');
  const toastYearEl = document.getElementById('nyToastYear');
  const isForced = canvas.dataset.fireworksForce === 'true';

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let hasLaunched = false;

  function showGreetingToast(year) {
    if (!toastEl) return;
    if (toastYearEl && year) toastYearEl.textContent = String(year);
    toastEl.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      toastEl.classList.add('is-visible');
    });
    setTimeout(() => {
      toastEl.classList.remove('is-visible');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 11600);
  }

  function launchFireworksShow(year) {
    if (hasLaunched) return;
    hasLaunched = true;

    showGreetingToast(year);

    if (prefersReducedMotion) {
      return;
    }

    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    canvas.classList.add('is-running');
    window.addEventListener('resize', resize);

    const PALETTES = [
      ['#ffd966', '#ffcd5c', '#fff7d6', '#ffb703'], // Royal Gold
      ['#ff4d6d', '#ff8fa3', '#ffd966', '#ffffff'], // Ruby & Gold
      ['#c084fc', '#e879f9', '#ffd966', '#ffffff'], // Amethyst & Gold
      ['#38bdf8', '#7dd3fc', '#fff7d6', '#ffd966'], // Sapphire & Champagne
      ['#34d399', '#6ee7b7', '#ffd966', '#ffffff'], // Emerald & Gold
    ];

    const isMobile = width < 640;
    const rockets = [];
    const particles = [];
    const flashes = [];

    function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function spawnRocket(targetXRatio, targetYRatio, style) {
      const startX = width * (0.2 + Math.random() * 0.6);
      const targetX = width * targetXRatio;
      const targetY = height * targetYRatio;
      const durationFrames = 26 + Math.floor(Math.random() * 14);
      const palette = pick(PALETTES);

      rockets.push({
        x: startX,
        y: height + 10,
        startX,
        startY: height + 10,
        targetX,
        targetY,
        frame: 0,
        duration: durationFrames,
        palette,
        style: style || pick(['chrysanthemum', 'willow', 'ring', 'crackle']),
        trail: [],
      });
    }

    function explode(x, y, palette, style, scale = 1) {
      flashes.push({
        x,
        y,
        radius: 10,
        maxRadius: (isMobile ? 75 : 115) * scale,
        alpha: 0.72,
        color: palette[0],
      });

      const baseCount = isMobile ? 54 : 88;
      const count = Math.round(baseCount * scale);

      if (style === 'ring') {
        const outerCount = Math.round(count * 0.65);
        const innerCount = Math.round(count * 0.35);
        const outerSpeed = (isMobile ? 4.4 : 6.1) * scale;
        const innerSpeed = (isMobile ? 2.4 : 3.3) * scale;

        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount;
          const speed = outerSpeed * (0.94 + Math.random() * 0.12);
          particles.push(createParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette[0], 0.96, 0.045, 2.5, 58, true));
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount;
          const speed = innerSpeed * (0.92 + Math.random() * 0.14);
          particles.push(createParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, palette[2] || '#ffffff', 0.96, 0.04, 2.1, 52, false));
        }
        return;
      }

      if (style === 'willow') {
        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (1.3 + Math.random() * (isMobile ? 4.2 : 5.8)) * scale;
          const color = i % 3 === 0 ? '#fff7d6' : '#ffd966';
          particles.push(createParticle(x, y, Math.cos(angle) * speed, Math.sin(angle) * speed, color, 0.945, 0.075, 2.2, 82 + Math.random() * 26, true));
        }
        return;
      }

      // Chrysanthemum or Crackle starburst
      const hasCrackle = style === 'crackle';
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (1.2 + Math.random() * (isMobile ? 5.2 : 7.0)) * scale;
        const color = pick(palette);
        particles.push(
          createParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed,
            color,
            0.955,
            0.055,
            1.7 + Math.random() * 1.5,
            52 + Math.random() * 28,
            hasCrackle
          )
        );
      }
    }

    function createParticle(x, y, vx, vy, color, drag, gravity, size, life, sparkle) {
      return {
        x,
        y,
        px: x,
        py: y,
        vx,
        vy,
        color,
        drag,
        gravity,
        size,
        life,
        maxLife: life,
        sparkle,
      };
    }

    // Multi-wave choreographed New Year fireworks salvo (~10.4s of launches, ~12.5s total with fade)
    const schedule = [
      // Instant opening impact burst + twin side rockets
      { delay: 40, immediate: true, x: 0.5, y: 0.24, style: 'chrysanthemum', scale: 1.15 },
      { delay: 160, x: 0.24, y: 0.28, style: 'ring' },
      { delay: 320, x: 0.76, y: 0.26, style: 'willow' },
      // Wave 2: vibrant sky celebration
      { delay: 850, x: 0.36, y: 0.2, style: 'crackle' },
      { delay: 1150, x: 0.65, y: 0.22, style: 'chrysanthemum' },
      { delay: 1600, x: 0.2, y: 0.32, style: 'willow' },
      { delay: 1950, x: 0.82, y: 0.3, style: 'ring' },
      // Wave 3: mid-show rhythm
      { delay: 2550, x: 0.5, y: 0.19, style: 'willow' },
      { delay: 2950, x: 0.3, y: 0.27, style: 'chrysanthemum' },
      { delay: 3350, x: 0.72, y: 0.25, style: 'crackle' },
      // Wave 4: extended golden & jewel bursts
      { delay: 4150, x: 0.22, y: 0.23, style: 'ring' },
      { delay: 4550, x: 0.78, y: 0.24, style: 'chrysanthemum' },
      { delay: 5050, x: 0.5, y: 0.2, style: 'willow' },
      { delay: 5600, x: 0.35, y: 0.29, style: 'crackle' },
      { delay: 6150, x: 0.67, y: 0.22, style: 'ring' },
      // Wave 5: crescendo build-up
      { delay: 6850, x: 0.25, y: 0.26, style: 'willow' },
      { delay: 7350, x: 0.75, y: 0.26, style: 'chrysanthemum' },
      { delay: 7950, x: 0.48, y: 0.19, style: 'crackle' },
      { delay: 8550, x: 0.32, y: 0.24, style: 'ring' },
      { delay: 9050, x: 0.68, y: 0.24, style: 'willow' },
      // Grand finale salvo (+6s extended, triple synchronized burst!)
      { delay: 9900, x: 0.24, y: 0.25, style: 'chrysanthemum' },
      { delay: 10050, x: 0.76, y: 0.25, style: 'chrysanthemum' },
      { delay: 10200, x: 0.38, y: 0.2, style: 'crackle' },
      { delay: 10400, x: 0.5, y: 0.18, style: 'willow' },
    ];

    let pendingLaunches = schedule.length;
    const timeouts = [];

    for (const item of schedule) {
      const tid = setTimeout(() => {
        pendingLaunches--;
        if (item.immediate) {
          explode(width * item.x, height * item.y, PALETTES[0], item.style, item.scale || 1);
        } else {
          spawnRocket(item.x, item.y, item.style);
        }
      }, item.delay);
      timeouts.push(tid);
    }

    let rafId = null;

    function tick() {
      // Fade previous frame cleanly to transparent (keeps page fully visible underneath!)
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Update & draw rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.frame++;
        const t = Math.min(1, r.frame / r.duration);
        const eased = 1 - Math.pow(1 - t, 2.2);
        const prevX = r.x;
        const prevY = r.y;
        r.x = r.startX + (r.targetX - r.startX) * eased;
        r.y = r.startY + (r.targetY - r.startY) * eased;

        ctx.beginPath();
        ctx.moveTo(prevX, prevY);
        ctx.lineTo(r.x, r.y);
        ctx.strokeStyle = '#ffd966';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fillStyle = '#fff7d6';
        ctx.fill();

        // Small trailing spark
        if (Math.random() < 0.55) {
          particles.push(
            createParticle(
              r.x,
              r.y,
              (Math.random() - 0.5) * 0.9,
              0.6 + Math.random() * 0.8,
              '#ffcd5c',
              0.92,
              0.04,
              1.3,
              14,
              false
            )
          );
        }

        if (t >= 1) {
          const scale = r.targetY < height * 0.21 ? 1.18 : 1.0;
          explode(r.x, r.y, r.palette, r.style, scale);
          rockets.splice(i, 1);
        }
      }

      // Update & draw burst flashes
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.radius += (f.maxRadius - f.radius) * 0.22;
        f.alpha *= 0.84;
        if (f.alpha < 0.02) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius);
        grad.addColorStop(0, `rgba(255, 247, 214, ${f.alpha})`);
        grad.addColorStop(0.45, `rgba(255, 205, 92, ${f.alpha * 0.45})`);
        grad.addColorStop(1, 'rgba(255, 205, 92, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw explosion particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.life--;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        const lifeRatio = p.life / p.maxLife;
        const twinkle = p.sparkle && Math.random() < 0.3 ? 0.35 : 1;
        const alpha = Math.min(1, lifeRatio * 1.25) * twinkle;

        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';

      if (pendingLaunches > 0 || rockets.length > 0 || particles.length > 0 || flashes.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        cleanup();
      }
    }

    function cleanup() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      timeouts.forEach(clearTimeout);
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, width, height);
      canvas.classList.remove('is-running');
    }

    rafId = requestAnimationFrame(tick);
  }

  // Evaluate current UK time immediately on every page load
  const initialState = getNewYearFireworksState(Date.now(), isForced);

  if (initialState.active) {
    launchFireworksShow(initialState.year);
  } else if (initialState.armed) {
    // Dec 31 UK: silently wait and fire the instant UK midnight (Jan 1 00:00 Europe/London) hits
    const midnightWatcher = setInterval(() => {
      const state = getNewYearFireworksState(Date.now(), false);
      if (state.active) {
        clearInterval(midnightWatcher);
        launchFireworksShow(state.year);
      } else if (!state.armed) {
        clearInterval(midnightWatcher);
      }
    }, 1000);
  }
})();
