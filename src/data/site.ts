// Global facts about the gym. Edit here; every page reads from this file.
export const site = {
  name: 'Life Fitness',
  url: 'https://lifefitness.md',
  // Telegram bot username without "@". Booking links go to https://t.me/{telegramBot}?start={param}
  telegramBot: 'lifefitness_md_bot',
  // Placeholder until the owner confirms the real bot. While false, the handle is shown as "de completat".
  telegramBotConfirmed: false,
  phone: '+373 600 44 448',
  phoneHref: '+37360044448',
  email: 'life.fitness.new@gmail.com',
  // Unknown in v1. Leave null and the site shows a visible "to be completed" placeholder.
  address: null as null | { ro: string; ru: string },
  hours: null as null | { ro: string; ru: string },
  // Shows the "DEMO / v1" ribbon. Set to false for the real launch.
  demo: false,
  timezone: 'Europe/Chisinau',
  // Assumed class length, used only for the "now" marker in the schedule.
  classMinutes: 60,
  machineTypes: 20,
} as const;
