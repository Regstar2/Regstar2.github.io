const skeletonDialog = document.querySelector('[data-skeleton-dialog]');
const skeletonOpenButton = document.querySelector('[data-skeleton-open]');
const skeletonCloseButton = document.querySelector('[data-skeleton-close]');

if (skeletonDialog && skeletonOpenButton && skeletonCloseButton) {
  skeletonOpenButton.addEventListener('click', () => {
    if (!skeletonDialog.open) {
      skeletonDialog.showModal();
    }
  });

  skeletonCloseButton.addEventListener('click', () => {
    skeletonDialog.close();
  });

  skeletonDialog.addEventListener('click', (event) => {
    const bounds = skeletonDialog.getBoundingClientRect();
    const clickedOutside =
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom;

    if (clickedOutside) {
      skeletonDialog.close();
    }
  });
}

const menuToggle = document.querySelector('[data-menu-toggle]');
const siteHeader = menuToggle?.closest('.site-header');
const siteNav = document.querySelector('[data-menu]');

if (menuToggle && siteHeader && siteNav) {
  const isRussian = document.documentElement.lang.toLowerCase().startsWith('ru');
  const openLabel = isRussian ? 'Открыть навигацию' : 'Open navigation';
  const closeLabel = isRussian ? 'Закрыть навигацию' : 'Close navigation';

  const setMenuOpen = (open) => {
    siteHeader.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? closeLabel : openLabel);
  };

  menuToggle.addEventListener('click', () => {
    setMenuOpen(!siteHeader.classList.contains('menu-open'));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  document.addEventListener('click', (event) => {
    if (!siteHeader.contains(event.target)) {
      setMenuOpen(false);
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && siteHeader.classList.contains('menu-open')) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) {
      setMenuOpen(false);
    }
  });
}

const root = document.documentElement;
const russian = root.lang === 'ru';
const themeButton = document.querySelector('[data-theme]');
function updateThemeLabel() {
  const dark = root.dataset.rsTheme === 'dark';
  const label = dark
    ? (russian ? 'Включить светлую тему' : 'Switch to light theme')
    : (russian ? 'Включить тёмную тему' : 'Switch to dark theme');
  themeButton.title = label;
  themeButton.setAttribute('aria-label', label);
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--rs-background');
}
if (themeButton) {
  updateThemeLabel();
  themeButton.addEventListener('click', () => {
    root.dataset.rsTheme = root.dataset.rsTheme === 'dark' ? 'light' : 'dark';
    updateThemeLabel();
    try { localStorage.setItem('regstar-theme', root.dataset.rsTheme); } catch { /* Optional */ }
  });
}

const search = document.querySelector('.search input');
if (search) {
  const filters = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-groups]')];
  const count = document.querySelector('.count');
  const status = document.querySelector('[role="status"]');
  const empty = document.querySelector('.empty');
  const collections = document.querySelectorAll('.collection');
  const metricNote = document.querySelector('.metric-note');
  const language = document.querySelector('.langs a');
  const alternate = language.pathname;
  const normalize = value => value.toLowerCase().replace(/ё/g, 'е').replace(/[-_]/g, ' ');
  const index = cards.map(card => normalize([card.dataset.slug, ...Array.from(card.querySelectorAll('h3, .version, p, .tags span'), node => node.textContent)].join(' ')));
  const params = new URLSearchParams(location.search);
  let group = filters.find(btn => btn.dataset.filter === params.get('group'))?.dataset.filter || 'all';
  search.value = (params.get('q') || '').slice(0, search.maxLength);

  function filterProjects() {
    const terms = normalize(search.value).trim().split(/\s+/);
    let matches = 0;
    cards.forEach((card, i) => {
      const inGroup = group === 'all' || card.dataset.groups.split(' ').includes(group);
      card.hidden = !inGroup || !terms.every(term => index[i].includes(term));
      if (!card.hidden) matches++;
    });
    filters.forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.filter === group)));
    collections.forEach(section => {
      section.hidden = !section.querySelector('[data-slug]:not([hidden])');
    });
    metricNote.hidden = matches === 0;
    count.textContent = matches;
    status.textContent = (russian ? 'Найдено проектов · ' : 'Matching projects · ') + matches;
    empty.hidden = matches !== 0;

    const url = new URL(location.href);
    if (group === 'all') url.searchParams.delete('group');
    else url.searchParams.set('group', group);
    if (search.value) url.searchParams.set('q', search.value);
    else url.searchParams.delete('q');
    language.href = alternate + url.search + (group !== 'all' || search.value ? '#projects' : location.hash);
    if (url.href !== location.href) history.replaceState(null, '', url);
  }

  search.addEventListener('input', filterProjects);
  filters.forEach(btn => btn.addEventListener('click', () => {
    group = btn.dataset.filter;
    filterProjects();
  }));
  document.querySelector('[data-clear]').addEventListener('click', () => {
    group = 'all';
    search.value = '';
    filterProjects();
    search.focus();
  });
  window.addEventListener('pageshow', filterProjects);
  filterProjects();
}

function showPackages() {
  document.querySelectorAll('#release .package details').forEach(list => list.open = true);
}

document.querySelector('.versions[href="#release"]')?.addEventListener('click', showPackages);
function expandTarget() {
  if (location.hash === '#release') showPackages();
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
window.addEventListener('hashchange', expandTarget);
expandTarget();
