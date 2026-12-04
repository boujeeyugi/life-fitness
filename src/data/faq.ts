import type { L } from './directions';
import { plans } from './plans';
import { training } from './training';
import { serviceById } from './services';
import { formatMDL } from '../lib/data';

// Prices in the answers come from the price data.
const mdl = (n: number) => `${formatMDL(n)} MDL`;
const year = plans.find((p) => p.id === '12luni')!;
const [pt1, pt10] = ['1', '10'].map((id) => training.find((x) => x.id === id)!);

export const faq: { q: L; a: L }[] = [
  {
    q: { ro: 'Prima ședință chiar e gratuită?', ru: 'Первое занятие правда бесплатное?' },
    a: {
      ro: 'Da, 0 MDL. Alegi direcția sau o clasă din orar, scrii în Telegram și vii. Dacă nu știi ce ți se potrivește, alege „Încă nu știu” și te ajutăm să decizi.',
      ru: 'Да, 0 MDL. Выберите направление или занятие из расписания, напишите в Telegram и приходите. Если не знаете, что подойдёт, выберите «Пока не знаю», и мы поможем.',
    },
  },
  {
    q: { ro: 'Am nevoie de experiență?', ru: 'Нужен ли опыт?' },
    a: {
      ro: 'Nu. Antrenorul îți arată tehnica și adaptează exercițiile. Dacă vrei un început blând, Pilates, Yoga sau Healthy Back sunt bune pentru prima dată.',
      ru: 'Нет. Тренер покажет технику и подстроит упражнения. Для мягкого старта подойдут Пилатес, Йога или Здоровая спина.',
    },
  },
  {
    q: { ro: 'Ce iau cu mine?', ru: 'Что взять с собой?' },
    a: {
      ro: 'Haine comode, încălțăminte de sport curată, un prosop și o sticlă de apă.',
      ru: 'Удобную одежду, чистую спортивную обувь, полотенце и бутылку воды.',
    },
  },
  {
    q: { ro: 'Cum funcționează rezervarea prin Telegram?', ru: 'Как работает запись через Telegram?' },
    a: {
      ro: 'Apeși „Rezervă”, verifici ce ai ales și deschizi Telegram. Mesajul are deja clasa, ziua și ora. Îl trimiți, iar noi confirmăm. Preferi telefonul? Sună-ne.',
      ru: 'Нажмите «Записаться», проверьте выбор и откройте Telegram. В сообщении уже есть занятие, день и время. Отправьте его, и мы подтвердим. Удобнее по телефону? Позвоните.',
    },
  },
  {
    q: { ro: 'Ce include abonamentul?', ru: 'Что входит в абонемент?' },
    a: {
      ro: 'Cu un abonament nelimitat vii de câte ori vrei în perioada aleasă. Cu unul pe vizite ai un număr fix de intrări. Antrenamentele personale, masajul și solariul se achită separat.',
      ru: 'С безлимитным абонементом вы приходите сколько угодно раз за выбранный срок. С абонементом на посещения число визитов фиксировано. Персональные тренировки, массаж и солярий оплачиваются отдельно.',
    },
  },
  {
    q: { ro: 'Există prețuri pentru studenți și 70+?', ru: 'Есть ли цены для студентов и людей 70+?' },
    a: {
      ro: `Da, la abonamentele nelimitate. De exemplu, 12 luni costă ${mdl(year.priceReduced!)} în loc de ${mdl(year.price)}. Statutul se confirmă cu un document.`,
      ru: `Да, на безлимитные абонементы. Например, 12 месяцев стоят ${mdl(year.priceReduced!)} вместо ${mdl(year.price)}. Статус нужно подтвердить документом.`,
    },
  },
  {
    q: { ro: 'Cât costă un antrenament personal?', ru: 'Сколько стоит персональная тренировка?' },
    a: {
      ro: `O ședință de 60 de minute costă ${mdl(pt1.member)} dacă ai abonament activ și ${mdl(pt1.nonMember)} fără abonament. 10 ședințe costă ${mdl(pt10.member)}, respectiv ${mdl(pt10.nonMember)}.`,
      ru: `Занятие на 60 минут стоит ${mdl(pt1.member)} с действующим абонементом и ${mdl(pt1.nonMember)} без него. 10 занятий стоят ${mdl(pt10.member)} и ${mdl(pt10.nonMember)} соответственно.`,
    },
  },
  {
    q: { ro: 'Pot îngheța abonamentul?', ru: 'Можно ли заморозить абонемент?' },
    a: {
      ro: `Da, pentru 30 de zile. Costă ${mdl(serviceById.inghetare.price)}.`,
      ru: `Да, на 30 дней. Это стоит ${mdl(serviceById.inghetare.price)}.`,
    },
  },
  {
    q: { ro: 'Pot trece abonamentul pe altă persoană?', ru: 'Можно ли передать абонемент другому человеку?' },
    a: {
      ro: `Da. Transferul costă ${mdl(serviceById.transfer.price)}.`,
      ru: `Да. Переоформление стоит ${mdl(serviceById.transfer.price)}.`,
    },
  },
];
