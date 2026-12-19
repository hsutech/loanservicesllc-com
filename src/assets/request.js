// The LendingBuddies embed is parser-inserted inside .form-wrap, without an iframe.
(() => {
  const page = new URL(location.href);
  const zip = page.searchParams.get('zip');
  if (!/^[0-9]{5}$/.test(zip ?? '')) return;
  const click = ['x_clickid','clickid','ClickID'].map(k => page.searchParams.get(k)?.trim()).find(Boolean);
  // Only provide the expected fields to the third-party form.
  page.search = '';
  page.hash = '';
  page.searchParams.set('zip',zip);
  page.searchParams.set('subid','loanservicesllc');
  if (click && click.length <= 256) page.searchParams.set('x_clickid',click);
  history.replaceState(history.state,'',page);

  const get = id => document.getElementById(id);
  get('ls-entry').hidden = true;
  get('ls-provider').hidden = false;
  const loading = get('ls-loading');
  const error = get('ls-error');
  get('ls-retry').onclick = () => location.reload();
  const fail = () => {
    loading.hidden = true;
    error.hidden = false;
  };
  const timer = setTimeout(fail,18000);
  const ready = () => {
    if (!document.querySelector('.form-wrap :is(input:not([type=hidden]),select,button,textarea,iframe,[role=button])')) return;
    clearTimeout(timer);
    loading.hidden = error.hidden = true;
    observer.disconnect();
  };
  const observer = new MutationObserver(ready);
  observer.observe(document.querySelector('.form-wrap'),{childList:true,subtree:true});
  document.addEventListener('error', event => {
    if (event.target.id === 'ls-zero') {clearTimeout(timer); fail()}
  },true);
  // Constant trusted embed only. No values from the page URL enter the HTML.
  document.write('<script id="ls-zero" src="https://cdn101.zeroparallel.com/form/run.php?p=B6BF579C21C142E280EEB573FA1D1CDD"><\/script>');
})();
