// Fills every [data-next] element with the next class of its lane: today if one is still ahead, else tomorrow.
import { chisinauNow, toMinutes } from './clock';

type NextSlot = [day: number, time: string, name: string];

export function fillNext() {
  const now = chisinauNow();
  const tomorrow = (now.day + 1) % 7;
  document.querySelectorAll<HTMLElement>('[data-next]').forEach((el) => {
    const slots: NextSlot[] = JSON.parse(el.dataset.next || '[]');
    const today = slots.find(([d, t]) => d === now.day && toMinutes(t) > now.minutes);
    const hit = today ?? slots.find(([d]) => d === tomorrow);
    if (!hit) return; // keeps the server fallback ("see the schedule")
    const when = today ? el.dataset.today : el.dataset.tomorrow;
    el.textContent = `${el.dataset.label}: ${when} ${hit[1]} · ${hit[2]}`;
  });
}
