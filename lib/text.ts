// Public and student-facing text (Bengali). Components import `text` from here.
export const text = {
  site: {
    tagline: "ভিডিও ক্লাস আর অনলাইন পরীক্ষা, ফোন বা কম্পিউটার থেকে।",
  },
  nav: {
    home: "হোম",
    courses: "কোর্সসমূহ",
    exams: "পরীক্ষা",
    teacher: "শিক্ষক",
    stories: "সাফল্যের গল্প",
    faq: "জিজ্ঞাসা",
    contact: "যোগাযোগ",
    signIn: "সাইন ইন",
    join: "ভর্তি হন",
    dashboard: "ড্যাশবোর্ড",
    menu: "মেনু",
    close: "বন্ধ করুন",
    notice: "নোটিশ",
  },
  home: {
    heroBadge: "সব শ্রেণির শিক্ষার্থীদের জন্য",
    heroTitle: "সহজে শিখি, আনন্দে এগিয়ে যাই",
    heroSubtitle: "ভিডিও ক্লাস, অনুশীলন আর পরীক্ষা, শিশুদের জন্য সহজ করে সাজানো। আজই যোগ দিন।",
    heroPrimary: "কোর্সে ভর্তি হন",
    heroSecondary: "ভর্তির নিয়ম",
    coursesTitle: "আমাদের কোর্সসমূহ",
    coursesSubtitle: "প্রতিটি কোর্স সাজানো হয়েছে শিক্ষার্থীর বোঝার সুবিধার কথা ভেবে।",
    allCourses: "সব কোর্স দেখুন",
    whyTitle: "কেন আমাদের বেছে নেবেন?",
    whySubtitle: "শেখা হোক সহজ, নিয়মিত আর আনন্দের।",
    why: [
      {
        title: "ভিডিও ক্লাস, যখন খুশি",
        body: "পাঠগুলো ভিডিও আকারে সাজানো। ফোনে যেকোনো সময় দেখা যায়, বারবার দেখা যায়।",
      },
      {
        title: "অনলাইনে পরীক্ষা",
        body: "নির্দিষ্ট সময়ে পরীক্ষা, শেষ হলেই নম্বর। কোথায় ভুল হলো তাও দেখা যায়।",
      },
      {
        title: "ফোনেই সব",
        body: "কম্পিউটার লাগে না। সহজ নকশা, ছোটরাও নিজে ব্যবহার করতে পারে।",
      },
      {
        title: "শিক্ষকের সাথে সরাসরি যোগাযোগ",
        body: "কোনো প্রশ্ন থাকলে অভিভাবক সরাসরি স্যারের সাথে কথা বলতে পারেন।",
      },
    ],
    teacherTitle: "আমাদের শিক্ষক",
    teacherSubtitle: "যাঁর হাতে আপনার সন্তানের শেখা।",
    guardianTitle: "অভিভাবকদের মতামত",
    guardianSubtitle: "অভিভাবকদের অভিজ্ঞতার কথা।",
    storiesTitle: "শিক্ষার্থীদের সাফল্যের গল্প",
    storiesSubtitle: "শিক্ষার্থীদের নিজেদের কথা।",
    faqTitle: "সাধারণ জিজ্ঞাসা",
    faqSubtitle: "অভিভাবকদের সবচেয়ে বেশি করা প্রশ্নগুলোর উত্তর।",
    ctaTitle: "আজই শুরু হোক আপনার সন্তানের পথচলা",
    ctaBody: "ভর্তি বা যেকোনো প্রশ্নে সরাসরি যোগাযোগ করুন।",
    ctaJoin: "কোর্সে ভর্তি হন",
    ctaWhatsapp: "WhatsApp-এ মেসেজ করুন",
  },
  courseCard: {
    free: "বিনামূল্যে",
    details: "বিস্তারিত দেখুন →",
    fallbackDescription: "এই কোর্সে যোগ দিন আর আজই শেখা শুরু করুন।",
  },
  coursesPage: {
    title: "কোর্সসমূহ",
    subtitle: "একটি কোর্স বেছে নিন আর ভিডিও ক্লাসের মাধ্যমে শেখা শুরু করুন।",
    searchPlaceholder: "কোর্স খুঁজুন",
    all: "সব",
    noMatch: "কোনো কোর্স মেলেনি",
    clearFilters: "ফিল্টার মুছুন",
    noCourses: "এখনো কোনো কোর্স নেই। শীঘ্রই নতুন কোর্স আসছে।",
    count: (n: number) => `${n}টি কোর্স`,
  },
  footer: {
    quickLinks: "গুরুত্বপূর্ণ লিংক",
    contactTitle: "যোগাযোগ",
    contactSoon: "যোগাযোগের তথ্য শীঘ্রই আসছে।",
    whatsappMessage: "WhatsApp-এ মেসেজ করুন",
    createAccount: "অ্যাকাউন্ট খুলুন",
    rights: "সর্বস্বত্ব সংরক্ষিত।",
  },
  authBrand: {
    headline: "নিজের গতিতে শেখো, পরীক্ষায় নিজেকে যাচাই করো।",
    body: "ফোনেই ক্লাস দেখো, পরীক্ষা দাও আর সঙ্গে সঙ্গে ফলাফল জানো।",
  },
  common: {
    tryAgain: "আবার চেষ্টা করুন",
    loadError: "লোড করা যায়নি",
  },
};

