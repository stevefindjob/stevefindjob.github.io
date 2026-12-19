(() => {
  const section = document.getElementById('research');
  const filters = section.querySelector('.research-filters');
  const options = filters.querySelectorAll('button');
  const records = section.querySelectorAll('[data-kind]');
  const status = section.querySelector('.research-status');

  for (const option of options) {
    option.addEventListener('click', () => {
      const key = option.dataset.show;
      let shown = 0;
      for (const button of options) button.setAttribute('aria-pressed', String(button === option));
      for (const item of records) {
        item.hidden = key !== 'all' && !item.dataset.kind.split(' ').includes(key);
        if (!item.hidden) shown++;
      }
      status.textContent = shown + (shown === 1 ? ' result' : ' results') + ' shown.';
    });
  }
  filters.hidden = false;
})();
