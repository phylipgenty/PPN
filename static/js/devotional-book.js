/* ============================================================
   40 DAYS OF DIVINE MERCY — INTERACTIVE 3D FLIPBOOK ENGINE
   Powered by PDF.js with lazy LRU page rendering, 3D page-turn
   physics, pointer/touch drag flipping, zoom, TOC & fullscreen.
   ============================================================ */

(function () {
  'use strict';

  const PDFJS_WORKER_URL =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  // Exact PDF page numbers (printed page + 14) from "40 Days of Divine Mercy Devotional.pdf"
  const BOOK_TOC = [
    {
      group: 'Front Matter',
      items: [
        { label: 'Cover — 40 Days of Divine Mercy', page: 1 },
        { label: 'Title Page', page: 3 },
        { label: 'Dedication', page: 5 },
        { label: 'Table of Contents', page: 6 },
        { label: 'Foreword', page: 8 },
        { label: 'Preface', page: 10 },
        { label: 'How to Use This Book', page: 12 },
      ],
    },
    {
      group: 'Part One: Preparing for the Journey',
      items: [
        { label: 'Ch. 1: Understanding Divine Mercy', page: 17 },
        { label: 'Ch. 2: Why Forty Days?', page: 21 },
        { label: 'Ch. 3: Prayer and Fasting', page: 23 },
      ],
    },
    {
      group: 'Chapter Four: The Mercy of God (Days 1–10)',
      items: [
        { label: 'Day 1 (5 Jan) — O Lord, Let Your Mercy Speak for Me', page: 30, day: 1 },
        { label: 'Day 2 (6 Jan) — The Mystery of Divine Mercy', page: 33, day: 2 },
        { label: 'Day 3 (7 Jan) — Mercy That Speaks Better Things', page: 36, day: 3 },
        { label: 'Day 4 (8 Jan) — When Mercy Overrides Judgment', page: 38, day: 4 },
        { label: 'Day 5 (9 Jan) — The Throne of Grace and Mercy', page: 41, day: 5 },
        { label: 'Day 6 (10 Jan) — Mercy for the Guilty', page: 44, day: 6 },
        { label: 'Day 7 (11 Jan) — The Unfailing Mercies of God', page: 47, day: 7 },
        { label: 'Day 8 (12 Jan) — The Cry That Attracts Mercy', page: 50, day: 8 },
        { label: 'Day 9 (13 Jan) — Lord, Remember Me in Mercy', page: 53, day: 9 },
        { label: 'Day 10 (14 Jan) — The God Who Is Rich in Mercy', page: 56, day: 10 },
      ],
    },
    {
      group: 'Chapter Five: Mercy That Restores (Days 11–20)',
      items: [
        { label: 'Day 11 (15 Jan) — Mercy for Lost Years', page: 62, day: 11 },
        { label: 'Day 12 (16 Jan) — Mercy for Lost Glory', page: 65, day: 12 },
        { label: 'Day 13 (17 Jan) — Mercy for Delayed Destinies', page: 68, day: 13 },
        { label: 'Day 14 (18 Jan) — Mercy for Lost Opportunities', page: 71, day: 14 },
        { label: 'Day 15 (19 Jan) — Mercy for Forgotten People', page: 74, day: 15 },
        { label: 'Day 16 (20 Jan) — Mercy That Restores Dignity', page: 77, day: 16 },
        { label: 'Day 17 (21 Jan) — Mercy for Broken Foundations', page: 80, day: 17 },
        { label: 'Day 18 (22 Jan) — Mercy for Rejected Destinies', page: 83, day: 18 },
        { label: 'Day 19 (23 Jan) — Mercy for Fruitfulness', page: 86, day: 19 },
        { label: 'Day 20 (24 Jan) — Mercy for Supernatural Restoration', page: 89, day: 20 },
      ],
    },
    {
      group: 'Chapter Six: Mercy That Intervenes (Days 21–30)',
      items: [
        { label: 'Day 21 (25 Jan) — Mercy That Opens Closed Doors', page: 94, day: 21 },
        { label: 'Day 22 (26 Jan) — Mercy in the Day of Trouble', page: 97, day: 22 },
        { label: 'Day 23 (27 Jan) — Mercy for Divine Speed', page: 100, day: 23 },
        { label: 'Day 24 (28 Jan) — Mercy That Changes Evil Reports', page: 103, day: 24 },
        { label: 'Day 25 (29 Jan) — Mercy for Supernatural Provision', page: 106, day: 25 },
        { label: 'Day 26 (30 Jan) — Mercy for Divine Healing', page: 109, day: 26 },
        { label: 'Day 27 (31 Jan) — Mercy for Family Deliverance', page: 112, day: 27 },
        { label: 'Day 28 (1 Feb) — Mercy That Breaks Limitations', page: 115, day: 28 },
        { label: 'Day 29 (2 Feb) — Mercy for Divine Remembrance', page: 118, day: 29 },
        { label: 'Day 30 (3 Feb) — Mercy That Turns Battles Around', page: 121, day: 30 },
      ],
    },
    {
      group: 'Chapter Seven: Mercy That Preserves (Days 31–40)',
      items: [
        { label: 'Day 31 (4 Feb) — Mercy for Divine Preservation', page: 126, day: 31 },
        { label: 'Day 32 (5 Feb) — Mercy for Generational Deliverance', page: 129, day: 32 },
        { label: 'Day 33 (6 Feb) — Mercy for Open Heavens', page: 132, day: 33 },
        { label: 'Day 34 (7 Feb) — Mercy for Supernatural Enlargement', page: 135, day: 34 },
        { label: 'Day 35 (8 Feb) — Mercy for Divine Promotion', page: 138, day: 35 },
        { label: 'Day 36 (9 Feb) — Mercy for Kingdom Influence', page: 141, day: 36 },
        { label: 'Day 37 (10 Feb) — Mercy for Uncommon Favour', page: 144, day: 37 },
        { label: 'Day 38 (11 Feb) — Mercy for the Fulfilment of Prophecy', page: 147, day: 38 },
        { label: 'Day 39 (12 Feb) — The Mercy That Endures Forever', page: 150, day: 39 },
        { label: 'Day 40 (13 Feb) — My Testimony: I Have Obtained Mercy', page: 153, day: 40 },
      ],
    },
    {
      group: 'Part Three: Living in Mercy',
      items: [
        { label: 'Ch. 8: After the Forty Days', page: 159 },
        { label: 'A Prayer to Receive Christ', page: 161 },
        { label: 'Answered Prayers & Testimonies', page: 162 },
        { label: 'Scripture Index', page: 164 },
        { label: 'About the Author & PPN', page: 168 },
      ],
    },
  ];

  const DAY_TO_PAGE = {};
  BOOK_TOC.forEach((section) => {
    section.items.forEach((item) => {
      if (item.day) DAY_TO_PAGE[item.day] = item.page;
    });
  });

  function initDevotionalBook() {
    const shell = document.getElementById('devotionalBookShell');
    if (!shell) return;

    const pdfUrl = shell.getAttribute('data-pdf-url');
    if (!pdfUrl) return;

    // DOM Elements
    const tocSelect = document.getElementById('bookTocSelect');
    const todayBtn = document.getElementById('bookTodayBtn');
    const zoomOutBtn = document.getElementById('bookZoomOut');
    const zoomInBtn = document.getElementById('bookZoomIn');
    const zoomLabel = document.getElementById('bookZoomLabel');
    const modeToggleBtn = document.getElementById('bookModeToggle');
    const fullscreenBtn = document.getElementById('bookFullscreenBtn');

    const viewport = document.getElementById('bookStageViewport');
    const spreadEl = document.getElementById('bookSpread');
    const leftSlot = document.getElementById('bookLeftSlot');
    const rightSlot = document.getElementById('bookRightSlot');
    const leftCanvas = document.getElementById('bookLeftCanvas');
    const rightCanvas = document.getElementById('bookRightCanvas');
    const leftCornerHint = document.getElementById('bookLeftCornerHint');
    const rightCornerHint = document.getElementById('bookRightCornerHint');
    const coverCue = document.getElementById('bookCoverCue');

    const castShadow = document.getElementById('bookCastShadow');
    const flipLeaf = document.getElementById('bookFlipLeaf');
    const leafFrontCanvas = document.getElementById('bookLeafFrontCanvas');
    const leafBackCanvas = document.getElementById('bookLeafBackCanvas');
    const leafFrontShade = document.getElementById('bookLeafFrontShade');
    const leafBackShade = document.getElementById('bookLeafBackShade');

    const sidePrevBtn = document.getElementById('bookSidePrev');
    const sideNextBtn = document.getElementById('bookSideNext');
    const firstBtn = document.getElementById('bookFirstBtn');
    const prevBtn = document.getElementById('bookPrevBtn');
    const nextBtn = document.getElementById('bookNextBtn');
    const lastBtn = document.getElementById('bookLastBtn');
    const pageInput = document.getElementById('bookPageInput');
    const totalPagesEl = document.getElementById('bookTotalPages');
    const spreadStatusEl = document.getElementById('bookSpreadStatus');
    const scrubber = document.getElementById('bookScrubber');

    const loadingOverlay = document.getElementById('bookLoadingOverlay');
    const loadingText = document.getElementById('bookLoadingText');
    const fallbackEl = document.getElementById('bookFallback');

    // Reader state
    let pdfDoc = null;
    let totalPages = 0;
    let aspectRatio = 419.56 / 595.3; // A5 portrait default, updated from PDF page 1
    let currentPage = 1; // Always the primary page (in spread mode: 1 for cover, or even left page 2, 4, 6...)
    let preferredSpread = window.innerWidth > 820;
    let zoom = 1;
    let pageWidth = 420;
    let pageHeight = 596;
    let isAnimating = false;
    let hasInteracted = false;

    // LRU Page Canvas Cache (key: `${pageNum}@${renderScaleBucket}`)
    const MAX_CACHE = 22;
    const pageCache = new Map();
    const inflightRenders = new Map();

    // Populate Table of Contents select
    function populateToc() {
      if (!tocSelect) return;
      tocSelect.innerHTML = '';
      BOOK_TOC.forEach((section) => {
        const optGroup = document.createElement('optgroup');
        optGroup.label = section.group;
        section.items.forEach((item) => {
          const opt = document.createElement('option');
          opt.value = String(item.page);
          opt.textContent = item.label;
          optGroup.appendChild(opt);
        });
        tocSelect.appendChild(optGroup);
      });
    }

    // Show "Jump to Today's Day" button during the 40-day period
    function setupTodayButton() {
      if (!todayBtn || typeof window.getEventCountdownState !== 'function') return;
      const state = window.getEventCountdownState(Date.now());
      if (state.phase === 'ongoing' && DAY_TO_PAGE[state.dayNumber]) {
        todayBtn.style.display = 'inline-flex';
        todayBtn.innerHTML = `<i class="fas fa-bookmark"></i> Read Day ${state.dayNumber}`;
        todayBtn.addEventListener('click', () => {
          jumpToPage(DAY_TO_PAGE[state.dayNumber]);
        });
      }
    }

    function isSpreadMode() {
      return preferredSpread && window.innerWidth > 820;
    }

    // Normalize any page number to the anchor of its spread
    function normalizeAnchor(pageNum) {
      const clamped = Math.max(1, Math.min(totalPages || 1, pageNum));
      if (!isSpreadMode()) return clamped;
      if (clamped === 1) return 1;
      return clamped % 2 === 0 ? clamped : clamped - 1;
    }

    // Get [leftPage, rightPage] for a given anchor in current mode
    function getPairForAnchor(anchor) {
      if (!totalPages) return [null, null];
      if (!isSpreadMode()) {
        return [null, anchor];
      }
      if (anchor === 1) {
        return [null, 1];
      }
      const left = anchor;
      const right = anchor + 1 <= totalPages ? anchor + 1 : null;
      return [left, right];
    }

    function canGoPrev() {
      return currentPage > 1;
    }

    function canGoNext() {
      if (!totalPages) return false;
      if (!isSpreadMode()) return currentPage < totalPages;
      if (currentPage === 1) return totalPages >= 2;
      return currentPage + 2 <= totalPages;
    }

    function getNextAnchor() {
      if (!canGoNext()) return currentPage;
      if (!isSpreadMode()) return currentPage + 1;
      return currentPage === 1 ? 2 : currentPage + 2;
    }

    function getPrevAnchor() {
      if (!canGoPrev()) return currentPage;
      if (!isSpreadMode()) return currentPage - 1;
      return currentPage <= 2 ? 1 : currentPage - 2;
    }

    // Compute responsive page dimensions fitting the stage
    function computeDimensions() {
      const spread = isSpreadMode();
      const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      const viewportRect = viewport.getBoundingClientRect();
      const horizontalPad = window.innerWidth <= 820 ? 36 : 120;
      const availWidth = Math.max(240, viewportRect.width - horizontalPad);
      const maxBaseHeight = isFs
        ? Math.max(380, window.innerHeight - 170)
        : Math.min(640, Math.max(380, window.innerHeight * 0.7));

      const maxPageWidthByWidth = spread ? availWidth / 2 : Math.min(availWidth, 560);
      const maxPageWidthByHeight = maxBaseHeight * aspectRatio;
      const basePageWidth = Math.floor(Math.min(maxPageWidthByWidth, maxPageWidthByHeight));

      pageWidth = Math.max(180, Math.round(basePageWidth * zoom));
      pageHeight = Math.round(pageWidth / aspectRatio);

      // Apply layout sizes
      leftSlot.style.width = `${pageWidth}px`;
      leftSlot.style.height = `${pageHeight}px`;
      rightSlot.style.width = `${pageWidth}px`;
      rightSlot.style.height = `${pageHeight}px`;

      spreadEl.style.width = spread ? `${pageWidth * 2}px` : `${pageWidth}px`;
      spreadEl.style.height = `${pageHeight}px`;
      spreadEl.classList.toggle('mode-spread', spread);
      spreadEl.classList.toggle('mode-single', !spread);

      viewport.classList.toggle('is-zoomed', zoom > 1.01);
    }

    function getRenderScaleBucket() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.min(1400, Math.round(pageWidth * dpr));
      return Math.ceil(targetWidth / 120) * 120;
    }

    // Render a single PDF page to an offscreen canvas with LRU caching
    function renderPageToCache(pageNum) {
      if (!pdfDoc || !pageNum || pageNum < 1 || pageNum > totalPages) {
        return Promise.resolve(null);
      }
      const bucketWidth = getRenderScaleBucket();
      const key = `${pageNum}@${bucketWidth}`;

      if (pageCache.has(key)) {
        const cached = pageCache.get(key);
        pageCache.delete(key);
        pageCache.set(key, cached);
        return Promise.resolve(cached);
      }

      if (inflightRenders.has(key)) {
        return inflightRenders.get(key);
      }

      const promise = pdfDoc
        .getPage(pageNum)
        .then((page) => {
          const unscaled = page.getViewport({ scale: 1 });
          const scale = bucketWidth / unscaled.width;
          const vp = page.getViewport({ scale });
          const offscreen = document.createElement('canvas');
          offscreen.width = Math.round(vp.width);
          offscreen.height = Math.round(vp.height);
          const ctx = offscreen.getContext('2d', { alpha: false });
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, offscreen.width, offscreen.height);

          return page
            .render({ canvasContext: ctx, viewport: vp })
            .promise.then(() => {
              pageCache.set(key, offscreen);
              // Evict oldest canvases if cache exceeds limit
              while (pageCache.size > MAX_CACHE) {
                const oldestKey = pageCache.keys().next().value;
                const oldCanvas = pageCache.get(oldestKey);
                pageCache.delete(oldestKey);
                if (oldCanvas) {
                  oldCanvas.width = 0;
                  oldCanvas.height = 0;
                }
              }
              return offscreen;
            });
        })
        .catch(() => null)
        .finally(() => {
          inflightRenders.delete(key);
        });

      inflightRenders.set(key, promise);
      return promise;
    }

    // Draw an offscreen rendered canvas (or blank paper) onto a target canvas
    function blitToCanvas(targetCanvas, sourceCanvas, pageNumberHint) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(pageWidth * dpr));
      const targetH = Math.max(1, Math.round(pageHeight * dpr));
      if (targetCanvas.width !== targetW || targetCanvas.height !== targetH) {
        targetCanvas.width = targetW;
        targetCanvas.height = targetH;
      }
      const ctx = targetCanvas.getContext('2d');
      ctx.fillStyle = '#fbfaf7';
      ctx.fillRect(0, 0, targetW, targetH);

      if (sourceCanvas) {
        ctx.drawImage(sourceCanvas, 0, 0, targetW, targetH);
      } else if (pageNumberHint) {
        ctx.fillStyle = '#ede8de';
        ctx.font = `${Math.round(16 * dpr)}px Inter, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`Loading page ${pageNumberHint}…`, targetW / 2, targetH / 2);
      }
    }

    function drawPaperBack(targetCanvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(pageWidth * dpr));
      const targetH = Math.max(1, Math.round(pageHeight * dpr));
      if (targetCanvas.width !== targetW || targetCanvas.height !== targetH) {
        targetCanvas.width = targetW;
        targetCanvas.height = targetH;
      }
      const ctx = targetCanvas.getContext('2d');
      const grad = ctx.createLinearGradient(0, 0, targetW, 0);
      grad.addColorStop(0, '#f0ece3');
      grad.addColorStop(0.5, '#f9f6ef');
      grad.addColorStop(1, '#e8e2d6');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    function syncCoverClasses(anchor) {
      const spread = isSpreadMode();
      const [lPage, rPage] = getPairForAnchor(anchor);
      spreadEl.classList.toggle('is-cover', spread && lPage === null && rPage === 1);
      spreadEl.classList.toggle('is-back-cover', spread && lPage !== null && rPage === null);
      if (coverCue) {
        coverCue.style.display =
          !hasInteracted && anchor === 1 ? 'inline-flex' : 'none';
      }
    }

    function updateControls() {
      const [lPage, rPage] = getPairForAnchor(currentPage);
      const prevDisabled = !canGoPrev() || isAnimating;
      const nextDisabled = !canGoNext() || isAnimating;

      [sidePrevBtn, prevBtn, firstBtn].forEach((b) => {
        if (b) b.disabled = prevDisabled;
      });
      [sideNextBtn, nextBtn, lastBtn].forEach((b) => {
        if (b) b.disabled = nextDisabled;
      });

      if (leftCornerHint) leftCornerHint.classList.toggle('can-turn', canGoPrev());
      if (rightCornerHint) rightCornerHint.classList.toggle('can-turn', canGoNext());

      const displayPage = lPage || rPage || 1;
      if (pageInput) pageInput.value = String(displayPage);
      if (totalPagesEl) totalPagesEl.textContent = String(totalPages);
      if (scrubber && totalPages) {
        scrubber.max = String(totalPages);
        scrubber.value = String(displayPage);
      }
      if (spreadStatusEl) {
        if (isSpreadMode() && lPage && rPage) {
          spreadStatusEl.textContent = `(Pages ${lPage}–${rPage})`;
        } else if (rPage === 1) {
          spreadStatusEl.textContent = '(Cover)';
        } else {
          spreadStatusEl.textContent = '';
        }
      }

      if (zoomLabel) zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
      if (zoomOutBtn) zoomOutBtn.disabled = zoom <= 1;
      if (zoomInBtn) zoomInBtn.disabled = zoom >= 2;

      if (modeToggleBtn) {
        const spread = isSpreadMode();
        modeToggleBtn.classList.toggle('is-active', spread);
        modeToggleBtn.innerHTML = spread
          ? '<i class="fas fa-book-open"></i><span class="btn-label"> 2-Page</span>'
          : '<i class="fas fa-file-alt"></i><span class="btn-label"> 1-Page</span>';
        modeToggleBtn.title = spread
          ? 'Switch to single-page view'
          : 'Switch to two-page book spread';
      }

      // Sync TOC dropdown to closest section <= current page
      if (tocSelect) {
        const visibleMax = rPage || lPage || 1;
        let bestVal = '1';
        let bestPage = 1;
        BOOK_TOC.forEach((sec) => {
          sec.items.forEach((item) => {
            if (item.page <= visibleMax && item.page >= bestPage) {
              bestPage = item.page;
              bestVal = String(item.page);
            }
          });
        });
        tocSelect.value = bestVal;
      }
    }

    // Render current visible spread and prefetch neighbors
    async function renderCurrentSpread() {
      if (!pdfDoc) return;
      const [lPage, rPage] = getPairForAnchor(currentPage);
      syncCoverClasses(currentPage);
      updateControls();

      // Immediate placeholder if not yet cached
      const bucket = getRenderScaleBucket();
      if (lPage && !pageCache.has(`${lPage}@${bucket}`)) {
        blitToCanvas(leftCanvas, null, lPage);
      }
      if (rPage && !pageCache.has(`${rPage}@${bucket}`)) {
        blitToCanvas(rightCanvas, null, rPage);
      }

      const [leftImg, rightImg] = await Promise.all([
        lPage ? renderPageToCache(lPage) : Promise.resolve(null),
        rPage ? renderPageToCache(rPage) : Promise.resolve(null),
      ]);

      // Verify state didn't change mid-await
      const [nowL, nowR] = getPairForAnchor(currentPage);
      if (nowL === lPage && lPage) blitToCanvas(leftCanvas, leftImg);
      if (nowL === null) {
        const ctx = leftCanvas.getContext('2d');
        ctx.clearRect(0, 0, leftCanvas.width, leftCanvas.height);
      }
      if (nowR === rPage && rPage) blitToCanvas(rightCanvas, rightImg);
      if (nowR === null) {
        blitToCanvas(rightCanvas, null);
      }

      // Prefetch nearby pages quietly
      prefetchAround(currentPage);
    }

    function prefetchAround(anchor) {
      if (!pdfDoc) return;
      const candidates = isSpreadMode()
        ? [anchor + 2, anchor + 3, anchor - 2, anchor - 1, anchor + 4, anchor + 5]
        : [anchor + 1, anchor - 1, anchor + 2, anchor - 2];

      candidates.forEach((p) => {
        if (p >= 1 && p <= totalPages) {
          renderPageToCache(p);
        }
      });
    }

    // ============================================================
    // 3D PAGE-FLIP ANIMATION ENGINE
    // ============================================================

    function applyFlipAngle(direction, progress, singleMode) {
      // progress: 0 -> 1
      const clamped = Math.max(0, Math.min(1, progress));
      const sinCurve = Math.sin(clamped * Math.PI);

      let angleDeg;
      if (singleMode) {
        angleDeg = direction === 'next' ? -180 * clamped : -180 * (1 - clamped);
      } else {
        angleDeg = direction === 'next' ? -180 * clamped : 180 * clamped;
      }

      flipLeaf.style.transform = `rotateY(${angleDeg.toFixed(2)}deg)`;

      // Realistic lighting & shadow curves peaking at 90 degrees
      if (leafFrontShade) {
        leafFrontShade.style.opacity = (sinCurve * 0.65).toFixed(3);
      }
      if (leafBackShade) {
        leafBackShade.style.opacity = (sinCurve * 0.65).toFixed(3);
      }
      if (castShadow) {
        castShadow.style.opacity = (sinCurve * 0.82).toFixed(3);
      }
    }

    function prepareFlipLeaf(direction, targetAnchor) {
      const singleMode = !isSpreadMode();
      const [curL, curR] = getPairForAnchor(currentPage);
      const [nextL, nextR] = getPairForAnchor(targetAnchor);

      flipLeaf.classList.remove('dir-next', 'dir-prev', 'mode-single-leaf', 'is-visible');
      castShadow.classList.remove('on-left', 'on-right');

      if (singleMode) {
        flipLeaf.classList.add('mode-single-leaf', direction === 'next' ? 'dir-next' : 'dir-prev');
        flipLeaf.style.left = '0';
        flipLeaf.style.width = `${pageWidth}px`;
        castShadow.style.width = `${pageWidth}px`;
        castShadow.classList.add('on-right');
      } else {
        flipLeaf.classList.add(direction === 'next' ? 'dir-next' : 'dir-prev');
        flipLeaf.style.width = `${pageWidth}px`;
        flipLeaf.style.left = direction === 'next' ? `${pageWidth}px` : '0px';
        castShadow.style.width = `${pageWidth}px`;
        castShadow.classList.add(direction === 'next' ? 'on-right' : 'on-left');
      }

      return { singleMode, curL, curR, nextL, nextR };
    }

    async function flipBook(direction, startProgress = 0, durationMs = 560) {
      if (isAnimating || !pdfDoc) return;
      const targetAnchor = direction === 'next' ? getNextAnchor() : getPrevAnchor();
      if (targetAnchor === currentPage) return;

      isAnimating = true;
      hasInteracted = true;
      if (coverCue) coverCue.style.display = 'none';
      updateControls();

      const meta = prepareFlipLeaf(direction, targetAnchor);

      // Ensure needed pages are rendered before starting the 3D turn
      const pagesNeeded = [meta.curL, meta.curR, meta.nextL, meta.nextR].filter(Boolean);
      const renderedList = await Promise.all(pagesNeeded.map((p) => renderPageToCache(p)));
      const renderedMap = {};
      pagesNeeded.forEach((p, idx) => {
        renderedMap[p] = renderedList[idx];
      });

      if (meta.singleMode) {
        if (direction === 'next') {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curR]);
          drawPaperBack(leafBackCanvas);
          blitToCanvas(rightCanvas, renderedMap[meta.nextR]);
        } else {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.nextR]);
          drawPaperBack(leafBackCanvas);
          // rightCanvas keeps curR underneath while prev page lays back down
        }
      } else {
        if (direction === 'next') {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curR]);
          blitToCanvas(leafBackCanvas, renderedMap[meta.nextL]);
          // Underlying right page reveals nextR as leaf lifts
          if (meta.nextR) {
            blitToCanvas(rightCanvas, renderedMap[meta.nextR]);
          } else {
            blitToCanvas(rightCanvas, null);
          }
          // If opening from cover, smoothly slide book to centered spread
          if (currentPage === 1) {
            spreadEl.classList.remove('is-cover');
          }
        } else {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curL]);
          blitToCanvas(leafBackCanvas, renderedMap[meta.nextR]);
          // Underlying left page reveals nextL as leaf lifts
          if (meta.nextL) {
            blitToCanvas(leftCanvas, renderedMap[meta.nextL]);
          } else {
            const ctx = leftCanvas.getContext('2d');
            ctx.clearRect(0, 0, leftCanvas.width, leftCanvas.height);
          }
          if (targetAnchor === 1) {
            spreadEl.classList.add('is-cover');
          }
        }
      }

      flipLeaf.classList.add('is-visible');
      applyFlipAngle(direction, startProgress, meta.singleMode);

      const remaining = Math.max(0.05, 1 - startProgress);
      const totalDur = Math.max(180, durationMs * remaining);
      const startTime = performance.now();

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      await new Promise((resolve) => {
        function frame(now) {
          const raw = Math.min(1, (now - startTime) / totalDur);
          const eased = startProgress + (1 - startProgress) * easeInOutCubic(raw);
          applyFlipAngle(direction, eased, meta.singleMode);
          if (raw < 1) {
            requestAnimationFrame(frame);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(frame);
      });

      // Commit new page state
      currentPage = targetAnchor;
      flipLeaf.classList.remove('is-visible');
      castShadow.style.opacity = '0';
      isAnimating = false;
      await renderCurrentSpread();
    }

    async function jumpToPage(pageNum) {
      if (!pdfDoc || isAnimating) return;
      const targetAnchor = normalizeAnchor(pageNum);
      if (targetAnchor === currentPage) return;
      hasInteracted = true;

      // If jumping by exactly one spread/page, use the 3D flip animation!
      if (targetAnchor === getNextAnchor()) {
        await flipBook('next');
        return;
      }
      if (targetAnchor === getPrevAnchor()) {
        await flipBook('prev');
        return;
      }

      currentPage = targetAnchor;
      await renderCurrentSpread();
    }

    // ============================================================
    // INTERACTIVE POINTER / TOUCH DRAG-TO-FLIP & CLICK HANDLING
    // ============================================================
    let dragState = null;

    function startInteractiveDrag(e) {
      if (isAnimating || !pdfDoc || zoom > 1.01) return;
      if (e.button !== undefined && e.button !== 0) return;

      const rect = spreadEl.getBoundingClientRect();
      const relX = e.clientX - rect.left;
      const isRightSide = isSpreadMode()
        ? relX >= rect.width / 2
        : relX >= rect.width * 0.45;

      dragState = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        isRightSide,
        direction: null,
        dragging: false,
        progress: 0,
        ready: false,
        meta: null,
      };
    }

    async function initDragVisuals(state, direction) {
      const targetAnchor = direction === 'next' ? getNextAnchor() : getPrevAnchor();
      if (targetAnchor === currentPage) return false;

      state.direction = direction;
      state.dragging = true;
      hasInteracted = true;
      if (coverCue) coverCue.style.display = 'none';

      const meta = prepareFlipLeaf(direction, targetAnchor);
      state.meta = meta;
      state.targetAnchor = targetAnchor;

      const pagesNeeded = [meta.curL, meta.curR, meta.nextL, meta.nextR].filter(Boolean);
      const renderedList = await Promise.all(pagesNeeded.map((p) => renderPageToCache(p)));
      const renderedMap = {};
      pagesNeeded.forEach((p, idx) => {
        renderedMap[p] = renderedList[idx];
      });

      if (!dragState || dragState !== state) return false;

      if (meta.singleMode) {
        if (direction === 'next') {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curR]);
          drawPaperBack(leafBackCanvas);
          blitToCanvas(rightCanvas, renderedMap[meta.nextR]);
        } else {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.nextR]);
          drawPaperBack(leafBackCanvas);
        }
      } else {
        if (direction === 'next') {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curR]);
          blitToCanvas(leafBackCanvas, renderedMap[meta.nextL]);
          if (meta.nextR) blitToCanvas(rightCanvas, renderedMap[meta.nextR]);
          if (currentPage === 1) spreadEl.classList.remove('is-cover');
        } else {
          blitToCanvas(leafFrontCanvas, renderedMap[meta.curL]);
          blitToCanvas(leafBackCanvas, renderedMap[meta.nextR]);
          if (meta.nextL) {
            blitToCanvas(leftCanvas, renderedMap[meta.nextL]);
          } else {
            leftCanvas.getContext('2d').clearRect(0, 0, leftCanvas.width, leftCanvas.height);
          }
          if (targetAnchor === 1) spreadEl.classList.add('is-cover');
        }
      }

      flipLeaf.classList.add('is-visible');
      state.ready = true;
      return true;
    }

    function moveInteractiveDrag(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      dragState.lastX = e.clientX;

      if (!dragState.dragging) {
        // Wait for intentional horizontal drag (> 14px and more horizontal than vertical)
        if (Math.abs(dx) < 14 || Math.abs(dy) > Math.abs(dx) * 1.15) return;
        const dir = dx < 0 ? 'next' : 'prev';
        if ((dir === 'next' && !canGoNext()) || (dir === 'prev' && !canGoPrev())) {
          dragState = null;
          return;
        }
        initDragVisuals(dragState, dir);
        return;
      }

      if (!dragState.ready) return;

      const travel = Math.max(140, pageWidth * 1.15);
      const rawProgress =
        dragState.direction === 'next' ? -dx / travel : dx / travel;
      dragState.progress = Math.max(0.02, Math.min(0.98, rawProgress));
      applyFlipAngle(dragState.direction, dragState.progress, dragState.meta.singleMode);
    }

    async function endInteractiveDrag(e) {
      if (!dragState || e.pointerId !== dragState.pointerId) return;
      const state = dragState;
      dragState = null;

      // Simple click/tap (no drag)
      if (!state.dragging) {
        const dx = Math.abs(e.clientX - state.startX);
        const dy = Math.abs(e.clientY - state.startY);
        if (dx < 10 && dy < 10) {
          if (state.isRightSide && canGoNext()) {
            flipBook('next');
          } else if (!state.isRightSide && canGoPrev()) {
            flipBook('prev');
          }
        }
        return;
      }

      if (!state.ready) {
        await renderCurrentSpread();
        return;
      }

      // Complete flip if dragged past 22%, else spring smoothly back
      const shouldComplete = state.progress >= 0.22;
      isAnimating = true;
      const fromP = state.progress;
      const toP = shouldComplete ? 1 : 0;
      const dur = Math.max(160, Math.abs(toP - fromP) * 420);
      const startTime = performance.now();

      await new Promise((resolve) => {
        function frame(now) {
          const t = Math.min(1, (now - startTime) / dur);
          const eased = 1 - Math.pow(1 - t, 3);
          const cur = fromP + (toP - fromP) * eased;
          applyFlipAngle(state.direction, cur, state.meta.singleMode);
          if (t < 1) {
            requestAnimationFrame(frame);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(frame);
      });

      if (shouldComplete) {
        currentPage = state.targetAnchor;
      }
      flipLeaf.classList.remove('is-visible');
      castShadow.style.opacity = '0';
      isAnimating = false;
      await renderCurrentSpread();
    }

    spreadEl.addEventListener('pointerdown', startInteractiveDrag);
    window.addEventListener('pointermove', moveInteractiveDrag);
    window.addEventListener('pointerup', endInteractiveDrag);
    window.addEventListener('pointercancel', endInteractiveDrag);

    // Button & Toolbar bindings
    if (sidePrevBtn) sidePrevBtn.addEventListener('click', () => flipBook('prev'));
    if (sideNextBtn) sideNextBtn.addEventListener('click', () => flipBook('next'));
    if (prevBtn) prevBtn.addEventListener('click', () => flipBook('prev'));
    if (nextBtn) nextBtn.addEventListener('click', () => flipBook('next'));
    if (firstBtn) firstBtn.addEventListener('click', () => jumpToPage(1));
    if (lastBtn) lastBtn.addEventListener('click', () => jumpToPage(totalPages));

    if (tocSelect) {
      tocSelect.addEventListener('change', () => {
        const target = parseInt(tocSelect.value, 10);
        if (!Number.isNaN(target)) jumpToPage(target);
      });
    }

    if (pageInput) {
      pageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const val = parseInt(pageInput.value, 10);
          if (!Number.isNaN(val)) jumpToPage(val);
          pageInput.blur();
        }
      });
      pageInput.addEventListener('change', () => {
        const val = parseInt(pageInput.value, 10);
        if (!Number.isNaN(val)) jumpToPage(val);
      });
    }

    if (scrubber) {
      scrubber.addEventListener('input', () => {
        if (pageInput) pageInput.value = scrubber.value;
      });
      scrubber.addEventListener('change', () => {
        const val = parseInt(scrubber.value, 10);
        if (!Number.isNaN(val)) jumpToPage(val);
      });
    }

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => {
        zoom = Math.min(2, Math.round((zoom + 0.25) * 100) / 100);
        computeDimensions();
        renderCurrentSpread();
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => {
        zoom = Math.max(1, Math.round((zoom - 0.25) * 100) / 100);
        computeDimensions();
        renderCurrentSpread();
      });
    }

    if (modeToggleBtn) {
      modeToggleBtn.addEventListener('click', () => {
        preferredSpread = !preferredSpread;
        currentPage = normalizeAnchor(currentPage);
        computeDimensions();
        renderCurrentSpread();
      });
    }

    if (fullscreenBtn) {
      fullscreenBtn.addEventListener('click', () => {
        const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        if (!isFs) {
          if (shell.requestFullscreen) {
            shell.requestFullscreen();
          } else if (shell.webkitRequestFullscreen) {
            shell.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      });

      const onFsChange = () => {
        const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        fullscreenBtn.innerHTML = isFs
          ? '<i class="fas fa-compress"></i><span class="btn-label"> Exit</span>'
          : '<i class="fas fa-expand"></i><span class="btn-label"> Fullscreen</span>';
        setTimeout(() => {
          computeDimensions();
          renderCurrentSpread();
        }, 80);
      };
      document.addEventListener('fullscreenchange', onFsChange);
      document.addEventListener('webkitfullscreenchange', onFsChange);
    }

    // Keyboard navigation when reader is in view
    document.addEventListener('keydown', (e) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      const rect = shell.getBoundingClientRect();
      const inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (!inView) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        flipBook('next');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        flipBook('prev');
      }
    });

    // Responsive resize handling
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        currentPage = normalizeAnchor(currentPage);
        computeDimensions();
        renderCurrentSpread();
      }, 140);
    });

    function showFallback(reason) {
      if (loadingOverlay) loadingOverlay.classList.add('is-hidden');
      if (viewport) viewport.style.display = 'none';
      if (fallbackEl) {
        fallbackEl.classList.add('is-visible');
        const note = fallbackEl.querySelector('.book-fallback-note');
        if (note && reason) note.textContent = reason;
      }
    }

    // Boot PDF.js
    populateToc();
    setupTodayButton();
    computeDimensions();

    if (!window.pdfjsLib) {
      showFallback('Interactive book viewer could not initialize. Showing embedded devotional PDF below:');
      return;
    }

    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;

    const loadingTask = window.pdfjsLib.getDocument({
      url: pdfUrl,
      cMapUrl: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/cmaps/',
      cMapPacked: true,
    });

    loadingTask.onProgress = (progressData) => {
      if (loadingText && progressData.total) {
        const pct = Math.min(100, Math.round((progressData.loaded / progressData.total) * 100));
        loadingText.textContent = `Opening 40 Days of Divine Mercy Devotional… ${pct}%`;
      }
    };

    loadingTask.promise
      .then(async (doc) => {
        pdfDoc = doc;
        totalPages = doc.numPages;

        // Read true page aspect ratio from page 1
        const p1 = await doc.getPage(1);
        const vp1 = p1.getViewport({ scale: 1 });
        if (vp1.width && vp1.height) {
          aspectRatio = vp1.width / vp1.height;
        }

        computeDimensions();
        await renderCurrentSpread();

        if (loadingOverlay) loadingOverlay.classList.add('is-hidden');
      })
      .catch(() => {
        showFallback('Could not load the interactive flipbook. You can read or download the PDF below:');
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDevotionalBook);
  } else {
    initDevotionalBook();
  }
})();