export const studentText = {
  greeting: (name: string) => `হ্যালো, ${name}!`,
  studentId: "স্টুডেন্ট আইডি",
  soon: "শীঘ্রই আসছে",
  important: "গুরুত্বপূর্ণ",
  newBadge: "নতুন",
  liveCount: (n: number) => `${n}টি চলছে`,
  back: "পিছনে যাও",
  retry: "আবার চেষ্টা করো",
  loadError: "কিছু একটা সমস্যা হয়েছে",
  nav: { home: "হোম", courses: "কোর্স", exams: "পরীক্ষা", notices: "নোটিশ", profile: "প্রোফাইল" },
  tiles: {
    courses: { title: "আমার কোর্স", hint: "ভিডিও ক্লাস দেখো" },
    exams: { title: "MCQ পরীক্ষা", hint: "পরীক্ষা দাও" },
    results: { title: "আমার ফলাফল", hint: "নম্বর দেখো" },
    notices: { title: "নোটিশ", hint: "স্যারের খবর" },
    guide: { title: "নির্দেশিকা", hint: "কীভাবে ব্যবহার করবে" },
    profile: { title: "প্রোফাইল", hint: "তথ্য ও পাসওয়ার্ড" },
    resources: { title: "রিসোর্স", hint: "বই ও PDF" },
    written: { title: "লিখিত পরীক্ষা", hint: "খাতার ছবি জমা দাও" },
  },
  results: { title: "আমার ফলাফল", empty: "এখনো কোনো পরীক্ষা দাওনি" },
  notices: {
    title: "নোটিশ বোর্ড",
    empty: "এখনো কোনো নোটিশ নেই",
    more: "পুরোটা পড়ো",
    less: "ছোট করো",
  },
  profile: {
    title: "আমার প্রোফাইল",
    chooseAvatar: "পছন্দের ছবি বেছে নাও",
    email: "ইমেইল",
    name: "নাম",
    phone: "ফোন নম্বর",
    guardianPhone: "অভিভাবকের ফোন নম্বর",
    save: "সেভ করো",
    saved: "প্রোফাইল সেভ হয়েছে",
    passwordTitle: "পাসওয়ার্ড বদলাও",
    currentPassword: "বর্তমান পাসওয়ার্ড",
    newPassword: "নতুন পাসওয়ার্ড",
    confirmPassword: "নতুন পাসওয়ার্ড আবার লেখো",
    mismatch: "দুটি পাসওয়ার্ড মেলেনি",
    changePassword: "পাসওয়ার্ড বদলাও",
    passwordChanged: "পাসওয়ার্ড বদলানো হয়েছে",
    logout: "লগ আউট",
  },
  guide: {
    title: "ব্যবহার নির্দেশিকা",
    subtitle: "ওয়েবসাইট ব্যবহার করা খুব সহজ। ধাপগুলো দেখে নাও।",
    toc: "সূচিপত্র",
    tips: "টিপস",
    helpTitle: "সাহায্য লাগবে?",
    helpBody: "কিছু বুঝতে না পারলে স্যারকে মেসেজ করো।",
    helpButton: "WhatsApp-এ মেসেজ করো",
  },
};

