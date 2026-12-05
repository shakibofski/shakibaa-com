// Render projects from content.js and provide a keyboard-friendly mobile menu.
const sketchbook = window.portfolioContent?.sketchbook;
const sketchbookRoot = document.querySelector('#sketchbook-gallery');
if (sketchbookRoot && sketchbook?.carousel?.length) {
  const slides = sketchbook.carousel;
  const drawings = sketchbook.drawings ?? [];
  const firstPost = 'https://www.instagram.com/p/CgCBe6MOgcs/';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let hoverTimer = null;
  let slideChangeTimer = null;
  let viewerIndex = 0;
  let returnFocus = null;

  sketchbookRoot.innerHTML = `
    <div class="sketchbook-gallery">
      <div class="artwork-grid">
        <article class="nature-artwork" aria-label="Nature drawing, one artwork with ${slides.length} slides">
          <div class="nature-frame">
            <button class="nature-feature drawing-image-button" type="button" aria-label="Open the nature drawing in the image viewer">
              <img class="nature-feature-image" src="${slides[0].src}" alt="${slides[0].alt}" decoding="async">
            </button>
          </div>
          <div class="nature-details" id="nature-details" aria-label="More slides from the nature drawing"></div>
          <div class="nature-caption drawing-caption"><a href="${firstPost}" target="_blank" rel="noopener noreferrer">Original post <span aria-hidden="true">↗</span></a></div>
        </article>
        <div class="drawing-groups"></div>
      </div>
      <p class="gallery-hint">Hover or focus to preview · Select an image to view larger</p>
    </div>
    <div class="artwork-viewer" hidden>
      <div class="viewer-backdrop" data-viewer-close></div>
      <section class="viewer-dialog" role="dialog" aria-modal="true" aria-label="Artwork viewer">
        <button class="viewer-close" type="button" aria-label="Close artwork viewer"><svg class="viewer-close-icon" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4 4 8 8M12 4l-8 8" /></svg></button>
        <button class="viewer-arrow viewer-previous" type="button" aria-label="Previous drawing">←</button>
        <figure class="viewer-figure"><img class="viewer-image" alt=""><figcaption class="viewer-caption">Selected drawing</figcaption></figure>
        <button class="viewer-arrow viewer-next" type="button" aria-label="Next drawing">→</button>
        <p class="viewer-count" aria-live="polite"></p>
      </section>
    </div>`;
  const artworkViewer = sketchbookRoot.querySelector('.artwork-viewer');
  document.body.append(artworkViewer);

  const nature = sketchbookRoot.querySelector('.nature-artwork');
  const natureButton = sketchbookRoot.querySelector('.nature-feature');
  const natureImage = sketchbookRoot.querySelector('.nature-feature-image');
  const detailShelf = sketchbookRoot.querySelector('.nature-details');
  const groupsRoot = sketchbookRoot.querySelector('.drawing-groups');
  const allDrawings = [];
  let natureSlide = 0;
  let viewerItems = [];
  let viewerLabel = 'Drawing';

  detailShelf.innerHTML = slides.map((slide, index) => index === 0 ? '' : `
    <button class="nature-detail" type="button" data-slide="${index}" aria-label="Open nature drawing slide ${index + 1} of ${slides.length} in the image viewer">
      <img src="${slide.src}" alt="${slide.alt}" loading="lazy" decoding="async">
    </button>`).join('');

  drawings.forEach(art => {
      const index = allDrawings.length;
      allDrawings.push(art);
      const card = document.createElement('article');
      card.className = 'drawing-card';
      card.dataset.drawing = String(index);
      card.innerHTML = `
        <button class="drawing-image-button" type="button" aria-label="Open selected drawing ${index + 1} in image viewer">
          <img src="${art.src}" alt="${art.alt}" loading="lazy" decoding="async">
        </button>
        <div class="drawing-caption"><a href="${art.post}" target="_blank" rel="noopener noreferrer">Original post ↗</a></div>`;
      groupsRoot.append(card);
  });

  const viewer = artworkViewer;
  const viewerImage = viewer.querySelector('.viewer-image');
  const viewerCount = viewer.querySelector('.viewer-count');
  const viewerClose = viewer.querySelector('.viewer-close');
  function clearHover() {
    clearTimeout(hoverTimer);
    hoverTimer = null;
  }
  function setNatureSlide(index) {
    natureSlide = (index + slides.length) % slides.length;
    const slide = slides[natureSlide];
    natureImage.alt = slide.alt;
    if (natureImage.getAttribute('src') !== slide.src) {
      clearTimeout(slideChangeTimer);
      if (reduceMotion.matches) {
        natureImage.src = slide.src;
        natureImage.classList.remove('is-changing');
      } else {
        natureImage.classList.add('is-changing');
        slideChangeTimer = setTimeout(() => {
          natureImage.src = slide.src;
          requestAnimationFrame(() => natureImage.classList.remove('is-changing'));
        }, 90);
      }
    }
    detailShelf.querySelectorAll('.nature-detail').forEach(button => {
      const selected = Number(button.dataset.slide) === natureSlide;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  }
  function updateViewer() {
    const art = viewerItems[viewerIndex];
    viewerImage.src = art.src;
    viewerImage.alt = art.alt;
    viewerCount.textContent = `${viewerLabel} ${viewerIndex + 1} of ${viewerItems.length}`;
  }
  function openViewer(items, index, label, trigger) {
    viewerItems = items;
    viewerIndex = index;
    viewerLabel = label;
    returnFocus = trigger;
    updateViewer();
    viewer.hidden = false;
    document.body.classList.add('viewer-open');
    viewerClose.focus();
  }
  function closeViewer() {
    viewer.hidden = true;
    document.body.classList.remove('viewer-open');
    returnFocus?.focus();
  }
  function stepViewer(direction) {
    viewerIndex = (viewerIndex + direction + viewerItems.length) % viewerItems.length;
    updateViewer();
  }

  function scheduleNatureSlide(index) {
    clearHover();
    hoverTimer = setTimeout(() => {
      if (nature.matches(':hover')) setNatureSlide(index);
    }, 250);
  }
  natureButton.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'touch' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) scheduleNatureSlide(0);
  });
  natureButton.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
  natureButton.addEventListener('focus', () => setNatureSlide(0));
  natureButton.addEventListener('click', () => openViewer(slides, natureSlide, 'Nature drawing slide', natureButton));
  detailShelf.querySelectorAll('.nature-detail').forEach(button => {
    const index = Number(button.dataset.slide);
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch' && window.matchMedia('(hover: hover) and (pointer: fine)').matches) scheduleNatureSlide(index);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('focus', () => { clearHover(); setNatureSlide(index); });
    button.addEventListener('click', () => openViewer(slides, index, 'Nature drawing slide', button));
  });
  document.querySelectorAll('.drawing-card').forEach(card => {
    const imageButton = card.querySelector('.drawing-image-button');
    let cardHoverTimer = null;
    imageButton.addEventListener('pointerenter', event => {
      if (event.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      clearTimeout(cardHoverTimer);
      cardHoverTimer = setTimeout(() => {
        if (imageButton.matches(':hover')) card.classList.add('is-hover-ready');
      }, 250);
    });
    imageButton.addEventListener('pointerleave', () => {
      clearTimeout(cardHoverTimer);
      cardHoverTimer = setTimeout(() => card.classList.remove('is-hover-ready'), 150);
    });
    imageButton.addEventListener('focus', () => { clearTimeout(cardHoverTimer); card.classList.add('is-hover-ready'); });
    imageButton.addEventListener('blur', () => card.classList.remove('is-hover-ready'));
    imageButton.addEventListener('click', () => openViewer(allDrawings, Number(card.dataset.drawing), 'Drawing', imageButton));
  });
  viewerClose.addEventListener('click', closeViewer);
  viewer.querySelector('[data-viewer-close]').addEventListener('click', closeViewer);
  viewer.querySelector('.viewer-previous').addEventListener('click', () => stepViewer(-1));
  viewer.querySelector('.viewer-next').addEventListener('click', () => stepViewer(1));
  viewer.querySelector('.viewer-dialog').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); stepViewer(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); stepViewer(1); }
    if (event.key === 'Tab') {
      const controls = [...viewer.querySelectorAll('button:not([disabled])')];
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    }
  });
  viewer.addEventListener('click', event => { if (event.target === viewer) closeViewer(); });
  window.addEventListener('keydown', event => {
    if (viewer.hidden) return;
    if (event.key === 'Escape') { event.preventDefault(); closeViewer(); }
  });
  let touchStartX = null;
  viewer.querySelector('.viewer-dialog').addEventListener('touchstart', event => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
  viewer.querySelector('.viewer-dialog').addEventListener('touchend', event => {
    if (touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 48) stepViewer(delta < 0 ? 1 : -1);
    touchStartX = null;
  }, { passive: true });
  reduceMotion.addEventListener?.('change', () => { if (reduceMotion.matches) clearHover(); });
}
const projectList = document.querySelector('#project-list');
const projects = window.portfolioContent?.projects ?? [];
if (projects.length) {
  projectList.innerHTML = projects.map((project, index) => `
    <article class="project-row">
      <span class="project-index">0${index + 1}</span>
      <div class="project-main"><h3>${project.name}</h3><p>${project.description}</p><div class="project-tags">${(project.tools ?? []).map(tool => `<span>${tool}</span>`).join('')}</div></div>
      <div class="project-links">${project.live ? `<a href="${project.live}" target="_blank" rel="noopener noreferrer">Live site ↗</a>` : ''}${project.source ? `<a href="${project.source}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}</div>
    </article>`).join('');
} else {
  projectList.innerHTML = `
    <article class="project-empty">
      <div class="project-empty-art" aria-hidden="true"><span class="art-label">PROJECT NOTES</span><strong>Open<br>space<span>.</span></strong><span class="art-rule"></span><span class="art-footer">IDEAS → PRACTICE</span></div>
      <div class="project-empty-copy"><p class="note-index">A PLACE FOR SELECTED WORK</p><h3>Room for the right idea.</h3><p>No projects are featured here yet. When there’s one ready to share, its context, contribution, tools, and links can live here.</p><a href="https://github.com/shakibofski" target="_blank" rel="noopener noreferrer">Visit my GitHub profile <span aria-hidden="true">↗</span></a></div>
    </article>`;
}
const visitedCountries = window.portfolioContent?.visitedCountries ?? [];
document.querySelector('#visited-count').textContent = `${visitedCountries.length} ${visitedCountries.length === 1 ? 'place' : 'places'}`;
const mapFrame = document.querySelector('.world-map-frame');
const mapSvg = document.querySelector('.world-map');
const mapHoverLabel = document.querySelector('#map-hover-label');
const mapHoverName = document.querySelector('#map-hover-name');
const placeList = document.querySelector('#map-place-list');
let activePlace = null;
let activeMode = null;
let ignorePointeroverUntil = 0;
const projectPoint = ({ lon, lat }) => ({
  x: 30 + ((lon + 180) / 360) * 940,
  y: 24 + ((85 - Math.max(-60, Math.min(85, lat))) / 145) * 420
});
const nameForCountry = countryName => visitedCountries.find(item => (item.mapCountry ?? item.name) === countryName);
const placeForTarget = target => {
  const country = target?.closest?.('.map-land .visited-country');
  return country ? nameForCountry(country.dataset.country) : null;
};
const countryPaths = [...document.querySelectorAll('.map-land .visited-country')];
countryPaths.forEach(country => {
  const place = nameForCountry(country.dataset.country);
  if (!place) return;
  country.setAttribute('tabindex', '0');
  country.setAttribute('role', 'button');
  country.setAttribute('aria-label', `Show ${place.name} on the map`);
  country.setAttribute('aria-pressed', 'false');
});
function setMapZoom(place) {
  const { x, y } = projectPoint(place);
  const width = mapSvg.clientWidth || 1000;
  const height = mapSvg.clientHeight || 500;
  const scale = window.matchMedia('(max-width: 480px)').matches ? 1.42
    : window.matchMedia('(max-width: 760px)').matches ? 1.62 : 1.82;
  const pointX = x * width / 1000;
  const pointY = y * height / 500;
  const moveX = width / 2 - pointX * scale;
  const moveY = height / 2 - pointY * scale;
  mapSvg.style.transform = `matrix(${scale}, 0, 0, ${scale}, ${moveX}, ${moveY})`;
  mapSvg.classList.add('is-zoomed');
}
function showPlace(name, mode = 'pointer') {
  const place = visitedCountries.find(item => item.name === name);
  if (!place) return;
  activePlace = name;
  activeMode = mode;
  mapHoverName.textContent = place.name;
  mapHoverLabel.hidden = false;
  setMapZoom(place);
  countryPaths.forEach(country => {
    const selected = nameForCountry(country.dataset.country)?.name === name;
    country.classList.toggle('is-active', selected);
    country.setAttribute('aria-pressed', String(selected && mode === 'selected'));
  });
  placeList.querySelectorAll('.map-place').forEach(button => {
    const selected = button.dataset.place === name;
    button.classList.toggle('is-active', selected);
    button.setAttribute('aria-pressed', String(selected && mode === 'selected'));
  });
  ignorePointeroverUntil = performance.now() + 420;
}
function resetMap() {
  activePlace = null;
  activeMode = null;
  mapSvg.style.transform = 'matrix(1, 0, 0, 1, 0, 0)';
  mapSvg.classList.remove('is-zoomed');
  mapHoverLabel.hidden = true;
  countryPaths.forEach(country => {
    country.classList.remove('is-active');
    country.setAttribute('aria-pressed', 'false');
  });
  placeList.querySelectorAll('.map-place').forEach(button => {
    button.classList.remove('is-active');
    button.setAttribute('aria-pressed', 'false');
  });
}
function toggleSelectedPlace(name) {
  if (activeMode === 'selected' && activePlace === name) resetMap();
  else showPlace(name, 'selected');
}
mapSvg.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch' || activeMode === 'focus' || activeMode === 'selected') return;
  if (performance.now() < ignorePointeroverUntil) return;
  const place = placeForTarget(event.target);
  if (place && place.name !== activePlace) showPlace(place.name, 'pointer');
});
mapSvg.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || activeMode !== 'pointer' || performance.now() < ignorePointeroverUntil) return;
  const place = placeForTarget(event.target);
  if (place && place.name !== activePlace) showPlace(place.name, 'pointer');
});
mapSvg.addEventListener('click', event => {
  const targetPlace = placeForTarget(event.target);
  // The hover zoom can move the SVG beneath the pointer before click fires.
  const place = activeMode === 'pointer' && activePlace ? { name: activePlace } : targetPlace;
  if (place) toggleSelectedPlace(place.name);
  else if (activeMode === 'selected') resetMap();
});
mapSvg.addEventListener('focusin', event => {
  const place = placeForTarget(event.target);
  if (place) showPlace(place.name, 'focus');
});
mapSvg.addEventListener('keydown', event => {
  const place = placeForTarget(event.target);
  if (place && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    toggleSelectedPlace(place.name);
  } else if (event.key === 'Escape') {
    resetMap();
  }
});
mapFrame.addEventListener('pointerleave', () => {
  if (activeMode === 'pointer') resetMap();
});
mapFrame.addEventListener('focusout', event => {
  if (!mapFrame.contains(event.relatedTarget) && activeMode === 'focus') resetMap();
});
mapFrame.addEventListener('keydown', event => {
  if (event.key === 'Escape') resetMap();
});
const sortedPlaces = [...visitedCountries].sort((a, b) => a.name.localeCompare(b.name));
placeList.innerHTML = sortedPlaces.map(({ name }) => `
  <li><button class="map-place" type="button" data-place="${name}" aria-pressed="false">${name}</button></li>`).join('');
placeList.addEventListener('pointerover', event => {
  if (event.pointerType === 'touch' || activeMode === 'focus' || activeMode === 'selected') return;
  const button = event.target.closest('[data-place]');
  if (button && button.dataset.place !== activePlace) showPlace(button.dataset.place, 'pointer');
});
placeList.addEventListener('focusin', event => {
  const button = event.target.closest('[data-place]');
  if (button) showPlace(button.dataset.place, 'focus');
});
placeList.addEventListener('click', event => {
  const button = event.target.closest('[data-place]');
  if (button) toggleSelectedPlace(button.dataset.place);
});
document.querySelector('#year').textContent = new Date().getFullYear();
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#site-nav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('is-open', !open);
});
nav.addEventListener('click', event => {
  if (event.target.closest('a')) {
    menuToggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }
});
// Let each section arrive gently without changing how anchor navigation behaves.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('motion-ready');
  const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); revealObserver.unobserve(entry.target); }
  // Large sections often fill more than a viewport, so a ratio threshold can
  // leave them hidden forever on smaller screens. Reveal as soon as any part enters.
  }), { threshold: 0, rootMargin: '0px 0px -2% 0px' });
  document.querySelectorAll('main > section').forEach(section => { section.classList.add('scroll-reveal'); revealObserver.observe(section); });
}
