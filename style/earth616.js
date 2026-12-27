(() => {
  'use strict';

  const COLLECTIONS = [
    {
      slug: 'nyc26',
      label: 'NYC26',
      photos: [
        { id: 'NYC_26-01', thumb: 'photos/nyc_26/grid/NYC_26-01.webp', full: 'photos/nyc_26/full/NYC_26-01.webp', width: 2400, height: 1141 },
        { id: 'NYC_26-02', thumb: 'photos/nyc_26/grid/NYC_26-02.webp', full: 'photos/nyc_26/full/NYC_26-02.webp', width: 2400, height: 1670 },
        { id: 'NYC_26-03', thumb: 'photos/nyc_26/grid/NYC_26-03.webp', full: 'photos/nyc_26/full/NYC_26-03.webp', width: 2400, height: 1600 },
        { id: 'NYC_26-04', thumb: 'photos/nyc_26/grid/NYC_26-04.webp', full: 'photos/nyc_26/full/NYC_26-04.webp', width: 2400, height: 1723 },
        { id: 'NYC_26-05', thumb: 'photos/nyc_26/grid/NYC_26-05.webp', full: 'photos/nyc_26/full/NYC_26-05.webp', width: 2400, height: 2308 },
        { id: 'NYC_26-06', thumb: 'photos/nyc_26/grid/NYC_26-06.webp', full: 'photos/nyc_26/full/NYC_26-06.webp', width: 1548, height: 2400 },
        { id: 'NYC_26-07', thumb: 'photos/nyc_26/grid/NYC_26-07.webp', full: 'photos/nyc_26/full/NYC_26-07.webp', width: 2400, height: 1587 },
        { id: 'NYC_26-08', thumb: 'photos/nyc_26/grid/NYC_26-08.webp', full: 'photos/nyc_26/full/NYC_26-08.webp', width: 2400, height: 1662 },
        { id: 'NYC_26-09', thumb: 'photos/nyc_26/grid/NYC_26-09.webp', full: 'photos/nyc_26/full/NYC_26-09.webp', width: 2400, height: 1920 },
        { id: 'NYC_26-10', thumb: 'photos/nyc_26/grid/NYC_26-10.webp', full: 'photos/nyc_26/full/NYC_26-10.webp', width: 1600, height: 2400 },
        { id: 'NYC_26-11', thumb: 'photos/nyc_26/grid/NYC_26-11.webp', full: 'photos/nyc_26/full/NYC_26-11.webp', width: 1324, height: 2400 },
        { id: 'NYC_26-12', thumb: 'photos/nyc_26/grid/NYC_26-12.webp', full: 'photos/nyc_26/full/NYC_26-12.webp', width: 1600, height: 2400 },
        { id: 'NYC_26-13', thumb: 'photos/nyc_26/grid/NYC_26-13.webp', full: 'photos/nyc_26/full/NYC_26-13.webp', width: 1821, height: 2400 },
        { id: 'NYC_26-14', thumb: 'photos/nyc_26/grid/NYC_26-14.webp', full: 'photos/nyc_26/full/NYC_26-14.webp', width: 2400, height: 1809 },
        { id: 'NYC_26-15', thumb: 'photos/nyc_26/grid/NYC_26-15.webp', full: 'photos/nyc_26/full/NYC_26-15.webp', width: 1853, height: 1300 },
        { id: 'NYC_26-16', thumb: 'photos/nyc_26/grid/NYC_26-16.webp', full: 'photos/nyc_26/full/NYC_26-16.webp', width: 2400, height: 1963 },
        { id: 'NYC_26-17', thumb: 'photos/nyc_26/grid/NYC_26-17.webp', full: 'photos/nyc_26/full/NYC_26-17.webp', width: 2400, height: 1600 },
        { id: 'NYC_26-18', thumb: 'photos/nyc_26/grid/NYC_26-18.webp', full: 'photos/nyc_26/full/NYC_26-18.webp', width: 2400, height: 1622 },
        { id: 'NYC_26-19', thumb: 'photos/nyc_26/grid/NYC_26-19.webp', full: 'photos/nyc_26/full/NYC_26-19.webp', width: 2400, height: 1600 }
      ]
    }
  ];

  const header = document.getElementById('site-header');
  const desktopNav = document.getElementById('site-nav');
  const mobileNav = document.getElementById('mobile-menu');
  const menuToggle = document.getElementById('menu-toggle');
  const galleryEl = document.getElementById('gallery-masonry');

  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightbox-backdrop');
  const lightboxImg = document.getElementById('lightbox-image');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeCollection = COLLECTIONS[0];
  let currentColumnCount = 0;
  let activeLightboxIndex = -1;
  let lastFocusedEl = null;
  let revealObserver = null;
  let loadRequestToken = 0;
  const fullPreloadCache = new Map();

  function getColumnCount() {
    return window.innerWidth <= 768 ? 2 : 3;
  }

  function getCollectionFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get('album');
    return COLLECTIONS.find((c) => c.slug === slug) || COLLECTIONS[0];
  }

  function updateUrlParams(updates, push = false) {
    const url = new URL(window.location.href);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === '') {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    });
    const nextUrl = url.pathname + (url.search ? url.search : '') + url.hash;
    if (push) {
      window.history.pushState({ itemId: url.searchParams.get('itemId') }, '', nextUrl);
    } else {
      window.history.replaceState({ itemId: url.searchParams.get('itemId') }, '', nextUrl);
    }
  }

  /* Navigation */
  function buildNavigation() {
    const buildLinks = (container, isMobile) => {
      container.innerHTML = '';
      COLLECTIONS.forEach((col) => {
        const a = document.createElement('a');
        a.href = col.slug === COLLECTIONS[0].slug ? 'photos.html' : `photos.html?album=${encodeURIComponent(col.slug)}`;
        a.className = 'nav-link' + (col.slug === activeCollection.slug ? ' is-active' : '');
        a.textContent = col.label;
        a.addEventListener('click', (e) => {
          e.preventDefault();
          if (isMobile) setMobileMenu(false);
          if (col.slug !== activeCollection.slug) {
            activeCollection = col;
            updateUrlParams({
              album: col.slug === COLLECTIONS[0].slug ? null : col.slug,
              itemId: null
            }, true);
            document.title = `${col.label} — Earth 616`;
            buildNavigation();
            renderGallery(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
        container.appendChild(a);
      });

      const homeLink = document.createElement('a');
      homeLink.href = 'index.html';
      homeLink.className = 'nav-link';
      homeLink.textContent = 'Home';
      container.appendChild(homeLink);
    };

    buildLinks(desktopNav, false);
    buildLinks(mobileNav, true);
  }

  function setMobileMenu(open) {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close Menu' : 'Open Menu');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
  }

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMobileMenu(!isOpen);
  });

  /* Scroll-back fixed header */
  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(() => {
      const y = window.scrollY;
      const menuOpen = document.body.classList.contains('menu-open');
      if (menuOpen || y <= 112) {
        header.classList.remove('is-hidden');
      } else if (y > lastScrollY + 6) {
        header.classList.add('is-hidden');
      } else if (y < lastScrollY - 4) {
        header.classList.remove('is-hidden');
      }
      lastScrollY = Math.max(0, y);
      scrollTicking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  /* Shortest-Column Zero-Gutter Masonry */
  function createFigure(photo, index) {
    const fig = document.createElement('figure');
    fig.className = 'gallery-item';
    fig.style.aspectRatio = `${photo.width} / ${photo.height}`;
    fig.dataset.index = String(index);

    const link = document.createElement('a');
    link.className = 'gallery-item-link';
    link.href = `?itemId=${encodeURIComponent(photo.id)}`;
    link.setAttribute('aria-label', `View photograph ${photo.id}`);
    link.addEventListener('click', (e) => {
      e.preventDefault();
      openLightbox(index, true);
    });

    const img = document.createElement('img');
    img.src = photo.thumb;
    img.alt = '';
    img.width = photo.width;
    img.height = photo.height;
    img.decoding = 'async';
    img.loading = index < 6 ? 'eager' : 'lazy';
    if (index < 3) {
      img.fetchPriority = 'high';
    }

    const markLoaded = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
    } else {
      img.addEventListener('load', markLoaded, { once: true });
      img.addEventListener('error', markLoaded, { once: true });
    }

    link.appendChild(img);
    fig.appendChild(link);
    return fig;
  }

  function renderGallery(force = false) {
    const colsCount = getColumnCount();
    if (!force && colsCount === currentColumnCount) return;
    currentColumnCount = colsCount;

    if (revealObserver) {
      revealObserver.disconnect();
      revealObserver = null;
    }

    galleryEl.innerHTML = '';

    const columns = [];
    const colHeights = new Array(colsCount).fill(0);

    for (let c = 0; c < colsCount; c++) {
      const col = document.createElement('div');
      col.className = 'masonry-col';
      columns.push(col);
      galleryEl.appendChild(col);
    }

    const figures = [];
    activeCollection.photos.forEach((photo, index) => {
      // Pick the shortest column so rows stay balanced & reading order flows left-to-right
      let targetCol = 0;
      for (let c = 1; c < colsCount; c++) {
        if (colHeights[c] < colHeights[targetCol]) {
          targetCol = c;
        }
      }
      const fig = createFigure(photo, index);
      columns[targetCol].appendChild(fig);
      colHeights[targetCol] += photo.height / photo.width;
      figures.push(fig);
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      figures.forEach((fig) => fig.classList.add('is-visible'));
      return;
    }

    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        let batchOrder = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          el.style.transitionDelay = `${Math.min(batchOrder * 55, 220)}ms`;
          batchOrder++;
          el.classList.add('is-visible');
          observer.unobserve(el);
        });
      },
      { rootMargin: '0px 0px 80px 0px', threshold: 0.02 }
    );

    figures.forEach((fig) => revealObserver.observe(fig));
  }

  /* Lightbox */
  function preloadFull(photo) {
    if (!photo) return Promise.resolve();
    if (fullPreloadCache.has(photo.full)) {
      return fullPreloadCache.get(photo.full);
    }
    const promise = new Promise((resolve) => {
      const loader = new Image();
      loader.decoding = 'async';
      loader.onload = () => resolve(photo.full);
      loader.onerror = () => resolve(photo.thumb);
      loader.src = photo.full;
    });
    fullPreloadCache.set(photo.full, promise);
    return promise;
  }

  function showSlide(index, pushHistory = false) {
    const photos = activeCollection.photos;
    if (!photos.length) return;

    const normalized = ((index % photos.length) + photos.length) % photos.length;
    activeLightboxIndex = normalized;
    const photo = photos[normalized];
    const token = ++loadRequestToken;

    lightboxImg.classList.remove('is-ready');
    lightboxImg.alt = `Photograph ${photo.id}`;

    // Show already-cached grid image immediately so there is zero blank flash,
    // then upgrade smoothly to the 2400px high-resolution image.
    const alreadyCachedFull = fullPreloadCache.has(photo.full);
    if (!alreadyCachedFull) {
      lightboxImg.src = photo.thumb;
      window.requestAnimationFrame(() => {
        if (token === loadRequestToken) {
          lightboxImg.classList.add('is-ready');
        }
      });
    }

    preloadFull(photo).then((resolvedSrc) => {
      if (token !== loadRequestToken) return;
      if (lightboxImg.src !== new URL(resolvedSrc, window.location.href).href) {
        lightboxImg.src = resolvedSrc;
      }
      window.requestAnimationFrame(() => {
        if (token === loadRequestToken) {
          lightboxImg.classList.add('is-ready');
        }
      });
    });

    // Preload neighbors for instant next/previous transitions
    preloadFull(photos[(normalized + 1) % photos.length]);
    preloadFull(photos[(normalized - 1 + photos.length) % photos.length]);

    updateUrlParams({ itemId: photo.id }, pushHistory);
  }

  function openLightbox(index, pushHistory = true) {
    if (activeLightboxIndex === -1) {
      lastFocusedEl = document.activeElement;
    }
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');
    showSlide(index, pushHistory);
    lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox(updateHistory = true) {
    if (activeLightboxIndex === -1) return;
    activeLightboxIndex = -1;
    loadRequestToken++;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');
    if (updateHistory) {
      updateUrlParams({ itemId: null }, false);
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus({ preventScroll: true });
      lastFocusedEl = null;
    }
  }

  lightboxClose.addEventListener('click', () => closeLightbox(true));
  lightboxBackdrop.addEventListener('click', () => closeLightbox(true));
  lightboxPrev.addEventListener('click', () => showSlide(activeLightboxIndex - 1, false));
  lightboxNext.addEventListener('click', () => showSlide(activeLightboxIndex + 1, false));

  document.addEventListener('keydown', (e) => {
    if (activeLightboxIndex !== -1) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox(true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showSlide(activeLightboxIndex + 1, false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showSlide(activeLightboxIndex - 1, false);
      }
      return;
    }
    if (e.key === 'Escape' && document.body.classList.contains('menu-open')) {
      setMobileMenu(false);
    }
  });

  /* Touch swipe support in lightbox */
  let touchStartX = 0;
  let touchStartY = 0;
  let touchTracking = false;

  lightbox.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchTracking = true;
    },
    { passive: true }
  );

  lightbox.addEventListener(
    'touchend',
    (e) => {
      if (!touchTracking || activeLightboxIndex === -1) return;
      touchTracking = false;
      const touch = e.changedTouches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) showSlide(activeLightboxIndex + 1, false);
        else showSlide(activeLightboxIndex - 1, false);
      } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) {
        closeLightbox(true);
      }
    },
    { passive: true }
  );

  /* Browser Back / Forward sync */
  window.addEventListener('popstate', () => {
    const nextCol = getCollectionFromUrl();
    if (nextCol.slug !== activeCollection.slug) {
      activeCollection = nextCol;
      buildNavigation();
      renderGallery(true);
    }
    const itemId = new URLSearchParams(window.location.search).get('itemId');
    if (itemId) {
      const idx = activeCollection.photos.findIndex((p) => p.id === itemId);
      if (idx !== -1) {
        openLightbox(idx, false);
        return;
      }
    }
    closeLightbox(false);
  });

  /* Responsive re-layout across desktop/mobile breakpoint */
  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (window.innerWidth > 768 && document.body.classList.contains('menu-open')) {
        setMobileMenu(false);
      }
      renderGallery(false);
    }, 100);
  });

  /* Initial Boot */
  activeCollection = getCollectionFromUrl();
  document.title = `${activeCollection.label} — Earth 616`;
  buildNavigation();
  renderGallery(true);

  const initialItemId = new URLSearchParams(window.location.search).get('itemId');
  if (initialItemId) {
    const idx = activeCollection.photos.findIndex((p) => p.id === initialItemId);
    if (idx !== -1) {
      openLightbox(idx, false);
    }
  }
})();
