// Fills every [data-next] element with the next class of its lane, looking up to a week ahead (Fri night → Tue).
import { chisinauNow, toMinutes } from './clock';

type NextSlot = [day: number, time: string, name: string];

export function fillNext() {
  const now = chisinauNow();
  document.querySelectorAll<HTMLElement>('[data-next]').forEach((el) => {
    const slots: NextSlot[] = JSON.parse(el.dataset.next || '[]');
    const names = (el.dataset.days || '').split(',');
    for (let ahead = 0; ahead < 7; ahead++) {
      const day = (now.day + ahead) % 7;
      const hit = slots.filter(([d, t]) => d === day && (ahead > 0 || toMinutes(t) > now.minutes))
        .sort((a, b) => toMinutes(a[1]) - toMinutes(b[1]))[0];
      if (!hit) continue;
      const when = ahead === 0 ? el.dataset.today : ahead === 1 ? el.dataset.tomorrow : names[day];
      el.textContent = `${el.dataset.label}: ${when} ${hit[1]} · ${hit[2]}`;
      return;
    }
    // Nothing in the week: keeps the server fallback ("see the schedule").
  });
}
