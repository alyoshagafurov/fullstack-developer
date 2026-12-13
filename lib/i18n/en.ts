/*
 * Every word on the public site, in English.
 *
 * Written plain on purpose — the owner asked for words anyone gets on the
 * first read: who he is, what he builds, what it does for the client. No
 * "full-stack", no "solutions", no "synergy". Facts (prices, durations,
 * numbers, his bio) are his own; only the wording is new.
 *
 * ru.ts has exactly this shape. Change a sentence here, change it there too.
 * `{n}`-style placeholders are filled with `fill()` from lib/i18n.
 */

import type { BriefCopy } from '@/lib/content/brief';
import { PROJECTS, PROMISE } from '@/lib/content/site';

/** The request form in English. Values sent stay the Russian ones in lib/content/brief.ts. */
const briefEn: BriefCopy = {
  projectType: {
    question: 'What do you need?',
    hint: 'Pick the closest one. Not sure? Tap “Not sure” and I’ll help.',
  },
  options: {
    Сайт: { label: 'Website' },
    'Landing Page': { label: 'Landing page' },
    'Корпоративный сайт': { label: 'Company website' },
    'Интернет-магазин': { label: 'Online store' },
    'Web-приложение': { label: 'Web app' },
    'CRM-система': { label: 'CRM system' },
    Автоматизация: { label: 'Automation' },
    Редизайн: { label: 'Redesign' },
    'MVP стартапа': { label: 'Startup first version (MVP)' },
    'Android-приложение': { label: 'Android app' },
    'iOS-приложение': { label: 'iPhone app' },
    'Telegram-бот': { label: 'Telegram bot' },
    'Telegram Mini App': { label: 'Telegram Mini App' },
    'Поддержка и развитие': { label: 'Support and updates' },
    'Не знаю': { label: 'Not sure' },
  },
  details: {
    question: 'Tell me what you need',
    hint: 'In your own words, short is fine. Or skip it — we’ll talk it through.',
  },
  fields: {
    details: {
      label: 'What you need',
      placeholder: 'For example: a website for my coffee shop so people can order online',
    },
    questions: { label: 'Your questions', placeholder: 'Anything you’d like to ask' },
  },
  priority: {
    question: 'What matters most right now?',
    hint: 'Just one. It tells me where to start.',
  },
  priorities: {
    Скорость: { label: 'Speed', note: 'Launch as soon as possible' },
    Качество: { label: 'Quality', note: 'Something you’re proud to show' },
    Цена: { label: 'Price', note: 'Stay within budget' },
  },
  budget: {
    question: 'What’s your budget?',
    hint: 'Roughly — so I can suggest something that fits.',
  },
  budgets: {
    'до 3 000 сомони': { label: 'Under 3,000 somoni' },
    '3 000–7 000 сомони': { label: '3,000–7,000 somoni' },
    '7 000–15 000 сомони': { label: '7,000–15,000 somoni' },
    'Пока не знаю': { label: 'Not sure yet' },
  },
  reply: {
    question: 'Where should I reply?',
    hint: 'I reply personally, within a day.',
  },
  name: {
    question: 'What’s your name?',
    label: 'Your name',
    hint: 'Just your first name is fine.',
    placeholder: 'Alex',
  },
  contact: {
    question: 'Where should I reply?',
    label: 'Where to reply',
    hint: 'Pick what’s easiest for you and leave your contact.',
  },
  methods: {
    Telegram: { label: 'Telegram', placeholder: '@username' },
    WhatsApp: { label: 'WhatsApp', placeholder: '+1 555 000 0000' },
    Instagram: { label: 'Instagram', placeholder: '@username' },
    Email: { label: 'Email', placeholder: 'name@gmail.com' },
    Телефон: { label: 'Phone', placeholder: '+1 555 000 0000' },
  },
  lastProject: 'Latest project',
  promise: PROMISE.en.full,
  of: 'of',
  optional: 'optional',
  note: 'By sending this, you agree that I can contact you about your project.',
  errors: {
    name: 'What’s your name?',
    method: 'Pick where I should reply',
    required: 'Leave your contact',
    email: 'Looks like there’s a typo in the email',
    phone: 'Check the number — it’s too short',
    short: 'That’s too short for a username',
    type: 'Pick what you need',
    priority: 'Pick what matters most',
    budget: 'Pick a budget — “Not sure yet” is fine',
    check: 'Please check this answer',
    failed: 'Couldn’t send it. Please try again.',
    offline: 'Looks like you’re offline. Check your connection and try again.',
  },
  next: 'Next',
  back: 'Back',
  send: 'Send request',
  sending: 'Sending…',
  honeypot: 'Don’t fill this in',
  done: {
    title: 'Thank you! Your request is in.',
    message: 'I’m already on your project: I’ll read everything carefully and get back to you within a day.',
    prices: 'See prices',
    work: 'See my work',
    refLabel: 'Request number',
    codeLabel: 'Code for the bot',
    track: 'You can check the status with my Telegram bot',
    trackChat: 'The number is in your chat with the bot — news about the project will arrive there too.',
    ready: 'Done!',
    personal: 'I’ll read your request myself and write back today.',
    latest: 'Meanwhile, see my 3 latest projects',
    close: 'Close',
  },
};