export const guideSections = [
  {
    id: "courses",
    title: "কোর্সে ভিডিও দেখা",
    steps: [
      { title: "কোর্সে ঢোকো", body: "ড্যাশবোর্ড বা নিচের মেনু থেকে \"কোর্স\"-এ ট্যাপ করো।" },
      { title: "কোর্স বেছে নাও", body: "পছন্দের কোর্সের ওপর ট্যাপ করো।" },
      { title: "ভিডিও দেখো", body: "তালিকা থেকে একটি ক্লাস বেছে নাও, ভিডিও চলতে শুরু করবে।" },
    ],
    tips: [
      "নেট ধীর হলে ভিডিওর সেটিংস থেকে কোয়ালিটি কমিয়ে নাও।",
      "ভিডিও না চললে পেজটি একবার রিফ্রেশ করো।",
    ],
  },
  {
    id: "exams",
    title: "MCQ পরীক্ষা দেওয়া",
    steps: [
      { title: "পরীক্ষা ট্যাবে ঢোকো", body: "নিচের মেনু থেকে \"পরীক্ষা\"-তে ট্যাপ করো।" },
      { title: "পরীক্ষা বেছে নাও", body: "\"চলছে\" লেখা পরীক্ষাটি খোলো।" },
      { title: "শুরু করো", body: "\"শুরু করো\" চাপলে সময় গোনা শুরু হবে।" },
      { title: "উত্তর দাও", body: "প্রতিটি প্রশ্নের উত্তর বেছে \"পরের\" বোতাম চাপো।" },
      { title: "জমা দাও", body: "শেষ প্রশ্নের পর \"জমা দাও\" চাপো।" },
    ],
    tips: [
      "একবার শুরু করলে সময় থামে না, তাই ভালো নেট আছে এমন জায়গায় বসো।",
      "তোমার উত্তর নিজে নিজে সেভ হয়। ফোন বন্ধ হয়ে গেলে আবার ঢুকে একই পরীক্ষা চালিয়ে যেতে পারবে।",
      "সময় শেষ হলে পরীক্ষা নিজে নিজেই জমা হয়ে যায়।",
    ],
  },
  {
    id: "written",
    title: "লিখিত পরীক্ষা দেওয়া",
    steps: [
      { title: "লিখিত পরীক্ষায় ঢোকো", body: "সাইডবার বা ড্যাশবোর্ড থেকে \"লিখিত পরীক্ষা\"-তে ট্যাপ করো।" },
      { title: "শুরু করো", body: "\"শুরু করো\" চাপলে সময় গোনা শুরু হবে আর প্রশ্নপত্র খোলার বোতাম আসবে।" },
      { title: "খাতায় লেখো", body: "প্রশ্নপত্র দেখে খাতায় উত্তর লেখো।" },
      { title: "ছবি তোলো", body: "\"ছবি তোলো\" চেপে প্রতিটি পাতার পরিষ্কার ছবি তোলো। ছবি নিজে নিজেই ছোট হয়ে আপলোড হবে।" },
      { title: "জমা দাও", body: "সব ছবিতে \"সেভ হয়েছে\" দেখালে \"জমা দাও\" চাপো।" },
    ],
    tips: [
      "ছবি তোলার সময় পাতায় ভালো আলো রাখো, যেন লেখা পরিষ্কার দেখা যায়।",
      "জমা দেওয়ার পর ছবি বদলানো যাবে না।",
      "স্যার নম্বর দিলে ফলাফলে দেখতে পারবে।",
    ],
  },
  {
    id: "results",
    title: "ফলাফল দেখা",
    steps: [
      { title: "ফলাফলে ঢোকো", body: "ড্যাশবোর্ড থেকে \"আমার ফলাফল\"-এ ট্যাপ করো।" },
      { title: "পরীক্ষা বেছে নাও", body: "যেকোনো পরীক্ষায় ট্যাপ করে সঠিক ও ভুল উত্তর দেখো।" },
    ],
    tips: ["ছোট উত্তরের প্রশ্ন থাকলে স্যার নম্বর দেওয়ার পর পুরো ফলাফল আসে।"],
  },
  {
    id: "notices",
    title: "নোটিশ দেখা",
    steps: [
      { title: "নোটিশ বোর্ডে ঢোকো", body: "নিচের মেনু থেকে \"নোটিশ\"-এ ট্যাপ করো।" },
      { title: "পড়ো", body: "\"গুরুত্বপূর্ণ\" লেখা নোটিশগুলো আগে পড়ো।" },
    ],
    tips: ["নতুন নোটিশ এলে মেনুতে লাল সংখ্যা দেখা যাবে।"],
  },
  {
    id: "resources",
    title: "রিসোর্স খোলা",
    steps: [
      { title: "রিসোর্সে ঢোকো", body: "ড্যাশবোর্ড থেকে \"রিসোর্স\"-এ ট্যাপ করো।" },
      { title: "বেছে নাও", body: "ওপরের বই, প্রশ্নপত্র বা নোট ট্যাগে ট্যাপ করে পছন্দের ফাইল খুঁজে নাও।" },
      { title: "খুলো", body: "\"খুলো\" বোতাম চাপলে ফাইলটি নতুন ট্যাবে খুলবে।" },
    ],
    tips: [
      "ফাইল Google Drive-এ খুললে চাইলে ডাউনলোড করেও রাখতে পারো।",
      "কোনো ফাইল না খুললে স্যারকে জানাও।",
    ],
  },
  {
    id: "profile",
    title: "প্রোফাইল ও পাসওয়ার্ড",
    steps: [
      { title: "প্রোফাইলে ঢোকো", body: "নিচের মেনু থেকে \"প্রোফাইল\"-এ ট্যাপ করো।" },
      { title: "ছবি বেছে নাও", body: "পছন্দের ছবিতে ট্যাপ করে \"সেভ করো\" চাপো।" },
      { title: "পাসওয়ার্ড বদলাও", body: "নিচের অংশে বর্তমান ও নতুন পাসওয়ার্ড লিখে বোতাম চাপো।" },
    ],
    tips: ["তোমার পাসওয়ার্ড অন্য কাউকে বোলো না।"],
  },
  {
    id: "password",
    title: "পাসওয়ার্ড ভুলে গেলে",
    steps: [
      { title: "সাইন ইন পেজে যাও", body: "সাইন ইন পেজে “পাসওয়ার্ড ভুলে গেছ?” চাপো। স্যারকে জানালে তিনি নতুন পাসওয়ার্ড দেবেন।" },
    ],
    tips: [
      "স্যার দেওয়া পাসওয়ার্ড দিয়ে সাইন ইন করার পর নিজের পছন্দের নতুন পাসওয়ার্ড বানিয়ে নেবে।",
    ],
  },
];

export const sidebarText = {
  panel: "শিক্ষার্থী প্যানেল",
  dashboard: "ড্যাশবোর্ড",
  collapse: "ছোট করো",
  expand: "বড় করো",
  logout: "লগ আউট",
  menu: "মেনু",
};

export const dashboardText = {
  examCardTitle: "পরীক্ষা",
  noExam: "এখন কোনো পরীক্ষা নেই। নোটিশ দেখে নাও।",
  startNow: "শুরু করো",
  seeExams: "সব পরীক্ষা দেখো",
  resultCardTitle: "শেষ ফলাফল",
  noResult: "এখনো কোনো পরীক্ষা দাওনি",
  seeResult: "ফলাফল দেখো",
  seeAllResults: "সব ফলাফল",
};

export const resourceText = {
  title: "রিসোর্স",
  subtitle: "বই, প্রশ্নপত্র আর নোট এখানে পাবে",
  searchPlaceholder: "খুঁজে দেখো...",
  all: "সব",
  allSubjects: "সব বিষয়",
  categories: { book: "বই", question_paper: "প্রশ্নপত্র", note: "নোট", other: "অন্যান্য" },
  open: "খুলো",
  openHint: "ফাইলটি নতুন ট্যাবে খুলবে",
  empty: "এখনো কোনো রিসোর্স নেই",
  emptyFiltered: "এই ফিল্টারে কিছু পাওয়া যায়নি",
};

// Bengali strings for non-admin pages/components (Phase L2).
export const commonText = {
  somethingWentWrong: "কিছু একটা সমস্যা হয়েছে",
  serverUnreachable: "সার্ভারের সাথে যোগাযোগ করা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে নাও।",
  tryAgain: "আবার চেষ্টা করো",
  loading: "লোড হচ্ছে...",
  duration: "সময়",
  totalMarks: "মোট নম্বর",
  minutes: (n: number) => `${n} মিনিট`,
  previous: "আগের",
  startExam: "পরীক্ষা শুরু করো",
  signIn: "সাইন ইন",
  password: "পাসওয়ার্ড",
  email: "ইমেইল",
  submit: "জমা দাও",
  correct: "সঠিক",
  free: "বিনামূল্যে",
  never: "কখনো না",
  justNow: "এইমাত্র",
  minAgo: (n: number) => `${n} মিনিট আগে`,
  hoursAgo: (n: number) => `${n} ঘণ্টা আগে`,
  yesterday: "গতকাল",
  hidePassword: "পাসওয়ার্ড লুকাও",
  showPassword: "পাসওয়ার্ড দেখাও",
  facebook: "Facebook",
  youtube: "YouTube",
  whatsapp: "WhatsApp",
  comingSoon: "এই পেজটি শীঘ্রই আসছে।",
  studentNavigation: "শিক্ষার্থী মেনু",
  reviewRatingAria: (rating: number) => `5 এর মধ্যে ${rating}`,
};


