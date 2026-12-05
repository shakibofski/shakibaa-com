// Render projects from content.js and provide a keyboard-friendly mobile menu.
const projectList = document.querySelector('#project-list');
const projects = window.portfolioContent?.projects ?? [];
if (projects.length) {
  projectList.innerHTML = projects.map((project, index) => `
    <article class="project-row">
      <span class="project-index">0${index + 1}</span>
      <div class="project-main"><h3>${project.name}</h3><p>${project.description}</p><div class="project-tags">${(project.tools ?? []).map(tool => `<span>${tool}</span>`).join('')}</div></div>
      <div class="project-links">${project.live ? `<a href="${project.live}" target="_blank" rel="noopener noreferrer">Live site ↗</a>` : ''}${project.source ? `<a href="${project.source}" target="_blank" rel="noopener noreferrer">Source ↗</a>` : ''}</div>
    </article>`).join('');
  document.querySelector('.section-footnote').hidden = true;
}
const visitedCountries = window.portfolioContent?.visitedCountries ?? [];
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
