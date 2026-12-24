// Site-wide behaviour: theme, mobile menu, booking sheet. Everything works as plain links without JS.
declare global {
  interface Window { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void }
}

// Theme
const root = document.documentElement;
const isDark = () => root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
const syncThemeColor = () => {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = isDark() ? '#121614' : '#f6f7f4';
};
document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((b) => {
  b.setAttribute('aria-pressed', String(isDark()));
  b.addEventListener('click', () => {
    const next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch {}
    b.setAttribute('aria-pressed', String(next === 'dark'));
    syncThemeColor();
  });
});

// Mobile menu
const menuBtn = document.querySelector<HTMLButtonElement>('[data-menu]');
const nav = document.getElementById('main-nav');
if (menuBtn && nav) {
  const header = document.querySelector<HTMLElement>('.site-header');
  // The overlay starts exactly where the header ends, whatever sits above it (safe area, ribbon) and however far it scrolled.
  const place = () => { if (header) document.documentElement.style.setProperty('--menu-top', `${header.getBoundingClientRect().bottom}px`); };
  if (header) new ResizeObserver(place).observe(header);
  addEventListener('resize', place);
  addEventListener('scroll', () => { if (document.body.classList.contains('menu-open')) place(); }, { passive: true });
  let lockY = 0;
  const set = (open: boolean) => {
    const body = document.body;
    if (open === body.classList.contains('menu-open')) return;
    if (open) { place(); lockY = scrollY; body.style.top = `${-lockY}px`; }
    menuBtn.setAttribute('aria-expanded', String(open));
    body.classList.toggle('menu-open', open);
    // Put the page back where it was before an in-page link (if any) takes over.
    if (!open) { body.style.top = ''; scrollTo({ top: lockY, behavior: 'instant' }); }
  };
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    set(open);
    // Start keyboard and screen-reader users inside the menu they just opened.
    if (open) nav.querySelector<HTMLAnchorElement>('a')?.focus({ preventScroll: true });
  });
  nav.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) set(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { set(false); menuBtn.focus({ preventScroll: true }); } });
}

// Booking sheet
const sheet = document.getElementById('booking') as HTMLDialogElement | null;
if (sheet && typeof sheet.showModal === 'function') {
  const $ = <T extends Element>(s: string) => sheet.querySelector<T>(s)!;
  const title = $<HTMLElement>('[data-sheet-title]');
  const kind = $<HTMLElement>('[data-sheet-kind]');
  const facts = $<HTMLDListElement>('[data-sheet-facts]');
  const pick = $<HTMLFieldSetElement>('[data-sheet-pick]');
  const go = $<HTMLAnchorElement>('[data-sheet-go]');
  const picks = [...sheet.querySelectorAll<HTMLButtonElement>('[data-pick]')];

  // `href` is the Telegram chat with this choice's message already typed.
  const setParam = (param: string, href: string) => {
    go.setAttribute('href', href);
    go.dataset.param = param;
    picks.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.pick === param)));
  };
  picks.forEach((p) => p.addEventListener('click', () => setParam(p.dataset.pick!, p.dataset.href!)));

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[data-book]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const type = a.dataset.book!;
    const param = a.dataset.param!;
    sheet.className = `sheet ${a.dataset.dir ?? ''}`.trim();
    kind.textContent = type === 'trial' ? '' : a.dataset.kind ?? sheet.dataset.tClass ?? '';
    kind.hidden = type === 'trial';
    title.textContent = type === 'trial' ? sheet.dataset.tTrial! : a.dataset.title ?? '';
    const rows = a.dataset.facts ? a.dataset.facts.split('|').map((r) => r.split('=')) : [];
    facts.replaceChildren(...rows.map(([k, v]) => {
      const d = document.createElement('div');
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      d.append(dt, dd);
      return d;
    }));
    facts.hidden = rows.length === 0;
    pick.hidden = type !== 'trial';
    setParam(param, a.getAttribute('href')!);
    sheet.showModal();
    (type === 'trial' ? sheet.querySelector<HTMLButtonElement>('[aria-pressed="true"]') ?? go : go).focus();
  });

  // Close on backdrop click
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });

  go.addEventListener('click', () => {
    const param = go.dataset.param;
    window.gtag?.('event', 'booking_click', { param });
    window.fbq?.('trackCustom', 'booking_click', { param });
    setTimeout(() => sheet.close(), 300);
  });

  sheet.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const label = b.querySelector('span')!;
    const was = label.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy!); label.textContent = b.dataset.copied!; setTimeout(() => (label.textContent = was), 1800); }
    // Clipboard blocked (permissions, insecure context): select the number so it can be copied by hand.
    catch { const n = sheet.querySelector('.sheet-phone'); if (n) getSelection()?.selectAllChildren(n); }
  }));
}
// Mobile bar: shown once the page's own CTAs have scrolled out of view, so it never doubles them.
const bar = document.querySelector<HTMLElement>('[data-mobile-bar]');
const anchor = document.querySelector('[data-bar-anchor]');
if (bar && anchor && 'IntersectionObserver' in window) {
  new IntersectionObserver(([e]) => bar.classList.toggle('is-tucked', e.isIntersecting || e.boundingClientRect.top > 0)).observe(anchor);
}
export {};
