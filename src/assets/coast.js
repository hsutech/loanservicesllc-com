(() => {
  const menu = document.querySelector('#ls-menu');
  const nav = document.querySelector('#ls-nav');
  const toggle = open => {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('ls-visible',open);
  };
  menu.onclick = () => toggle(menu.getAttribute('aria-expanded') !== 'true');
  document.addEventListener('click', e => {if (!menu.contains(e.target)) toggle(false)});
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('ls-visible')) {
      toggle(false); menu.focus();
    }
  });

  const query = new URL(location.href).searchParams;
  const click = ['x_clickid','clickid','ClickID'].map(key => query.get(key)?.trim()).find(Boolean);
  if (!click || click.length > 256) return;
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const target = new URL(link.href);
    if (target.origin !== location.origin) continue;
    target.searchParams.set('x_clickid',click);
    link.href = target.href;
  }
  for(const form of document.querySelectorAll('form[data-zip]')) {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'x_clickid';
    input.value = click;
    form.append(input);
  }
})();
