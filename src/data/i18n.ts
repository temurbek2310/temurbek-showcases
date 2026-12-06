export const languages = ["uz", "ru", "en"] as const;
export type Language = (typeof languages)[number];
export type Localized = Record<Language, string>;

export const defaultLanguage: Language = "uz";

const uz = {
  nav: { projects: "Loyihalar", contact: "Bog‘lanish", language: "Til" },
  hero: {
    eyebrow: "Shahrisabz · demo saytlar katalogi",
    title: "Mahalliy bizneslar uchun tez va chiroyli saytlar",
    subtitle:
      "Mehmonxona, restoran va xizmatlar uchun uch tilli saytlar. Tayyor namunalarni ochib, o‘zingiz sinab ko‘ring.",
    primary: "Loyihalarni ko‘rish",
    secondary: "Telegram’da yozish",
  },
  sphere: {
    ariaLabel: "Interaktiv 3D loyihalar sferasi",
    dragHint: "Aylantirish uchun torting",
  },
  stats: { label: "Raqamlarda", live: "jonli sayt", lighthouse: "Lighthouse mobil bali", hours: "soatda tayyor demo" },
  projects: { title: "Loyihalar", count: "ta loyiha", empty: "Bu filtrlarga mos loyiha hozircha yo‘q.", reset: "Filtrlarni tozalash" },
  filters: { category: "Kategoriya", status: "Holat", all: "Hammasi" },
  categories: { hotel: "Mehmonxona", restaurant: "Restoran", service: "Xizmat" },
  statuses: { live: "Jonli", building: "Jarayonda" },
  card: { open: "Saytni ochish", newTab: "yangi oynada ochiladi", soon: "Tez orada", screenshot: "sayti skrinshoti" },
  cta: {
    title: "Biznesingiz uchun ham shunday sayt kerakmi?",
    text: "Telegram’da biznesingiz nomini yozing, qolganini birga kelishamiz.",
    button: "Telegram’ga o‘tish",
  },
  footer: { note: "Katalogdagi saytlar demo namunalardir va bizneslarning rasmiy saytlari emas." },
};

export type Messages = typeof uz;

const ru: Messages = {
  nav: { projects: "Проекты", contact: "Связаться", language: "Язык" },
  hero: {
    eyebrow: "Шахрисабз · каталог демо-сайтов",
    title: "Быстрые и красивые сайты для местного бизнеса",
    subtitle:
      "Сайты на трёх языках для гостиниц, ресторанов и сервисов. Откройте готовые примеры и попробуйте сами.",
    primary: "Смотреть проекты",
    secondary: "Написать в Telegram",
  },
  sphere: {
    ariaLabel: "Интерактивная 3D-сфера проектов",
    dragHint: "Потяните для вращения",
  },
  stats: { label: "В цифрах", live: "работающих сайта", lighthouse: "балл Lighthouse (mobile)", hours: "часов на готовое демо" },
  projects: { title: "Проекты", count: "проектов", empty: "По этим фильтрам проектов пока нет.", reset: "Сбросить фильтры" },
  filters: { category: "Категория", status: "Статус", all: "Все" },
  categories: { hotel: "Гостиница", restaurant: "Ресторан", service: "Сервис" },
  statuses: { live: "Работает", building: "В разработке" },
  card: { open: "Открыть сайт", newTab: "откроется в новой вкладке", soon: "Скоро", screenshot: "— скриншот сайта" },
  cta: {
    title: "Нужен такой же сайт для вашего бизнеса?",
    text: "Напишите название вашего бизнеса в Telegram, остальное обсудим вместе.",
    button: "Перейти в Telegram",
  },
  footer: { note: "Сайты в каталоге — демонстрационные примеры, а не официальные сайты компаний." },
};

const en: Messages = {
  nav: { projects: "Projects", contact: "Contact", language: "Language" },
  hero: {
    eyebrow: "Shahrisabz · demo site catalogue",
    title: "Fast, good-looking websites for local businesses",
    subtitle: "Three-language websites for hotels, restaurants and services. Open the finished examples and try them.",
    primary: "See the projects",
    secondary: "Message on Telegram",
  },
  sphere: {
    ariaLabel: "Interactive 3D project sphere",
    dragHint: "Drag to rotate",
  },
  stats: { label: "In numbers", live: "live sites", lighthouse: "Lighthouse mobile score", hours: "hours to a working demo" },
  projects: { title: "Projects", count: "projects", empty: "No project matches these filters yet.", reset: "Clear filters" },
  filters: { category: "Category", status: "Status", all: "All" },
  categories: { hotel: "Hotel", restaurant: "Restaurant", service: "Service" },
  statuses: { live: "Live", building: "Building" },
  card: { open: "Open site", newTab: "opens in a new tab", soon: "Coming soon", screenshot: "website screenshot" },
  cta: {
    title: "Need a website like this for your business?",
    text: "Send your business name on Telegram and we will work out the rest together.",
    button: "Open Telegram",
  },
  footer: { note: "The sites in this catalogue are demos, not the businesses’ official websites." },
};

export const messages: Record<Language, Messages> = { uz, ru, en };