export const en = {
  /**
   * What search engines and link previews read. The role and the city lead
   * the home page's title, because that is how people search — "web developer
   * Dushanbe"; the name closes it. "Website development in Dushanbe" is the
   * title of /dushanbe (lib/content/dushanbe.ts). Other pages say what they
   * are and leave those words alone: two pages after one query only take it
   * from each other. Descriptions stay under ~160 characters so
   * the snippet is not cut, and the promise comes first: it is what a link
   * preview in Telegram or WhatsApp shows.
   */
  meta: {
    siteTitle: 'Web developer in Dushanbe, Tajikistan | Alisher Gafurov',
    siteDescription: `${PROMISE.en.full} I’m Alisher Gafurov, a web developer in Dushanbe: websites, online stores and Telegram bots.`,
    titleTemplate: '%s | Alisher Gafurov',
    ogLocale: 'en_US',
    keywords: [
      'Alisher Gafurov',
      'aly gafurov',
      'web developer Dushanbe',
      'web developer Tajikistan',
      'website development Tajikistan',
      'freelance web developer',
      'online store development',
      'Telegram bot developer',
      'Алишер Гафуров',
    ],

    /** For the structured data: who he is, what the business is called, where he is. */
    jobTitles: ['Web developer', 'Programmer'] as string[],
    personDescription:
      'Web developer and programmer in Dushanbe, Tajikistan. I build websites, online stores, web apps and Telegram bots — on my own, from idea to launch.',
    businessName: 'aly — Alisher Gafurov',
    place: { city: 'Dushanbe', country: 'Tajikistan' },

    /** The start of a price, in a title or a snippet: "from 1,500 TJS". */
    priceFrom: 'from {amount} TJS',
    /** A service's title in search results. English titles carry no price: TJS means little abroad. */
    serviceTitle: '{title}',
    termLabel: 'Timeline',
    /** The four prices the /prices snippet names, as "landing page — from 1,500 TJS". */
    priceNames: {
      landing: 'landing page',
      sites: 'website',
      ecommerce: 'online store',
      'telegram-bots': 'Telegram bot',
    } as Record<string, string>,
    /**
     * Each service as a search result shows it: what it is and where, then a
     * one-line summary of what you get, taken from the service's own list.
     */
    services: {
      // "Website development in Dushanbe" is the query /dushanbe answers; this page is the service itself
      sites: {
        title: 'Custom website development',
        summary: 'A website built from scratch: design, phone version, forms and launch.',
      },
      landing: {
        title: 'Landing page development in Dushanbe',
        summary: 'One page that leads people to contact you: design, forms and analytics.',
      },
      corporate: {
        title: 'Company website development in Dushanbe',
        summary: 'Services, team, projects, contacts and an admin panel to edit it all yourself.',
      },
      ecommerce: {
        title: 'Online store development in Dushanbe',
        summary: 'Catalog, search, cart, checkout and an admin panel for your products.',
      },
      'web-apps': {
        title: 'Web app development in Dushanbe',
        summary: 'An online service with user accounts, roles and a database.',
      },
      crm: {
        title: 'Custom CRM development in Dushanbe',
        summary: 'Clients, requests, deals and tasks in one place — built around your business.',
      },
      automation: {
        title: 'Business automation in Dushanbe',
        summary: 'I take repeat manual work off your team and connect your tools.',
      },
      redesign: {
        title: 'Website redesign in Dushanbe',
        summary: 'A new design, a clearer structure and a phone version.',
      },
      mvp: {
        title: 'Startup MVP development',
        summary: 'A first working version of your product, to test the idea on real people.',
      },
      support: {
        title: 'Website support and updates',
        summary: 'Fixes, updates and new features after launch.',
      },
      android: {
        title: 'Android app development',
        summary: 'An Android app built from scratch, ready to publish.',
      },
      ios: {
        title: 'iPhone app development',
        summary: 'An app for iPhone and iPad, ready for the App Store.',
      },
      'telegram-bots': {
        title: 'Telegram bot development in Dushanbe',
        summary: 'A bot with menus, requests, notifications and a database.',
      },
      'telegram-mini-apps': {
        title: 'Telegram Mini App development in Dushanbe',
        summary: 'An app that opens right inside Telegram — nothing to download.',
      },
    } as Record<string, { title: string; summary: string }>,
  },

  person: {
    name: 'Alisher Gafurov',
    role: 'Web developer',
    location: 'Dushanbe, Tajikistan',
    photoAlt: 'Alisher Gafurov at work',
  },

  common: {
    whatsapp: 'WhatsApp',
    whatsappText: 'Hello! I would like to discuss a project.',
    skipToContent: 'Skip to content',
    getQuote: 'Discuss your project',
    seeWork: 'See my work',
    learnMore: 'Learn more',
    seeServices: 'See services',
    backHome: 'Back to home',
    /** Used inside a sentence: "I reply within a day." */
    replyWithin: 'I reply within a day.',
    responseTime: 'Within a day',
    hours: 'Mon–Sat, roughly 10:00–23:00, Dushanbe time (UTC+5).',
    legal: '© 2026 aly. All rights reserved.',
    priceOnRequest: 'By agreement',
    inRussianOnly: 'This description is in Russian for now.',
  },

  nav: {
    home: 'Home',
    work: 'Work',
    services: 'Services',
    prices: 'Prices',
    reviews: 'Reviews',
    about: 'About me',
    contacts: 'Contact',
    process: 'How it works',
    start: 'Discuss your project',
  },

  header: {
    home: 'aly — home',
    menu: 'Menu',
    close: 'Close',
    openMenu: 'Open the menu',
    closeMenu: 'Close the menu',
    sections: 'Site sections',
    language: 'Language',
    menuWrite: 'Write to me',
    menuNote: 'Dushanbe · UTC+5',
  },

  footer: {
    statement: 'Websites, stores, apps and bots for your business.',
    colophon: 'Alisher Gafurov · Алишер Гафуров · Web developer, Dushanbe, Tajikistan',
    work: 'Work',
    talk: 'Get in touch',
    contact: 'Contact',
  },

  hero: {
    eyebrow: 'Web developer · Dushanbe',
    lines: ['I build', 'websites', 'for business'],
    lede: 'Online stores, apps and Telegram bots too. I do it all myself — design, code and launch. You deal with one person from start to finish.',
    photoAlt: 'Alisher Gafurov, web developer',
  },

  /**
   * The home, in the order a careful client decides: the promise, the numbers,
   * three steps without risk, the work as before → after, who it is not for,
   * the reviews, and only then the prices.
   */
  showroom: {
    eyebrow: 'Alisher Gafurov · developer in Dushanbe',
    title: ['Clients are looking for you online.', 'What do they find?'],
    sub: 'I build websites, online stores and Telegram bots for businesses, from idea to launch.',
    cta: 'Discuss a project',
    /** Beside the main button: the promise, put first — the draft, then the payment. */
    ctaNote: [PROMISE.en.draft, PROMISE.en.payment] as string[],
    reelLink: 'See my work in 22 seconds',
    reel: {
      title: 'My work in 22 seconds',
      description: `${PROJECTS} projects. See ArusDomod, AutoShine and mimi in the video.`,
      demo: 'Try the FORMA catalog',
      calculator: 'Estimate missed inquiries',
      videoLabel: 'A short video of Alisher Gafurov’s projects',
      download: 'Open the video',
    },
    calculator: {
      title: 'How many inquiries went unanswered?',
      description: 'Estimate how many orders you might have received from a month of missed messages.',
      unanswered: 'Unanswered messages per month',
      conversion: 'Share of answered inquiries that become orders, %',
      averageCheck: 'Average order value, USD',
      calculate: 'Calculate',
      orders: 'Potential orders',
      revenue: 'Potential revenue, USD',
      note: 'An estimate based on the purchase rate for messages you usually answer.',
      contact: 'Discuss inquiries on WhatsApp',
    },
    /** Read out in place of the laptop and the phone on the first screen. */
    screens: 'Live client sites: ArusDomod on a laptop, mimi on a phone',
    specs: [
      { value: '2–3', label: 'days to a first draft' },
      { value: PROJECTS, label: 'projects' },
      { value: '3', label: 'languages: RU · EN · TJ' },
      // its own words: "50% / you pay only if…" would not read as English
      { value: '50%', label: 'paid only if you like the draft' },
    ],
    stepsTitle: 'How a project starts',
    steps: ['You tell me what you need', 'In 2–3 days I show you a draft', 'You pay 50% only if you like it'],
    workTitle: 'Case studies.',
    workSub: 'Real projects, running right now: what there was before, and what there is now.',
    /** While no project on the home has its «before → after» yet: the line promises only what the page shows. */
    workSubPlain: 'Websites and stores I built for businesses.',
    workAll: 'All projects',
    labels: { year: 'Year', before: 'Before', after: 'After' },
    openSite: 'Open the site',
    details: 'Details',
    kinds: {
      'arusdomod-shop': 'Wedding outfits store',
      'autoshine-store': 'Car care store',
      parfumeria: 'Perfume store',
      'python-academy': 'Platform for learning Python',
      tajshop: 'Clothing store',
    } as Record<string, string>,
    notForEyebrow: 'Who I’m not for',
    notForTitle: 'I’m not the cheapest.',
    notForLine: 'If you need a website for 300 somoni by tonight, I’m not for you.',
    notForAccent: 'If you need a website you won’t be embarrassed by — let’s talk.',
    notForMore: 'About me',
    notForAlt: 'Alisher Gafurov in black, a mirror selfie',
    stepsAlt: 'Alisher Gafurov on a phone call',
    /** The portrait at the end of nearly every page: who is in it, no keywords — the headings carry those. */
    avatarAlt: 'Alisher Gafurov',
    voicesTitle: 'Clients say.',
    voicesAll: 'All reviews',
    shotCaption: 'Chat screenshot',
    pricesTitle: 'Prices.',
    pricesAll: 'All prices',
    finalTitle: 'Not sure what you need — a website, a bot or a store?',
    finalSub: 'Describe the task in your own words — I’ll point you the right way, for free.',
    finalOr: 'Or write to me directly',
    prev: 'Previous review',
    next: 'Next review',
  },

  /** Prototype: the first screen and one project; the site takes the work's colour. */
  stage: {
    eyebrow: 'Alisher Gafurov — web developer, Dushanbe',
    title: ['Websites', 'that sell'],
    script: 'idea to launch — by me',
    note: `${PROJECTS} projects for clients in Tajikistan and abroad.`,
    cta: 'Discuss a project',
    ribbonHint: 'Hover a work — the site takes its colour',
    scrollHint: 'First project below',
    project: 'Project',
    desktop: 'Desktop',
    phone: 'Phone',
    inside: 'Scroll inside the screen',
    openSite: 'Open the site',
    howMade: 'How it was made',
  },

  landing: {
    devices: ['Phone', 'Desktop', 'TV'] as [string, string, string],
    heroTitle: 'Websites that sell',
    heroScript: 'for your business',
    heroCta: 'Discuss a project',
    heroAlt: 'Alisher Gafurov at his laptop',
    philosophyTitle: 'One person. The whole project.',
    philosophyHand: 'Alisher',
    philosophyNote: 'Idea, design, code, server and launch. Nothing is handed to “another guy” — you talk to the one who builds it.',
    collectionsTitle: 'What shall we build?',
    collectionsNote: 'Pick a direction. Not sure? Write on WhatsApp in your own words.',
    from: 'from',
    worksTitle: 'Selected work',
    worksNote: 'Real projects, built from scratch and running today.',
    worksAll: 'All projects',
    detailTitle: 'It’s all in the details',
    detailNote: 'A margin, a button, a motion, a load time. What separates an expensive product from a template.',
    craftTitle: 'How a product is made',
    craftHand: 'by hand',
    craftNote: 'From the first message to the launch. I write every line of code myself.',
    bespokeTitle: 'Made to measure',
    bespokeHand: 'not a template',
    bespokeNote: `${PROMISE.en.full} The rest when everything is done.`,
    bespokeDays: 'days to a first draft',
    bespokeCta: 'Get a price',
    storiesTitle: 'Clients say',
    storiesNote: 'Unedited reviews from people I built for.',
    storiesAll: 'All reviews',
    originTitle: 'From Dushanbe, for the world',
    originNote: 'Clients in Tajikistan and abroad — through Upwork, Kwork and directly. Russian, English, Tajik.',
    originClock: 'Now in Dushanbe',
    originOnline: 'online',
    originOffline: 'will reply in the morning',
    closeTitle: 'Your idea. My code.',
    closeNote: 'A request takes two minutes and commits you to nothing. I reply within a day.',
    closeForm: 'Discuss your project',
    prev: 'Previous review',
    next: 'Next review',
  },

  home: {
    manifesto: ['I build', 'websites', 'for', 'business'],
    badge: 'WRITE ON WHATSAPP · WRITE · ',
    lensHint: 'Move the cursor over the photo.',
    bento: {
      projects: 'projects done',
      clock: 'Now in Dushanbe',
      online: 'Online',
      offline: 'Will reply in the morning',
      prices: 'Prices',
      pricesFrom: 'from',
      pricesLine: 'a website, a bot or a store',
      whatsappTitle: 'Message on WhatsApp',
      worksLabel: 'Work',
      directionsHint: 'Tap a word — the request opens with it chosen.',
    },
    heroOffer: 'I build websites',
    heroRole: 'Full-stack developer · Dushanbe',
    walkHint: 'Scroll — you are walking down the hall',
    roomsTitle: 'Pick a room',
    glassTitle: 'Clients say',
    heroTitle: ['I build', 'websites'],
    heroScript: 'for your business',
    heroNote:
      'Online stores, Telegram bots and web apps too. Design, code and launch — all by me. You talk to one person from the first message to the launch.',
    heroLit: 'Now on show',
    workTitle: 'The work',
    workScript: 'from idea to launch',
    workNote: 'Real projects, built from scratch and running today. Drag or scroll through them; each one opens.',
    workAll: 'All projects',
    workOpen: 'Open',
    directionsTitle: 'What do you need?',
    directionsNote:
      'Pick one and the request opens with it already chosen. Not sure? Write on WhatsApp in your own words.',
    directionsFrom: 'from',
    directions: [
      { key: 'sites', word: 'Websites', script: 'and landing pages', type: 'Сайт', price: 'landing' },
      { key: 'stores', word: 'Stores', script: 'that sell online', type: 'Интернет-магазин', price: 'ecommerce' },
      { key: 'bots', word: 'Bots', script: 'Telegram & Mini Apps', type: 'Telegram-бот', price: 'telegram-bots' },
      { key: 'apps', word: 'Apps', script: 'web apps and CRM', type: 'Web-приложение', price: 'web-apps' },
    ],
    voicesTitle: 'Clients say',
    voicesNote: 'Unedited reviews from people I built for.',
    voicesAll: 'All reviews',
    personTitle: ['One person.', 'The whole project.'],
    personScript: 'Alisher',
    personNote:
      `Idea, design, code, server and launch. Nothing is handed to “another guy”. ${PROJECTS} projects for clients in Tajikistan and abroad, 3–4 years in the work.`,
    personMore: 'More about me',
    draftTitle: ['First draft', 'in 2–3 days'],
    draftScript: 'then we decide',
    draftNote:
      'You pay 50% only if you like the draft, the rest when everything is done. Three rounds of changes in the month after launch are included.',
    closeTitle: ['Got an idea?', 'Let’s build it.'],
    closeNote: 'A request takes two minutes and commits you to nothing. I reply within a day, Mon–Sat, Dushanbe time (UTC+5).',
  },

  marquee: [
    'Websites for your business',
    'From idea to launch',
    'No middlemen',
    'Clients all over the world',
  ],

  manifesto: {
    label: 'In short',
    statement:
      'You tell me what your business needs. I build it — a website, an online store, an app or a bot. It looks good, works on every phone, and your clients get it right away.',
    stats: [
      { value: PROJECTS, label: 'projects done' },
      { value: '10+', label: 'technologies I work with' },
    ],
  },

  vitrine: {
    aria: 'My work',
    caseLabel: 'My work',
    serviceLabel: 'What I build',
    previous: 'Previous',
    next: 'Next',
    allWork: 'All projects',
    viewProject: 'View project',
    tapToOpen: 'Tap the picture to open it',
  },

  about: {
    label: 'About me',
    difference:
      'I build the whole thing myself: idea, design, code, server and launch. Nothing gets handed off to “another guy”.',
    why: [
      'Because I don’t just do the task — I want to understand why your business needs it. I look at the project like an owner: what should change after launch, how the site will sell, and why people should trust it. That’s why I often suggest things clients didn’t even think of, but that really move the result.',
      'Because I build things that look more expensive than they cost, and I treat your project like my own business. I care about the result, not just handing over files.',
    ],
    more: 'More about me',
    facts: [
      { label: 'Experience', value: '3–4 years' },
      { label: 'Based in', value: 'Tajikistan' },
      { label: 'Clients', value: 'All over the world — Upwork, Kwork and direct' },
      { label: 'Team', value: 'Just me — you talk straight to the person doing the work' },
    ],
    origin:
      'It started with plain curiosity — I always liked figuring out how things work and whether I could build them myself. One day I made my first website and got hooked. At first it was just fun. Then I realised I wanted to build real things and turn ideas into products people actually use.',
    bio: 'I wasn’t always a developer. Before this I worked as a courier at Obi Dushanbe and as an English teacher at Faridun 3. My English is good and I talk with people from other countries all the time, so working with clients abroad is easy for me. I’ve been training MMA, grappling and BJJ for about four years — sport shaped my character and taught me discipline. Now I’m growing as a developer, building my own projects and always trying something new.',
    offDuty:
      'I read Haruki Murakami, train MMA and walk around Dushanbe at night listening to Cigarettes After Sex.',
    principle:
      'When people ask me to drop the price because “it’s simple, just add some pictures, make it cheaper” — I don’t like that, and I don’t drop the price anyway.',
    refuse: [
      'I don’t take jobs where a website is needed just “to have one” instead of as a tool that should change something. If the result after launch doesn’t matter to you, we’re not a match.',
      'I try not to take projects where everything was decided without me and all that’s needed is a pair of hands. I’m not a coder for hire — I want a say in what the product becomes.',
    ],
    clientsSay: [
      'They recommend me to others.',
      'They say they don’t get why I charge so little for this kind of work.',
    ],
    education: [
      'Second-year student at the Technical University of Tajikistan named after Academician Osimi.',
      'Learned web development mostly on my own, plus two years at IT-RUN: practice, real projects and constant learning.',
      'English — five years at Faridun 3, then kept improving by talking with people from other countries.',
      'MMA, grappling and BJJ — about four years of training.',
    ],
    languages: [
      { name: 'Russian', level: 'fluent' },
      { name: 'English', level: 'fluent' },
      { name: 'Tajik', level: 'fluent' },
    ],
    storyLabels: {
      learned: 'What I learned',
      languages: 'Languages',
      why: 'Why work with me',
      refuse: 'What I don’t take on',
      clients: 'What clients say',
    },
    spreads: [
      { title: 'At the laptop', when: 'August 2026', alt: 'Alisher Gafurov working on a laptop on the sofa' },
      { title: 'Fight gym', when: 'April 2026', alt: 'At the fight gym, next to the cage' },
      { title: 'Suit and city', when: 'April 2026', alt: 'In a suit on a terrace above the city' },
      { title: 'Bag and mirror', when: 'June 2026', alt: 'At the gym, reflected in a mirror next to a punching bag' },
      { title: 'Laptop and phone', when: 'August 2026', alt: 'At the laptop with a phone in hand' },
      { title: 'Park, flagpole', when: 'May 2026', alt: 'In a park next to a flagpole' },
      { title: 'Lobby', when: 'October 2025', alt: 'In a suit in a lobby' },
      { title: 'Mountains', when: '', alt: 'In the mountains above a green valley' },
      { title: 'Reflection', when: 'May 2026', alt: 'Reflection in a mirror' },
    ],
    /** The five photographs on the About page, keyed by their file in public/me, so the page's order cannot mislabel one. */
    photoAlts: {
      'blue-street': 'Alisher Gafurov at a laptop at an outdoor café table, a blue building and string lights behind him',
      evening: 'Alisher Gafurov in glasses at a café table with an open laptop, phones and a notebook of notes',
      records: 'Two people at a table in a dim café, vinyl records on the wall',
      'night-code': 'A laptop showing code on an outdoor café table at night, beside a notebook of handwritten notes and a phone',
      leather: 'Alisher Gafurov in a leather jacket and glasses looking at his phone, a laptop on the table beside him',
    },
  },

  reviews: {
    title: 'Reviews',
    all: 'All {n}',
    cardLabel: 'What clients say',
    workedWithMe: 'Worked with me?',
    leave: 'Leave a review',
    projectLink: 'Project',
    rated: 'Rated {n} out of 5',
  },

  process: {
    title: 'How it works',
    share: 'This step is about {n} percent of the total time.',
    stages: [
      {
        title: 'We talk',
        duration: '1–2 days',
        body: 'You tell me your idea and what you need. I ask questions so I understand exactly what you want.',
      },
      {
        title: 'Plan and price',
        duration: '1–2 days',
        body: 'I suggest the best way to do it. Together we agree on what’s included, how long it takes and what it costs.',
      },
      {
        title: 'Design',
        duration: '3–10 days',
        body: 'I show you how it will look. You approve it or tell me what to change — then I start building.',
      },
      {
        title: 'Build',
        duration: '1–4 weeks',
        body: 'I build everything and make it work on phones, tablets and computers. You see the progress as I go and can say what you think.',
      },
      {
        title: 'Testing',
        duration: '2–5 days',
        body: 'I check everything on different devices and fix every problem I find.',
      },
      {
        title: 'Launch',
        duration: '1 day',
        body: 'I put it online, connect your domain, set everything up and hand it over to you.',
      },
    ],
    terms: [
      {
        label: 'Payment',
        value: `${PROMISE.en.full} The rest when it’s done.`,
      },
      { label: 'Support', value: 'Three rounds of changes within a month after launch — included.' },
      {
        label: 'After that',
        value: 'More changes are priced separately, depending on how big they are.',
      },
    ],
  },

  closing: {
    label: 'Start',
    invite: 'Got an idea? Let’s build it.',
    hint: 'Takes two minutes. No strings attached. I reply within a day.',
    reply: 'Reply',
    email: 'Email',
    telegram: 'Telegram',
  },

  services: {
    metaTitle: 'Services: websites, online stores and Telegram bots',
    /** `{from}` is the lowest starting price on the list, read at render time. */
    metaDescription:
      'Websites, landing pages, online stores, web apps, CRM and Telegram bots built to order — {from}. I do it all myself, from idea to launch: you deal with one person.',
    eyebrow: 'Services',
    title: 'What I do',
    count: '{n} services',
    whatItIs: 'What it is',
    youGet: 'What you get',
    forWho: 'Who it’s for',
    timeline: 'Timeline',
    budget: 'Budget',
    items: {
      sites: {
        title: 'Websites from scratch',
        tagline: 'A full website built from zero: idea, design, code and launch.',
        who: 'Businesses, experts, personal brands and companies.',
        deliverable:
          'A finished website online: design, phone version, animations, forms, all the features you need, connected to the services you use.',
        duration: '1–2 weeks',
        budget: 'From 3,000 TJS',
      },
      landing: {
        title: 'Landing pages',
        tagline:
          'A one-page site that quickly explains your product and gets people to contact you or buy.',
        who: 'Businesses, experts, new products, ad campaigns and events.',
        deliverable:
          'A unique design, phone version, animations, request forms, analytics set up, and the page live online.',
        duration: '4–6 days',
        budget: 'From 1,500 TJS',
      },
      corporate: {
        title: 'Company websites',
        tagline:
          'A full site for your company: what you do, your services, your team — so new clients find you and trust you.',
        who: 'Companies and organisations that need a serious presence online.',
        deliverable:
          'Home page, service pages, about, team, projects, contacts, a blog if you need one, an admin panel to edit things yourself, and anything else you need.',
        duration: '1–3 weeks',
        budget: 'From 5,000 TJS',
      },
      ecommerce: {
        title: 'Online stores',
        tagline: 'A shop where your customers pick products, place an order and pay online.',
        who: 'Shops, brands and anyone who wants to sell online.',
        deliverable:
          'Catalog, categories, search, product pages, cart, checkout, customer accounts if needed, an admin panel to run it all, and a phone version.',
        duration: '1–3 weeks',
        budget: 'From 5,000 TJS',
      },
      'web-apps': {
        title: 'Web apps',
        tagline: 'An online service people use like a real product — not just a site to read.',
        who: 'Startups and business owners with an idea for a service.',
        deliverable:
          'The screens people use, all the code behind them, a database, sign-in, user accounts, roles and the features you need.',
        duration: 'From 2–5 weeks',
        budget: 'From 7,000 TJS',
      },
      crm: {
        title: 'CRM systems',
        tagline:
          'One place to see all your clients, requests and deals — built around how your business actually works.',
        who: 'Companies and sales teams with lots of clients and requests.',
        deliverable:
          'Clients, requests, deals, statuses, staff, roles, tasks, notifications, reports and whatever else you need.',
        duration: '2–3 weeks',
        budget: 'From 5,000 TJS',
      },
      automation: {
        title: 'Automation',
        tagline:
          'I take boring, repeat work off your team and connect your tools so they work together.',
        who: 'Businesses where people do the same things by hand every day.',
        deliverable:
          'Automatic requests, notifications, data handling, connected services, bots — whatever fits your process.',
        duration: 'A few days to a week',
        budget: 'From 1,500 TJS',
      },
      redesign: {
        title: 'Redesign',
        tagline: 'I take your existing site or app and make it modern and easy to use.',
        who: 'Businesses with an old, clunky or plain-looking site.',
        deliverable:
          'A new design, clearer structure, phone version, a modern look — and a rebuilt site if needed.',
        duration: '1–2 weeks',
        budget: 'From 3,000 TJS',
      },
      mvp: {
        title: 'Startup first version (MVP)',
        tagline: 'I turn your startup idea into a first working version you can show to real people.',
        who: 'Startup founders who want to test an idea on real users.',
        deliverable: 'A working product with the main features you need to launch and test the idea.',
        duration: 'From 2–4 weeks',
        budget: 'From 7,000 TJS',
      },
      support: {
        title: 'Support and updates',
        tagline: 'After launch I keep working on your project: fixing, improving and adding new things.',
        who: 'Owners of websites, apps and online products.',
        deliverable:
          'Fixes, updates, new features, speed-ups, tech support and the next steps for your project.',
        duration: 'Ongoing or per task',
        budget: 'Priced per task',
      },
      android: {
        title: 'Android apps',
        tagline: 'I build Android apps from scratch.',
        who: 'Businesses, startups and services that need their own mobile app.',
        deliverable:
          'A finished Android app with the features, design and server connection you need — ready to publish.',
        duration: 'From 2 weeks',
        budget: 'From 7,000 TJS',
      },
      ios: {
        title: 'iPhone apps',
        tagline: 'I build apps for iPhone and iPad.',
        who: 'Businesses, startups and services that need an app for Apple users.',
        deliverable:
          'A finished iOS app with a server connection and the features you need — ready for the App Store.',
        duration: 'From 2 weeks',
        budget: 'From 7,000 TJS',
      },
      'telegram-bots': {
        title: 'Telegram bots',
        tagline: 'Telegram bots that talk to your customers and do jobs for you automatically.',
        who: 'Businesses, services, communities and entrepreneurs.',
        deliverable:
          'A bot with commands, menus, requests, a database, notifications, connections to your tools and the logic you need.',
        duration: '3 days to 2 weeks',
        budget: 'From 1,500 TJS',
      },
      'telegram-mini-apps': {
        title: 'Telegram Mini Apps',
        tagline: 'Full mini apps that open right inside Telegram — nothing to download.',
        who: 'Startups, businesses and services that want to give people a real app inside Telegram.',
        deliverable:
          'The app screens, all the code behind them, a database, Telegram sign-in and the features you need.',
        duration: 'From 1–2 weeks',
        budget: 'From 3,000 TJS',
      },
    } as Record<
      string,
      { title: string; tagline: string; who: string; deliverable: string; duration: string; budget: string }
    >,
  },

  prices: {
    // prices and timelines for "website in Dushanbe" are /dushanbe's; this is the whole list
    metaTitle: 'Prices for websites, stores and Telegram bots',
    /** `{list}` is "landing page — from 1,500 TJS, website — …", read from the price list. */
    metaDescription: 'Starting prices: {list}. I’ll tell you the exact amount after we talk.',
    eyebrow: 'Prices',
    title: 'What it costs',
    lede: 'These are starting prices. The final price depends on the size of the job — I’ll tell you the exact amount after we talk.',
  },

  work: {
    metaTitle: 'Portfolio: websites and online stores',
    metaDescription:
      'Work I built from start to finish: websites, online stores and web apps, made in Dushanbe.',
    eyebrow: 'Projects',
    title: 'Work I built from start to finish',
    emptyTitle: 'Projects are coming soon.',
    emptyBody:
      'I add them together with my clients and only show what I’m allowed to. For now, see what I do — or write to me and I’ll tell you about my work.',
    breadcrumb: 'Projects',
    task: 'The problem',
    solution: 'What I did',
    result: 'The result',
    tech: 'Inside',
    screens: 'Screens',
    screenAlt: '{title}: screen {n}',
    open: 'Open the project',
  },

  aboutPage: {
    metaTitle: 'About me',
    metaDescription:
      'Alisher Gafurov (aly) — web developer and programmer in Dushanbe, Tajikistan. How I got into development, what I studied, who I work with and what I don’t take on.',
    eyebrow: 'About me',
  },

  contacts: {
    metaTitle: 'Contact — WhatsApp, Telegram, phone',
    metaDescription:
      'Contact Alisher Gafurov, web developer in Dushanbe: WhatsApp and phone {phone}, Telegram @{telegram}, email {email}. I reply within a day.',
    eyebrow: 'Contact',
    title: 'Write to me directly',
    channels: {
      telegram: { label: 'Telegram', note: 'The fastest way to reach me' },
      email: { label: 'Email', note: 'For emails and documents' },
      whatsapp: { label: 'WhatsApp', note: 'If you prefer it' },
      phone: { label: 'Phone', note: 'Calls during working hours' },
      instagram: { label: 'Instagram', note: 'What I’m working on right now' },
      github: { label: 'GitHub', note: 'Code and projects' },
    },
  },

  reviewsPage: {
    metaTitle: 'Client reviews',
    metaDescription: 'What clients say about working with Alisher Gafurov, web developer in Dushanbe.',
    eyebrow: 'Reviews',
    title: 'What clients say',
    newMetaTitle: 'Leave a review',
    newMetaDescription: 'Five quick questions: name, company, review, rating and photo.',
    newTitle: 'Leave a review',
  },

  reviewForm: {
    questions: {
      name: { question: 'What’s your name?', placeholder: 'Name' },
      company: {
        question: 'What company are you from?',
        hint: 'You can skip this',
        placeholder: 'Company name',
      },
      text: {
        question: 'How did the work go?',
        hint: 'Tell me what you needed and what aly built for you. A couple of sentences is enough.',
        placeholder: 'What you needed and what came out of it',
      },
      rating: { question: 'How many stars would you give?' },
      gender: { question: 'Which photo should go next to it?', hint: 'One of two standard photos' },
    } as Record<string, { question: string; hint?: string; placeholder?: string }>,
    genders: { male: 'Man', female: 'Woman' },
    errors: {
      nameShort: 'What’s your name?',
      nameLong: 'That name is too long',
      companyLong: 'Too long',
      textShort: 'Tell me a bit more — at least a couple of sentences',
      textLong: 'Too long — 1200 characters max',
      rating: 'Pick a rating',
      gender: 'Pick a photo',
      check: 'Please check this answer',
      failed: 'Couldn’t send it. Please try again.',
      offline: 'Looks like you’re offline. Check your connection and try again.',
    },
    next: 'Next',
    back: 'Back',
    send: 'Send review',
    sending: 'Sending…',
    afterCheck: 'Your review appears after I check it.',
    done: 'Thank you! Your review will appear on the site after I check it.',
    ratingLegend: 'Rating from 1 to 5',
    ratingOf: '{n} out of 5',
    photoLegend: 'Photo next to the review',
    honeypot: 'Don’t fill this in',
  },

  start: {
    // not "Order a website": that query is /dushanbe's, with prices, timelines and answers; this is only the form
    metaTitle: 'Request a website, store or Telegram bot',
    metaDescription: `Tell me about your project — five short steps, about a minute. I reply within a day. ${PROMISE.en.full}`,
    eyebrow: 'Request',
    /** The page's heading, over the form. */
    title: 'Project request',
    howItWorks: 'How it works',
    steps: [
      {
        title: 'You fill in the form',
        body: 'Five short steps, about a minute. No tech words needed.',
      },
      {
        title: 'I read it and reply',
        body: 'Within a day. By email or Telegram — whichever you prefer.',
      },
      {
        title: 'We have a call',
        body: 'I ask questions and suggest the best way to do it. No commitment.',
      },
      {
        title: 'I send you an offer',
        body: 'What we’ll do, how much it costs and how long it takes. Then it’s your call.',
      },
    ],
    unsure:
      'Not sure what to write? Write it however you can — a couple of words is enough. We’ll figure out the rest together.',
    writeDirectly: 'Write to me directly',
  },

  brief: briefEn,

  thanks: {
    metaTitle: 'Request sent',
    openBot: 'Open the bot',
  },

  notFound: {
    metaTitle: 'Page not found',
    title: 'This page doesn’t exist',
    body: 'The link may be old, or there’s a typo in the address. The rest of the site is right where it was.',
  },
};

export type Dictionary = typeof en;