export const examTabsText = {
  mcq: "MCQ পরীক্ষা",
  written: "লিখিত পরীক্ষা",
  mcqTitle: "MCQ পরীক্ষা",
  mcqEmpty: "এখন কোনো MCQ পরীক্ষা নেই। একটু পরে আবার দেখো।",
  writtenTitle: "লিখিত পরীক্ষা",
  writtenSubtitle: "খাতায় উত্তর লিখে ছবি তুলে জমা দাও।",
  writtenEmpty: "এখন কোনো লিখিত পরীক্ষা নেই। একটু পরে আবার দেখো।",
};

export const examListText = {
  title: "পরীক্ষা",
  subtitle: "তোমার পরীক্ষা খুঁজে নাও, সময় দেখো, আর সময় হলে শুরু করো।",
  liveNow: "চলছে",
  upcoming: "আসছে",
  closed: "শেষ হয়েছে",
  loadErrorHeading: "পরীক্ষাগুলো লোড করা যায়নি",
  fallbackLoadError: "পরীক্ষা লোড করা যায়নি",
  empty: "এখন কোনো পরীক্ষা নেই। একটু পরে আবার দেখো।",
  opens: "শুরু",
  closes: "শেষ হবে",
  signInToStart: "শুরু করতে সাইন ইন করো",
  opensIn: (s: string) => `${s} পর শুরু`,
  timeDaysHours: (d: number, h: number) => `${d} দিন ${h} ঘণ্টা`,
  timeHoursMins: (h: number, m: number) => `${h} ঘণ্টা ${m} মিনিট`,
  timeMins: (m: number) => `${m} মিনিট`,
  closedNotice: "এই পরীক্ষা শেষ হয়ে গেছে।",
};

export const examRunText = {
  saveSaved: "সেভ হয়েছে",
  savePending: "সেভ হয়নি",
  saveSaving: "সেভ হচ্ছে...",
  saveOffline: "সেভ হয়নি, আবার চেষ্টা হবে",
  notFound: "এই পরীক্ষা খুঁজে পাওয়া যায়নি।",
  fallbackLoadError: "পরীক্ষা লোড করা যায়নি",
  fallbackStartError: "পরীক্ষা শুরু করা যায়নি",
  startUiRetry: "\u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u099F\u09BF \u09B6\u09C1\u09B0\u09C1 \u09B9\u09DF\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u09AA\u09B0\u09CD\u09A6\u09BE\u09DF \u09A6\u09C7\u0996\u09BE\u09A4\u09C7 \u09B8\u09AE\u09B8\u09CD\u09AF\u09BE \u09B9\u09DF\u09C7\u099B\u09C7\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09B2\u09C7 \u099A\u09B2\u09AE\u09BE\u09A8 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE\u0987 \u0996\u09C1\u09B2\u09AC\u09C7\u0964",
  saveFailed: "তোমার শেষ উত্তরগুলো সেভ করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করো।",
  fallbackSubmitError: "জমা দেওয়া যায়নি। আবার চেষ্টা করো।",
  cannotOpen: "এই পরীক্ষা খোলা যাচ্ছে না",
  backToExams: "পরীক্ষার তালিকায় ফিরে যাও",
  adminCannotTake: "\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F \u09A6\u09BF\u09AF\u09BC\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC \u09A8\u09BE\u0964 \u09B8\u09CD\u099F\u09C1\u09A1\u09C7\u09A8\u09CD\u099F \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u09C7 \u09B8\u09BE\u0987\u09A8 \u0987\u09A8 \u0995\u09B0\u09CB\u0964",
  submittedTitle: "পরীক্ষা জমা হয়েছে",
  submittedBody: "তোমার উত্তর আমরা পেয়েছি। পরীক্ষা শেষ হলে ফলাফল দেখতে পারবে।",
  closesAt: "শেষ হবে",
  introTips: [
    "তুমি \"শুরু করো\" চাপার সাথে সাথেই সময় গোনা শুরু হবে।",
    "লেখার সময় তোমার উত্তর নিজে নিজেই সেভ হতে থাকবে।",
    "সময় শেষ হলে পরীক্ষা নিজে নিজেই জমা হয়ে যাবে।",
    "জমা না দেওয়া পর্যন্ত ইন্টারনেট চালু রাখো।",
  ],
  starting: "শুরু হচ্ছে...",
  noQuestions: "এই পরীক্ষায় কোনো প্রশ্ন নেই।",
  progress: (current: number, total: number, answered: number) =>
    `প্রশ্ন ${current} / ${total} · উত্তর দেওয়া হয়েছে ${answered}টি`,
  timeLeft: "বাকি সময়",
  goToQuestion: (n: number) => `${n} নম্বর প্রশ্নে যাও`,
  marks: (n: number) => `${n} নম্বর`,
  writeAnswerPlaceholder: "এখানে তোমার উত্তর লেখো",
  submitExam: "পরীক্ষা জমা দাও",
  next: "পরের",
  confirmTitle: "পরীক্ষা জমা দেবে?",
  confirmSummary: (answered: number, total: number) =>
    `তুমি ${total}টি প্রশ্নের মধ্যে ${answered}টির উত্তর দিয়েছ।`,
  confirmUnanswered: " উত্তর না দেওয়া প্রশ্নে কোনো নম্বর পাবে না।",
  confirmNoChanges: "জমা দেওয়ার পর আর উত্তর বদলানো যাবে না।",
  keepWorking: "চালিয়ে যাও",
  timeUp: "সময় শেষ! তোমার পরীক্ষা জমা হচ্ছে...",
  retrying: "আবার চেষ্টা হচ্ছে...",
  trueLabel: "\u09B8\u09A4\u09CD\u09AF",
  falseLabel: "\u09AE\u09BF\u09A5\u09CD\u09AF\u09BE",
  submitFailed: "\u099C\u09AE\u09BE \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AE\u09BE\u09B0 \u09AB\u09B2\u09BE\u09AB\u09B2 \u09AA\u09C7\u099C\u09C7 \u0997\u09BF\u09AF\u09BC\u09C7 \u09A6\u09C7\u0996\u09CB\u0964",
};

