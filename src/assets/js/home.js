const searchInput = document.getElementById('tool-search');
const filterButtons = Array.from(document.querySelectorAll('[data-filter-cat]'));
const cards = Array.from(document.querySelectorAll('[data-tool-card]'));
const emptyMsg = document.getElementById('search-empty');

let activeCategory = 'all';

function applyFilters() {
  if (cards.length === 0) return;
  const query = (searchInput?.value || '').trim().toLowerCase();
  const terms = query ? query.split(/\s+/) : [];
  let visibleCount = 0;

  for (const card of cards) {
    const matchesCat = activeCategory === 'all' || card.dataset.category === activeCategory;
    const haystack = card.dataset.search || '';
    const matchesQuery = terms.every((term) => haystack.includes(term));
    const show = matchesCat && matchesQuery;
    card.hidden = !show;
    if (show) visibleCount += 1;
  }

  if (emptyMsg) {
    emptyMsg.hidden = visibleCount > 0;
  }
}

if (searchInput) {
  searchInput.addEventListener('input', applyFilters);
}

for (const btn of filterButtons) {
  btn.addEventListener('click', () => {
    activeCategory = btn.dataset.filterCat || 'all';
    for (const b of filterButtons) {
      const isSelected = b === btn;
      b.classList.toggle('is-active', isSelected);
      b.setAttribute('aria-pressed', String(isSelected));
    }
    applyFilters();
  });
}
