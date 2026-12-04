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
const mapSvg = document.querySelector('.world-map');
const mapHoverLabel = document.querySelector('#map-hover-label');
const mapHoverName = document.querySelector('#map-hover-name');
const countrySlug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const projectPoint = ({ lon, lat }) => ({
  x: 30 + ((lon + 180) / 360) * 940,
  y: 24 + ((85 - Math.max(-60, Math.min(85, lat))) / 145) * 420
});
const nameForCountry = countryName => visitedCountries.find(item => (item.mapCountry ?? item.name) === countryName);
document.querySelectorAll('.map-land .visited-country').forEach(country => {
  const place = nameForCountry(country.dataset.country);
  if (!place) return;
  country.setAttribute('tabindex', '0');
  country.setAttribute('role', 'button');
  country.setAttribute('aria-label', `Zoom in on ${place.name}`);
});
function showPlace(name) {
  const place = visitedCountries.find(item => item.name === name);
  if (!place) return;
  const { x, y } = projectPoint(place);
  mapSvg.style.transformOrigin = `${x / 10}% ${y / 5}%`;
  mapSvg.classList.add('is-zoomed');
  mapHoverName.textContent = place.name;
  mapHoverLabel.hidden = false;
  document.querySelectorAll('.map-land .visited-country').forEach(country => {
    country.classList.toggle('is-active', nameForCountry(country.dataset.country)?.name === name);
  });
  document.querySelectorAll('.map-place').forEach(button => {
    button.classList.toggle('is-active', button.dataset.place === name);
  });
}
function resetMap() {
  mapSvg.classList.remove('is-zoomed');
  mapHoverLabel.hidden = true;
  document.querySelectorAll('.map-land .visited-country.is-active').forEach(country => country.classList.remove('is-active'));
  document.querySelectorAll('.map-place.is-active').forEach(button => button.classList.remove('is-active'));
}
mapSvg.addEventListener('pointerover', event => {
  if (mapSvg.classList.contains('is-zoomed')) return;
  const country = event.target.closest?.('.map-land .visited-country');
  const place = country && nameForCountry(country.dataset.country);
  if (place) showPlace(place.name);
});
mapSvg.addEventListener('pointerleave', resetMap);
mapSvg.addEventListener('focusin', event => {
  const country = event.target.closest?.('.map-land .visited-country');
  const place = country && nameForCountry(country.dataset.country);
  if (place) showPlace(place.name);
});
mapSvg.addEventListener('focusout', event => {
  if (!mapSvg.contains(event.relatedTarget)) resetMap();
});
const placeList = document.querySelector('#map-place-list');
const sortedPlaces = [...visitedCountries].sort((a, b) => a.name.localeCompare(b.name));
placeList.innerHTML = sortedPlaces.map(({ name }) => `
  <li><button class="map-place" type="button" data-place="${name}">${name}</button></li>`).join('');
placeList.addEventListener('pointerover', event => showPlace(event.target.closest('[data-place]')?.dataset.place));
placeList.addEventListener('pointerout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) resetMap();
});
placeList.addEventListener('focusin', event => showPlace(event.target.closest('[data-place]')?.dataset.place));
placeList.addEventListener('focusout', event => {
  if (!event.currentTarget.contains(event.relatedTarget)) resetMap();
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