export const courseText = {
  fallbackListLoadError: "কোর্স লোড করা যায়নি",
  fallbackLoadError: "কোর্স লোড করা যায়নি",
  home: "হোম",
  lessonsCount: (n: number) => `${n}টি ভিডিও ক্লাস`,
  admissionClosed: "ভর্তি বন্ধ আছে",
  startLearning: "শেখা শুরু করো",
  createAccountToStart: "শুরু করতে অ্যাকাউন্ট খোলো",
  alreadyStudent: "আগে থেকেই শিক্ষার্থী?",
  aboutThisCourse: "কোর্স সম্পর্কে",
  descriptionFallback: "বিস্তারিত শীঘ্রই যোগ করা হবে।",
  lessonsHeading: (n: number) => `ক্লাসসমূহ (${n})`,
  lessonsSoon: "ক্লাস শীঘ্রই যোগ করা হবে।",
};

export const learnText = {
  fallbackLoadError: "ক্লাস লোড করা যায়নি",
  empty: "এখনো কোনো ক্লাস যোগ হয়নি। একটু পরে আবার দেখো।",
  lessonProgress: (current: number, total: number) => `ক্লাস ${current} / ${total}`,
  nextLesson: "পরের ক্লাস",
  openNotes: "নোট খোলো",
  playlistTitle: "কোর্সের ক্লাসসমূহ",
};

export const authText = {
  signInTitle: "আবার স্বাগতম",
  signInSubtitle: "ক্লাস আর পরীক্ষা চালিয়ে যেতে সাইন ইন করো।",
  newHere: "নতুন এসেছ?",
  createAnAccountLink: "অ্যাকাউন্ট খোলো",
  identifierLabel: "ইমেইল বা ফোন নম্বর",
  identifierPlaceholder: "you@example.com বা 01XXXXXXXXX",
  passwordPlaceholder: "তোমার পাসওয়ার্ড",
  signingIn: "সাইন ইন হচ্ছে...",
  signUpTitle: "নতুন অ্যাকাউন্ট খোলো",
  signUpSubtitle: "এক মিনিটেরও কম সময়ে আমাদের সাথে যোগ দাও।",
  alreadyHaveAccount: "আগেই অ্যাকাউন্ট আছে?",
  fullNameLabel: "পুরো নাম",
  fullNamePlaceholder: "তোমার নাম",
  emailPlaceholder: "you@example.com",
  phoneLabel: "ফোন নম্বর",
  phoneTitle: "১১ সংখ্যার মোবাইল নম্বর, যেমন 01712345678",
  phonePlaceholder: "01XXXXXXXXX",
  guardianPhoneLabel: "অভিভাবকের ফোন নম্বর",
  optionalHint: "ঐচ্ছিক",
  passwordHint: "কমপক্ষে ৬ অক্ষর",
  choosePasswordPlaceholder: "একটি পাসওয়ার্ড দাও",
  creatingAccount: "অ্যাকাউন্ট খোলা হচ্ছে...",
  createAccountButton: "অ্যাকাউন্ট খোলো",
};

export const blockedText = {
  teacherFallback: "স্যার",
  title: "তোমার অ্যাকাউন্ট বন্ধ করা আছে",
  body: (teacher: string) =>
    `এখন তুমি ক্লাস বা পরীক্ষায় ঢুকতে পারবে না। কারণ জানতে এবং অ্যাকাউন্ট আবার চালু করতে ${teacher}-এর সাথে যোগাযোগ করো।`,
  messageButton: (teacher: string) => `${teacher}-কে মেসেজ করো`,
  backHome: "হোমে ফিরে যাও",
};

export const resultText = {
  awaitingMarking: "নম্বর দেওয়া বাকি",
  notAnswered: "উত্তর দাওনি",
  marked: "নম্বর দেওয়া হয়েছে",
  wrong: "ভুল",
  yourAnswer: "তোমার উত্তর",
  yourAnswerColon: "তোমার উত্তর:",
  none: "নেই",
  correctAnswerLabel: "সঠিক উত্তর:",
  noAnswer: "উত্তর নেই",
  modelAnswer: "আদর্শ উত্তর",
  marksOutOf: (n: number) => ` / ${n} নম্বর`,
  fallbackLoadError: "ফলাফল লোড করা যায়নি",
  loadErrorHeading: "এই ফলাফল লোড করা যায়নি",
  awaitingShortAnswers: (score: number, total: number) =>
    `তোমার ছোট উত্তরগুলোতে এখনো নম্বর দেওয়া হয়নি। এ পর্যন্ত তোমার স্কোর ${total}-এর মধ্যে ${score}।`,
  passed: "পাস",
  notPassed: "পাস করোনি",
  scoreSuffix: (n: number) => ` / ${n}`,
  submittedAt: (date: string) => `জমা দিয়েছ: ${date}`,
  answersHiddenNotice: "সবার জন্য পরীক্ষা শেষ হলে সঠিক উত্তরগুলো দেখানো হবে।",
  pass: "পাস",
  fail: "ফেল",
};


