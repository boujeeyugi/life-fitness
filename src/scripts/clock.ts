// Day of week (0 = Sunday) and minutes since midnight in Chișinău, whatever the visitor's own timezone.
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Chisinau', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function chisinauNow() {
  const p = Object.fromEntries(fmt.formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { day: wd.indexOf(p.weekday), minutes: Number(p.hour) * 60 + Number(p.minute) };
}
export const toMinutes = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
