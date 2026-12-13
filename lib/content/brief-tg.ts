import type { BriefCopy } from '@/lib/content/brief';

/** The request form in Tajik: the Russian copy with every visible word translated. */
export function tajik(base: BriefCopy): BriefCopy {
  return {
    ...base,
    projectType: {
      question: 'Чӣ сохтан мехоҳед?',
      hint: 'Як вариантро интихоб кунед. Агар ҳоло намедонед, кӯмак мекунам.',
    },
    options: Object.fromEntries(
      Object.entries({
        Сайт: 'Сомона',
        'Landing Page': 'Лендинг',
        'Корпоративный сайт': 'Сомонаи ширкат',
        'Интернет-магазин': 'Мағозаи онлайн',
        'Web-приложение': 'Веб-барнома',
        'Telegram-бот': 'Боти Telegram',
        'Не знаю': 'Ҳоло намедонам',
        'CRM-система': 'CRM',
        'Android-приложение': 'Android',
        'iOS-приложение': 'iOS',
      }).map(([k, label]) => [k, { label }]),
    ),
    details: { question: 'Дар бораи лоиҳа', hint: 'Кӯтоҳ нависед ё ин қадамро гузаред.' },
    fields: {
      details: { label: 'Чӣ кор кардан лозим аст?', placeholder: 'Масалан, қабули фармоиш дар сомона' },
      questions: { label: 'Саволҳои шумо', placeholder: 'Чиро фаҳмидан мехоҳед?' },
    },
    priority: { question: 'Чӣ муҳимтар аст?', hint: 'Як вариантро интихоб кунед.' },
    priorities: {
      Скорость: { label: 'Суръат', note: 'Зудтар оғоз кардан' },
      Качество: { label: 'Сифат', note: 'Ба ҷузъиёт диққат додан' },
      Цена: { label: 'Нарх', note: 'Дар доираи буҷет мондан' },
    },
    budget: { question: 'Буҷетатон чанд аст?', hint: 'Маблағи тахминиро интихоб кунед.' },
    budgets: {
      'до 3 000 сомони': { label: 'То 3 000 сомонӣ' },
      '3 000–7 000 сомони': { label: '3 000–7 000 сомонӣ' },
      '7 000–15 000 сомони': { label: '7 000–15 000 сомонӣ' },
      'Пока не знаю': { label: 'Ҳоло намедонам' },
    },
    reply: { question: 'Чӣ тавр бо шумо тамос гирам?', hint: 'Дар давоми рӯз худам ҷавоб медиҳам.' },
    name: { ...base.name, label: 'Номи шумо', placeholder: 'Ном' },
    contact: { ...base.contact, label: 'Роҳи тамос' },
    methods: { ...base.methods, Email: { label: 'Почта', placeholder: 'name@gmail.com' } },
    errors: {
      ...base.errors,
      required: 'Тамосро нависед',
      short: 'Ном кӯтоҳ аст',
      phone: 'Рақамро санҷед',
      email: 'Почтаро санҷед',
      type: 'Навъро интихоб кунед',
      priority: 'Як вариантро интихоб кунед',
      budget: 'Буҷетро интихоб кунед',
      name: 'Номро нависед',
      method: 'Роҳи тамосро интихоб кунед',
      check: 'Ҷавобро санҷед',
      failed: 'Фиристода нашуд. Боз санҷед.',
      offline: 'Интернетро санҷед.',
    },
    next: 'Давом',
    back: 'Бозгашт',
    send: 'Фиристодан',
    sending: 'Мефиристам…',
    of: 'аз',
    note: 'Бо фиристодани дархост, шумо ба тамос дар бораи ин лоиҳа розӣ мешавед.',
    done: { ...base.done, title: 'Дархост қабул шуд', personal: 'Дар давоми рӯз бо шумо тамос мегирам.' },
  };
}