export const writtenText = {
  badge: "লিখিত",
  maxPhotosLabel: "সর্বোচ্চ ছবি",
  saving: "\u09B8\u09C7\u09AD \u09B9\u099A\u09CD\u099B\u09C7\u2026",
  photoWord: "\u099B\u09AC\u09BF",
  dismiss: "\u09AC\u09BE\u09A6 \u09A6\u09BE\u0993",
  errNetwork: "\u09A8\u09C7\u099F \u09A0\u09BF\u0995 \u09A8\u09C7\u0987, \u099B\u09AC\u09BF \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB\u0964",
  errUpload: "\u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 \u09B9\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB\u0964",
  errRead: "\u099B\u09AC\u09BF\u099F\u09BE \u09AA\u09A1\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0985\u09A8\u09CD\u09AF \u098F\u0995\u099F\u09BE \u099B\u09AC\u09BF \u09A6\u09BE\u0993\u0964",
  timeUpNoPhoto: "\u09B8\u09AE\u09AF\u09BC \u09B6\u09C7\u09B7 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7, \u0995\u09BF\u09A8\u09CD\u09A4\u09C1 \u0995\u09CB\u09A8\u09CB \u099B\u09AC\u09BF \u099C\u09AE\u09BE \u09B9\u09AF\u09BC\u09A8\u09BF\u0964",
  timeUpFailed: "\u099C\u09AE\u09BE \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AE\u09BE\u09B0 \u09AB\u09B2\u09BE\u09AB\u09B2 \u09AA\u09C7\u099C\u09C7 \u0997\u09BF\u09AF\u09BC\u09C7 \u09A6\u09C7\u0996\u09CB\u0964",
  goResults: "\u0986\u09AE\u09BE\u09B0 \u09AB\u09B2\u09BE\u09AB\u09B2",
  goHome: "\u09B9\u09CB\u09AE",
  tips: [
    "\"শুরু করো\" চাপলে সময় গোনা শুরু হবে।",
    "প্রশ্নপত্র নতুন ট্যাবে খুলবে। খাতায় উত্তর লিখে প্রতিটি পাতার পরিষ্কার ছবি তোলো।",
    "ছবিগুলো নিজে নিজেই ছোট হয়ে আপলোড হবে, তাই ধীর নেটেও চলবে।",
    "জমা দেওয়ার পর আর ছবি বদলানো যাবে না।",
  ],
  openPaper: "প্রশ্নপত্র খোলো",
  instructionsTitle: "নির্দেশনা",
  takePhoto: "ছবি তোলো",
  pickPhotos: "গ্যালারি থেকে বেছে নাও",
  photosCount: (n: number, max: number) => `${n} / ${max} ছবি`,
  page: (n: number) => `পাতা ${n}`,
  emptyPhotos: "এখনো কোনো ছবি যোগ করোনি। খাতার পাতার ছবি তোলো।",
  compressing: "ছোট করা হচ্ছে...",
  uploading: (p: number) => `আপলোড হচ্ছে ${p}%`,
  saved: "সেভ হয়েছে",
  failed: "আপলোড হয়নি",
  retry: "আবার চেষ্টা",
  remove: "মুছে ফেলো",
  removeConfirmTitle: "ছবিটি মুছবে?",
  removeConfirmBody: "এই ছবিটি তোমার উত্তর থেকে বাদ যাবে।",
  cancel: "না, থাক",
  confirmRemove: "হ্যাঁ, মুছে ফেলো",
  limitReached: "সর্বোচ্চ ছবির সীমা পূর্ণ হয়েছে।",
  tooManySelected: (n: number) => `শুধু ${n}টি ছবি নেওয়া গেল, বাকিগুলো বাদ পড়েছে।`,
  notImage: "শুধু ছবি বেছে নিতে পারবে।",
  submit: "জমা দাও",
  submitHint: "ছবি আপলোড শেষ হলে জমা দিতে পারবে।",
  confirmTitle: "পরীক্ষা জমা দেবে?",
  confirmBody: (n: number) => `তুমি ${n}টি ছবি জমা দিচ্ছ। জমা দেওয়ার পর আর বদলানো যাবে না।`,
  keepWorking: "চালিয়ে যাও",
  submittedTitle: "পরীক্ষা জমা হয়েছে",
  submittedBody: (n: number) => `তোমার ${n}টি ছবি আমরা পেয়েছি। স্যার দেখে নম্বর দিলে ফলাফলে দেখতে পারবে।`,
  seeResults: "আমার ফলাফল",
  timeUpPhotos: "সময় শেষ! তোমার পরীক্ষা জমা হচ্ছে...",
  leaveWarning: "ছবি আপলোড চলছে। এখন পেজ ছাড়লে ছবিগুলো হারিয়ে যেতে পারে।",
  offline: "ইন্টারনেট নেই। সংযোগ এলে আবার চেষ্টা করো।",
  uploadNotConfigured: "ছবি আপলোড এখনো চালু হয়নি। স্যারকে জানাও।",
  alreadySubmitted: "তুমি এই পরীক্ষা আগেই জমা দিয়েছ।",
  resultPending: "স্যার এখনো নম্বর দেননি। নম্বর দিলে এখানে দেখতে পারবে।",
  resultScore: "তোমার নম্বর",
  teacherComment: "স্যারের মন্তব্য",
  yourPhotos: "তোমার জমা দেওয়া ছবি",
  viewLarge: "বড় করে দেখো",
  close: "বন্ধ করো",
  prev: "আগের",
  next: "পরের",
};
export const avatarText = {
  names: [
    "সিংহ",
    "বিড়াল",
    "পান্ডা",
    "পেঁচা",
    "শেয়াল",
    "খরগোশ",
    "বাঘ",
    "ভালুক",
    "ব্যাং",
    "শুশুক",
    "কোয়ালা",
    "পেঙ্গুইন",
  ],
};



