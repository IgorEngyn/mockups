for (const menu of document.querySelectorAll('.store-menu')) {
  const groups = [...menu.querySelectorAll('details')];
  for (const group of groups) group.addEventListener('toggle', () => {
    if (group.open) for (const other of groups) if (other !== group) other.open = false;
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) for (const group of groups) group.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const active = groups.find(group => group.open);
    if (!active) return;
    active.open = false;
    if (active.contains(document.activeElement)) active.querySelector('summary').focus();
  });
}
