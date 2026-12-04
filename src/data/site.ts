// Global facts about the gym. Edit here; every page reads from this file.
export const site = {
  name: 'Life Fitness',
  url: 'https://lifefitness.md',
  // Telegram bot username without "@". Booking links go to https://t.me/{telegramBot}?start={param}
  telegramBot: 'lifefitness_md_bot',
  // Placeholder until the owner confirms the real bot. While false, the handle is shown as "de completat".
  telegramBotConfirmed: false,
  phone: '060 044 448',
  phoneHref: '+37360044448',
  email: 'life.fitness.new@gmail.com',
  street: { ro: 'str. Albișoara 82/8', ru: 'ул. Албишоара 82/8' },
  city: { ro: 'Chișinău', ru: 'Кишинёв' },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Albi%C8%99oara%2082%2F8%2C%20Chi%C8%99in%C4%83u',
  instagram: 'https://www.instagram.com/lifefitness_md/',
  instagramHandle: '@lifefitness_md',
  // Unknown for now. Leave null and the site shows a visible "to be completed" placeholder.
  hours: null as null | { ro: string; ru: string },
  // Shows the "DEMO / v1" ribbon. Set to false for the real launch.
  demo: false,
  timezone: 'Europe/Chisinau',
  // Assumed class length, used only for the "now" marker in the schedule.
  classMinutes: 60,
  machineTypes: 20,
} as const;