export const forgotText = {
  link: "পাসওয়ার্ড ভুলে গেছ?",
  title: "পাসওয়ার্ড ভুলে গেছ?",
  intro: "চিন্তা করো না! স্যারকে জানালেই তিনি তোমাকে একটা নতুন পাসওয়ার্ড দিয়ে দেবেন।",
  step1: "নিচে তোমার নাম ও ফোন নম্বর লেখো।",
  step2: "“স্যারকে জানাও” বাটনে চাপ দাও। WhatsApp খুলবে।",
  step3: "স্যার নতুন পাসওয়ার্ড পাঠালে সেটা দিয়ে সাইন ইন করো। তারপর নিজের পছন্দের একটা পাসওয়ার্ড বানিয়ে নেবে।",
  nameLabel: "তোমার নাম",
  phoneLabel: "যে ফোন নম্বর দিয়ে সাইন ইন করো",
  button: "স্যারকে জানাও",
  required: "নাম আর ফোন নম্বর দুটোই লেখো।",
  noWhatsapp: "স্যারের WhatsApp নম্বর এখনো দেওয়া হয়নি। স্যারকে সরাসরি বলো।",
  back: "সাইন ইনে ফিরে যাও",
  messageTemplate: "আসসালামু আলাইকুম স্যার, আমি {name}। আমার ফোন নম্বর {phone}। আমি পাসওয়ার্ড ভুলে গেছি। দয়া করে নতুন পাসওয়ার্ড দিন।",
  resetMessageTemplate: "আসসালামু আলাইকুম {name}। তোমার নতুন সাময়িক পাসওয়ার্ড: {password}। এটা দিয়ে সাইন ইন করো, তারপর নিজের পছন্দের একটা নতুন পাসওয়ার্ড বানিয়ে নেবে। – Mamun's Learning Academy",
};

export function forgotMessage(name: string, phone: string): string {
  return forgotText.messageTemplate
    .replace("{name}", name)
    .replace("{phone}", phone);
}

export function resetMessage(name: string, password: string): string {
  return forgotText.resetMessageTemplate
    .replace("{name}", name)
    .replace("{password}", password);
}

export const changePasswordText = {
  title: "নতুন পাসওয়ার্ড বানাও",
  intro: "স্যার তোমাকে একটা সাময়িক পাসওয়ার্ড দিয়েছেন। এখন নিজের পছন্দের একটা পাসওয়ার্ড বানিয়ে নাও।",
  currentLabel: "সাময়িক পাসওয়ার্ড (যেটা স্যার দিয়েছেন)",
  newLabel: "নতুন পাসওয়ার্ড",
  confirmLabel: "নতুন পাসওয়ার্ড আবার লেখো",
  tip: "মনে রাখার মতো, কিন্তু অন্য কেউ আন্দাজ করতে পারবে না এমন পাসওয়ার্ড দাও।",
  mismatch: "দুটো পাসওয়ার্ড মিলছে না।",
  button: "পাসওয়ার্ড সেভ করো",
  saved: "পাসওয়ার্ড বদলে গেছে",
  signOut: "বের হও",
};
export const photoText = {
  title: "আমার ছবি",
  upload: "ছবি দাও",
  change: "ছবি বদলাও",
  remove: "ছবি সরাও",
  orAvatar: "অথবা একটা অবতার বেছে নাও",
  hint: "ছবিটা ছোট করে পাঠানো হবে, তাই নেট ধীর হলেও সমস্যা নেই।",
  compressing: "ছবি ছোট করা হচ্ছে…",
  uploading: "ছবি আপলোড হচ্ছে…",
  saved: "ছবি সেভ হয়েছে",
  removing: "\u099B\u09AC\u09BF \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u099A\u09CD\u099B\u09C7\u2026",
  removed: "ছবি সরানো হয়েছে",
  failed: "ছবি আপলোড করা যায়নি। আবার চেষ্টা করো।",
  notImage: "শুধু ছবি (JPG, PNG বা WebP) দাও।",
  tooBig: "ছবিটা অনেক বড়। ছোট একটা ছবি দাও।",
  notConfigured: "এখন ছবি আপলোড বন্ধ আছে। পরে চেষ্টা করো।",
  confirmRemove: "ছবি সরিয়ে দেবে? তখন কার্টুন অবতার দেখা যাবে।",
};
export const optionLetters = ["\u0995", "\u0996", "\u0997", "\u0998", "\u0999", "\u099A"];

export function formatTrueFalse(value: string): string {
  const v = value.trim().toLowerCase();
  if (v === "true") return examRunText.trueLabel;
  if (v === "false") return examRunText.falseLabel;
  return value;
}

export const errorPageText = {
  notFoundTitle: "\u09AA\u09C7\u099C\u099F\u09BE \u0996\u09C1\u0981\u099C\u09C7 \u09AA\u09BE\u0993\u09AF\u09BC\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF",
  notFoundText: "\u09A4\u09C1\u09AE\u09BF \u09AF\u09C7 \u09AA\u09C7\u099C\u099F\u09BE \u0996\u09C1\u0981\u099C\u099B \u09B8\u09C7\u099F\u09BE \u09A8\u09C7\u0987, \u0985\u09A5\u09AC\u09BE \u09B8\u09B0\u09BF\u09AF\u09BC\u09C7 \u09AB\u09C7\u09B2\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964",
  errorTitle: "\u0995\u09BF\u099B\u09C1 \u098F\u0995\u099F\u09BE \u0997\u09CB\u09B2\u09AE\u09BE\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
  errorText: "\u098F\u0995\u099F\u09C1 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB\u0964",
  retry: "\u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB",
  home: "\u09B9\u09CB\u09AE \u09AA\u09C7\u099C\u09C7 \u09AF\u09BE\u0993",
};

