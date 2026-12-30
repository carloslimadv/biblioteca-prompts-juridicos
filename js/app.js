export const normalize = (value) =>
  value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

const ignoredWords = new Set(
  'a o as os e de da do das dos em no na nos nas para por com um uma como fazer quero preciso modelo prompt prompts'.split(' '),
);

// Tira o fim que muda no plural e no verbo: "petições" e "petição", "revisar" e "revisão".
export const stem = (word) => {
  const short = word.replace(/(oes|ao|r|s)$/, '');
  return short.length >= 4 ? short : word;
};

export function searchTerms(query) {
  const words = normalize(query).split(' ').filter(Boolean);
  const useful = words.filter((word) => !ignoredWords.has(word));
  return (useful.length ? useful : words).map((word) => ` ${stem(word)}`);
}

export const matches = (text, terms) => terms.every((term) => text.includes(term));

const plural = (count, word) => `${word}${count === 1 ? '' : 's'}`;

function init() {
  const searchInput = document.querySelector('#prompt-search');
  const resultsCount = document.querySelector('#results-count');
  const emptyState = document.querySelector('#empty-state');
  const themesEl = document.querySelector('.themes');
  const listEl = document.querySelector('#lista');

  const themeButtons = [...themesEl.querySelectorAll('[data-category-filter]')].map((el) => ({
    el,
    id: el.dataset.categoryFilter,
    countEl: el.querySelector('[data-theme-count]'),
  }));

  const groupData = [...document.querySelectorAll('.prompt-group')].map((el) => {
    const themeText = normalize(el.querySelector('h3').textContent);
    const cards = [...el.querySelectorAll('.prompt-card')].map((card) => ({
      el: card,
      text: card.dataset.search,
      fullText: `${card.dataset.search} ${themeText}`,
    }));
    return { el, id: el.dataset.group, cards };
  });

  const allCards = groupData.flatMap((group) => group.cards);
  let activeCategory = 'all';

  function matchingCards() {
    const terms = searchTerms(searchInput.value);
    if (!terms.length) return null;
    const found = allCards.filter((card) => matches(card.text, terms));
    if (found.length) return new Set(found);
    // Sem prompt com essas palavras, vale o nome do tema: "marketing", por exemplo.
    return new Set(allCards.filter((card) => matches(card.fullText, terms)));
  }

  function applyFilters() {
    const matched = matchingCards();
    const found = { all: 0 };
    let visible = 0;

    for (const group of groupData) {
      const inTheme = activeCategory === 'all' || group.id === activeCategory;
      let count = 0;
      for (const card of group.cards) {
        const match = !matched || matched.has(card);
        if (match) count += 1;
        card.el.hidden = !(match && inTheme);
      }
      found[group.id] = count;
      found.all += count;
      group.el.hidden = !inTheme || count === 0;
      if (inTheme) visible += count;
    }

    // A contagem ao lado de cada tema acompanha a busca.
    for (const button of themeButtons) {
      const count = found[button.id];
      button.countEl.textContent = count;
      button.el.disabled = button.id !== 'all' && count === 0;
    }
    resultsCount.textContent = `${visible} ${plural(visible, 'prompt')} ${plural(visible, 'encontrado')}`;
    emptyState.hidden = visible !== 0;
  }

  function selectCategory(category) {
    activeCategory = category;
    for (const button of themeButtons) {
      button.el.setAttribute('aria-pressed', String(button.id === category));
    }
  }

  searchInput.addEventListener('input', () => {
    // A busca vale para todos os temas.
    if (activeCategory !== 'all') {
      selectCategory('all');
      themesEl.scrollLeft = 0;
    }
    applyFilters();
  });

  searchInput.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && searchInput.value) {
      searchInput.value = '';
      applyFilters();
    }
  });

  themesEl.addEventListener('click', (event) => {
    const button = event.target.closest('[data-category-filter]');
    if (!button || button.disabled) return;
    selectCategory(button.dataset.categoryFilter);
    applyFilters();
    // Quem já desceu na lista volta ao começo dela.
    if (listEl.getBoundingClientRect().top < 0) listEl.scrollIntoView();
  });

  let lastStatus;
  const copyTimers = new WeakMap();

  listEl.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy-prompt]');
    if (!button) return;
    const card = button.closest('.prompt-card');
    const label = button.querySelector('[data-copy-label]');
    const status = card.querySelector('.copy-status');
    const text = card.querySelector('.prompt-text');
    const pre = text.querySelector('pre');

    if (lastStatus && lastStatus !== status) lastStatus.textContent = '';
    lastStatus = status;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      status.textContent = 'Copiado. Agora cole na sua IA e troque cada [preencher].';
      label.textContent = 'Copiado';
      button.classList.add('copied');
      clearTimeout(copyTimers.get(button));
      copyTimers.set(
        button,
        setTimeout(() => {
          label.textContent = 'Copiar';
          button.classList.remove('copied');
        }, 4000),
      );
    } catch {
      card.querySelector('details').open = true;
      text.open = true;
      getSelection().selectAllChildren(pre);
      status.textContent = 'O navegador não deixou copiar. O texto acima já está selecionado: copie por ele.';
    }
  });

  function openPromptFromHash() {
    if (!location.hash) return;
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      id = location.hash.slice(1);
    }
    const card = document.getElementById(id)?.closest('.prompt-card');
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
}

if (typeof document !== 'undefined') init();
