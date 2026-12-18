for (const menu of document.querySelectorAll('nav.ag-menu .ag-menu-details')) {
  const button = menu.querySelector('summary');
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      button.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  matchMedia('(max-width:700px)').addEventListener('change', () => { menu.open = false; });
}