export const authLimitText = {
  rateLimited: "\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 \u0995\u09BF\u099B\u09C1\u0995\u09CD\u09B7\u09A3 \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB\u0964",
  rateLimitedMinutes: (minutes: number) =>
    `\u0985\u09A8\u09C7\u0995\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u09B9\u09AF\u09BC\u09C7\u099B\u09C7\u0964 ${minutes} \u09AE\u09BF\u09A8\u09BF\u099F \u09AA\u09B0\u09C7 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09CB\u0964`,
  passwordTooLong: "\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u0985\u09A8\u09C7\u0995 \u09AC\u09A1\u09BC \u09B9\u09AF\u09BC\u09C7 \u0997\u09C7\u099B\u09C7\u0964 \u099B\u09CB\u099F \u0995\u09B0\u09C7 \u09B2\u09C7\u0996\u09CB\u0964",
  mustChange: "\u0986\u0997\u09C7 \u09A8\u09A4\u09C1\u09A8 \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AC\u09BE\u09A8\u09BF\u09AF\u09BC\u09C7 \u09A8\u09BE\u0993\u0964",
};

export const serverMessages: Record<string, string> = {
  "Too many attempts. Please try again later.": authLimitText.rateLimited,
  "Password is too long": authLimitText.passwordTooLong,
  "Password change required": authLimitText.mustChange,
  "Add at least one photo of your answer sheet": "জমা দেওয়ার আগে অন্তত একটি ছবি যোগ করো।",
  "Photo upload is not configured": photoText.notConfigured,
  "New password must be different": "নতুন পাসওয়ার্ড আগেরটার মতো হতে পারবে না।",
  "Invalid photo": "ছবিটা ঠিক নেই, আবার দাও।",
  "Photo limit reached": "সর্বোচ্চ ছবির সীমা পূর্ণ হয়েছে।",
  "This exam does not use typed answers": "এই পরীক্ষায় ছবি দিয়ে উত্তর দিতে হবে।",
  "Your account is blocked. Please contact your teacher.": "তোমার অ্যাকাউন্ট বন্ধ করা আছে। স্যারের সাথে যোগাযোগ করো।",
  "Not signed in": "তুমি সাইন ইন করোনি।",
  "User no longer exists": "এই অ্যাকাউন্টটি আর নেই।",
  "Invalid or expired token": "সাইন ইনের সময় শেষ হয়েছে। আবার সাইন ইন করো।",
  "You do not have permission to do this": "এই কাজটি করার অনুমতি তোমার নেই।",
  "Name, email, phone and password are required": "নাম, ইমেইল, ফোন নম্বর আর পাসওয়ার্ড দিতে হবে।",
  "Name is required": "নাম দিতে হবে।",
  "Name must be between 2 and 60 characters": "নাম ২ থেকে ৬০ অক্ষরের মধ্যে হতে হবে।",
  "Phone is required": "ফোন নম্বর দিতে হবে।",
  "Password must be at least 6 characters": "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।",
  "An account with this email or phone already exists": "এই ইমেইল বা ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।",
  "An account with this phone already exists": "এই ফোন নম্বর দিয়ে আগেই অ্যাকাউন্ট খোলা আছে।",
  "Something went wrong": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করো।",
  "Email or phone and password are required": "ইমেইল বা ফোন নম্বর আর পাসওয়ার্ড দিতে হবে।",
  "Invalid email/phone or password": "ইমেইল/ফোন নম্বর বা পাসওয়ার্ড ঠিক নেই।",
  "Guardian phone must be a string": "অভিভাবকের ফোন নম্বর ঠিক নেই।",
  "Avatar must be a string": "ছবি বাছাই ঠিক নেই।",
  "Invalid avatar": "ছবি বাছাই ঠিক নেই।",
  "Current password and new password are required": "বর্তমান আর নতুন পাসওয়ার্ড দুটোই দিতে হবে।",
  "New password must be different from current password": "নতুন পাসওয়ার্ড আগেরটার থেকে আলাদা হতে হবে।",
  "Current password is incorrect": "বর্তমান পাসওয়ার্ড ঠিক নেই।",
  "Course not found": "কোর্স খুঁজে পাওয়া যায়নি।",
  "Exam not found": "পরীক্ষা খুঁজে পাওয়া যায়নি।",
  "This exam has not started yet": "এই পরীক্ষা এখনো শুরু হয়নি।",
  "This exam has ended": "এই পরীক্ষা শেষ হয়ে গেছে।",
  "You have no attempts left for this exam": "এই পরীক্ষায় আর অংশ নেওয়ার সুযোগ নেই।",
  "This exam has no questions yet": "এই পরীক্ষায় এখনো কোনো প্রশ্ন নেই।",
  "Your attempt is already starting. Please try again.": "তোমার পরীক্ষা শুরু হচ্ছে। একটু পরে আবার চেষ্টা করো।",
  "Attempt not found": "পরীক্ষার তথ্য খুঁজে পাওয়া যায়নি।",
  "answers must be an object": "উত্তর সেভ করা যায়নি। আবার চেষ্টা করো।",
  "Unknown question in answers": "উত্তর সেভ করা যায়নি। আবার চেষ্টা করো।",
  "This attempt is already submitted": "এই পরীক্ষা আগেই জমা দেওয়া হয়েছে।",
  "Time is over": "সময় শেষ হয়ে গেছে।",
  "Answer is too long": "উত্তরটি অনেক বড় হয়ে গেছে।",
  "Submit the attempt first": "আগে পরীক্ষা জমা দাও।",
};

export const timePeriodText = {
  morning: "সকাল",
  noon: "দুপুর",
  afternoon: "বিকাল",
  evening: "সন্ধ্যা",
  night: "রাত",
};
