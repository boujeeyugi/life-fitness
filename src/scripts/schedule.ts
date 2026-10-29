// Schedule behaviour: day tabs (roving focus, opens on today), one-at-a-time direction filter, Now / Next / past markers.
import { chisinauNow } from './clock';
import { site } from '../data/site';

const CLASS_MINUTES = site.classMinutes;

export function initSchedule() {
  const ctrl = document.querySelector<HTMLElement>('[data-schedule]');
  if (!ctrl) return;
  const tabs = [...ctrl.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const chips = [...ctrl.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const panel = (d: string) => document.getElementById(`day-${d}`)!;
  let filter = 'all';

  const applyFilter = () => {
    tabs.forEach((tab) => {
      const p = panel(tab.dataset.day!);
      const rows = [...p.querySelectorAll<HTMLElement>('.sched-row')];
      let shown = 0;
      rows.forEach((r) => {
        const on = filter === 'all' || r.dataset.group === filter;
        r.hidden = !on;
        if (on) shown++;
      });
      const empty = p.querySelector<HTMLElement>('[data-empty]');
      if (empty) empty.hidden = rows.length === 0 || shown > 0;
    });
  };

  const select = (tab: HTMLButtonElement, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panel(t.dataset.day!).hidden = !on;
    });
    if (focus) tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (e.key === 'Home') select(tabs[0], true);
      else if (e.key === 'End') select(tabs[tabs.length - 1], true);
      else if (step) select(tabs[(i + step + tabs.length) % tabs.length], true);
      else return;
      e.preventDefault();
    });
  });

  chips.forEach((chip) => chip.addEventListener('click', () => {
    filter = chip.dataset.filter!;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    applyFilter();
  }));

  document.querySelectorAll<HTMLButtonElement>('[data-goto-day]').forEach((b) =>
    b.addEventListener('click', () => {
      const tab = tabs.find((t) => t.dataset.day === b.dataset.gotoDay);
      if (tab) select(tab, true);
    }));

  // Today: open its tab once, then refresh the markers every minute.
  const mark = () => {
    const now = chisinauNow();
    tabs.forEach((t) => {
      const small = t.querySelector('small');
      const isToday = t.dataset.day === String(now.day);
      small?.classList.toggle('today', isToday);
      if (isToday) t.setAttribute('aria-current', 'date');
      else t.removeAttribute('aria-current');
    });
    document.querySelectorAll<HTMLElement>('.day-panel').forEach((p) => {
      const today = p.dataset.day === String(now.day);
      let nextFound = false;
      p.querySelectorAll<HTMLElement>('.sched-row').forEach((r) => {
        const start = Number(r.dataset.start);
        const past = today && start + CLASS_MINUTES <= now.minutes;
        const live = today && start <= now.minutes && !past;
        const next = today && !nextFound && start > now.minutes;
        if (next) nextFound = true;
        r.classList.toggle('is-past', past);
        r.classList.toggle('is-now', live);
        r.classList.toggle('is-next', next);
        const label = r.querySelector<HTMLElement>('[data-state-text]');
        if (label) label.textContent = live ? ctrl.dataset.tNow! : next ? ctrl.dataset.tNext! : past ? ctrl.dataset.tPast! : '';
      });
    });
    return now;
  };
  const now = mark();
  const todayTab = tabs.find((t) => t.dataset.day === String(now.day));
  if (todayTab) select(todayTab);
  setInterval(mark, 60_000);
}
