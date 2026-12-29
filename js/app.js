const searchInput = document.querySelector('#prompt-search');
const categoryButtons = [...document.querySelectorAll('[data-category-filter]')];
const cards = [...document.querySelectorAll('.prompt-card')];
const groups = [...document.querySelectorAll('.prompt-group')];
let activeCategory = 'all';

const plural = (count, word) => `${word}${count === 1 ? '' : 's'}`;
const normalize = (value) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// O espaço antes de cada palavra faz a busca casar só com o começo dela.
const searchTexts = new Map(cards.map((card) => [card, ` ${normalize(card.dataset.search)}`]));

const ignoredWords = new Set(
  'a o as os e de da do das dos em no na nos nas para por com um uma como fazer quero preciso modelo prompt prompts'.split(' '),
);

// Tira o fim que muda no plural e no verbo: "petições" e "petição", "revisar" e "revisão".
const stem = (word) => {
  const short = word.replace(/(oes|ao|r|s)$/, '');
  return short.length >= 4 ? short : word;
};

function searchTerms() {
  const words = normalize(searchInput.value).split(' ').filter(Boolean);
  const useful = words.filter((word) => !ignoredWords.has(word));
  return (useful.length ? useful : words).map((word) => ` ${stem(word)}`);
}

const matches = (text, terms) => terms.every((term) => text.includes(term));

function matchingCards() {
  const terms = searchTerms();
  const found = cards.filter((card) => matches(searchTexts.get(card), terms));
  if (found.length) return new Set(found);
  // Sem prompt com essas palavras, vale o nome do tema: "marketing", por exemplo.
  return new Set(
    cards.filter((card) => {
      const theme = card.closest('.prompt-group').querySelector('h3').textContent;
      return matches(`${searchTexts.get(card)} ${normalize(theme)}`, terms);
    }),
  );
}

function applyFilters() {
  const matched = matchingCards();
  const found = { all: 0 };
  let visible = 0;

  for (const group of groups) {
    const theme = group.dataset.group;
    const inTheme = activeCategory === 'all' || theme === activeCategory;
    found[theme] = 0;
    for (const card of group.querySelectorAll('.prompt-card')) {
      const match = matched.has(card);
      if (match) found[theme] += 1;
      card.hidden = !(match && inTheme);
    }
    found.all += found[theme];
    group.hidden = !inTheme || found[theme] === 0;
    if (inTheme) visible += found[theme];
  }

  // A contagem ao lado de cada tema acompanha a busca.
  for (const button of categoryButtons) {
    button.querySelector('[data-theme-count]').textContent = found[button.dataset.categoryFilter];
  }
  document.querySelector('#results-count').textContent =
    `${visible} ${plural(visible, 'prompt')} ${plural(visible, 'encontrado')}`;
  document.querySelector('#empty-state').hidden = visible !== 0;
}

function selectCategory(category) {
  activeCategory = category;
  for (const button of categoryButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.categoryFilter === category));
  }
}

searchInput.addEventListener('input', () => {
  // A busca vale para todos os temas.
  if (activeCategory !== 'all') {
    selectCategory('all');
    document.querySelector('.themes').scrollLeft = 0;
  }
  applyFilters();
});

for (const button of categoryButtons) {
  button.addEventListener('click', () => {
    selectCategory(button.dataset.categoryFilter);
    applyFilters();
    // Quem já desceu na lista volta ao começo dela.
    const list = document.querySelector('#lista');
    if (list.getBoundingClientRect().top < 0) list.scrollIntoView();
  });
}

let lastStatus;

for (const button of document.querySelectorAll('[data-copy-prompt]')) {
  const card = button.closest('.prompt-card');
  const label = button.querySelector('[data-copy-label]');
  const status = card.querySelector('.copy-status');
  let timer;

  button.addEventListener('click', async () => {
    const text = card.querySelector('.prompt-text');
    const pre = text.querySelector('pre');
    if (lastStatus && lastStatus !== status) lastStatus.textContent = '';
    lastStatus = status;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      status.textContent = 'Copiado. Agora cole na sua IA e troque cada [preencher].';
      label.textContent = 'Copiado';
      button.classList.add('copied');
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = 'Copiar';
        button.classList.remove('copied');
      }, 4000);
    } catch {
      card.querySelector('details').open = true;
      text.open = true;
      getSelection().selectAllChildren(pre);
      status.textContent = 'O navegador não deixou copiar. O texto acima já está selecionado: copie por ele.';
    }
  });
}

function openPromptFromHash() {
  const card = document.getElementById(location.hash.slice(1))?.closest('.prompt-card');
  if (!card) return;
  if (card.hidden) {
    searchInput.value = '';
    selectCategory('all');
    applyFilters();
  }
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
// A abertura também é observada: nela, nenhum item fica sublinhado.
document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
