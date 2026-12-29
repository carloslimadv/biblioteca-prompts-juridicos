const searchInput = document.querySelector('#prompt-search');
const categoryButtons = [...document.querySelectorAll('[data-category-filter]')];
const cards = [...document.querySelectorAll('.prompt-card')];
const groups = [...document.querySelectorAll('.prompt-group')];
let activeCategory = 'all';

const plural = (count, word) => `${word}${count === 1 ? '' : 's'}`;
const normalize = (value) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const searchTexts = new Map(cards.map((card) => [card, normalize(card.dataset.search)]));

function applyFilters() {
  const query = normalize(searchInput.value).trim();
  let visible = 0;

  for (const group of groups) {
    const inCategory = activeCategory === 'all' || group.dataset.group === activeCategory;
    let shown = 0;
    for (const card of group.querySelectorAll('.prompt-card')) {
      card.hidden = !inCategory || !searchTexts.get(card).includes(query);
      if (!card.hidden) shown += 1;
    }
    group.hidden = shown === 0;
    group.querySelector('[data-group-count]').textContent = `${shown} ${plural(shown, 'prompt')}`;
    visible += shown;
  }

  document.querySelector('#results-count').textContent =
    `${visible} ${plural(visible, 'prompt')} ${plural(visible, 'encontrado')}`;
  document.querySelector('#empty-state').hidden = visible !== 0;
}

searchInput.addEventListener('input', applyFilters);

for (const button of categoryButtons) {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.categoryFilter;
    categoryButtons.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
    applyFilters();
  });
}

for (const button of document.querySelectorAll('[data-copy-prompt]')) {
  const label = button.textContent;
  let timer;

  button.addEventListener('click', async () => {
    const text = button.closest('.prompt-body').querySelector('.prompt-text');
    try {
      await navigator.clipboard.writeText(text.querySelector('pre').textContent);
      button.textContent = 'Copiado';
    } catch {
      text.open = true;
      button.textContent = 'Copie o texto abaixo';
    }
    button.classList.add('copied');
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.textContent = label;
      button.classList.remove('copied');
    }, 1600);
  });
}

function openPromptFromHash() {
  const card = document.getElementById(location.hash.slice(1))?.closest('.prompt-card');
  if (!card) return;
  card.querySelector('details').open = true;
  card.scrollIntoView({ block: 'start' });
}

openPromptFromHash();
window.addEventListener('hashchange', openPromptFromHash);

// Sublinha no menu a seção que está na tela.
const navLinks = [...document.querySelectorAll('.nav a')];
const observer = new IntersectionObserver(
  (entries) => {
    const current = entries.find((entry) => entry.isIntersecting);
    if (!current) return;
    for (const link of navLinks) {
      if (link.hash === `#${current.target.id}`) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
  },
  // Faixa estreita no terço superior: só uma seção a ocupa por vez.
  { rootMargin: '-30% 0px -69% 0px' },
);
navLinks.forEach((link) => observer.observe(document.querySelector(link.hash)));
