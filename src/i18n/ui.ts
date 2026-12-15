import type { Locale } from './config';

export interface UIStrings {
  siteTagline: string;
  skipToContent: string;
  nav: {
    primaryAria: string;
    mobileAria: string;
    tools: string;
    compare: string;
    useCases: string;
    learn: string;
    updates: string;
    about: string;
  };
  langSwitcher: {
    ariaLabel: string;
    switchToEn: string;
    switchToMy: string;
  };
  theme: {
    switchToLight: string;
    switchToDark: string;
  };
  searchModal: {
    triggerText: string;
    triggerAria: string;
    dialogAria: string;
    placeholder: string;
    closeAria: string;
    featuredHeading: string;
    matchesPrefix: string;
    emptyMessage: string;
  };
  home: {
    pageTitle: string;
    pageDescription: string;
    badge: string;
    heroLine1: string;
    heroAccent: string;
    heroSubtitle: string;
    heroSearchLabel: string;
    heroSearchPlaceholder: string;
    heroSearchButton: string;
    ctaCompare: string;
    ctaLearn: string;
    ctaUseCases: string;
    railAria: string;
    railHero: string;
    railShowcase: string;
    railCategories: string;
    railWorkflows: string;
    railFaq: string;
    showcaseEyebrow: string;
    showcaseTitle: string;
    showcaseSubtitle: string;
    viewAllPrefix: string;
    prevSlide: string;
    nextSlide: string;
    inspectTool: string;
    compareTool: string;
    categoriesEyebrow: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    useCasesTitle: string;
    allWorkflows: string;
    updatesTitle: string;
    allUpdates: string;
    readOfficial: string;
    readThirdParty: string;
    faqEyebrow: string;
    faqTitle: string;
    faqSubtitle: string;
  };
  directory: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    categoryLabel: string;
    allCategoriesPrefix: string;
    pricingAria: string;
    allPricing: string;
    showingPrefix: string;
    showingMiddle: string;
    showingSuffix: string;
    resetFilters: string;
    emptyTitle: string;
    emptySubtitle: string;
    byDeveloper: string;
    compare: string;
    selected: string;
    details: string;
    visitOfficialPrefix: string;
    compareBarSelected: string;
    compareBarHint: string;
    clear: string;
    compareNow: string;
    pricingLabels: Record<string, string>;
  };
  toolDetail: {
    backToDirectory: string;
    developedBy: string;
    verifiedOfficial: string;
    pendingVerification: string;
    visitOfficial: string;
    comparePrefix: string;
    coreCapabilities: string;
    practicalUseCases: string;
    strengths: string;
    limitations: string;
    pricingAndPlatforms: string;
    pricingLabel: string;
    platformsLabel: string;
    verificationSources: string;
    lastVerified: string;
    officialProduct: string;
    officialPricing: string;
    officialDocs: string;
    verificationStatus: string;
    pendingNotice: string;
  };
  compare: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    subtitle: string;
    addToolAria: string;
    addToolPlaceholder: string;
    removePrefix: string;
    attribute: string;
    category: string;
    pricingTier: string;
    platforms: string;
    keyStrengths: string;
    limitations: string;
    officialLink: string;
    visitPrefix: string;
  };
  useCases: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    subtitle: string;
    recommendedStack: string;
    workflowSteps: string;
  };
  learn: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    subtitle: string;
    exploreTools: string;
  };
  updates: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    subtitle: string;
  };
  about: {
    pageTitle: string;
    pageDescription: string;
    heading: string;
    intro: string;
    verificationTitle: string;
    verificationBody: string;
    privacyTitle: string;
    privacyBody: string;
    stewardshipTitle: string;
    stewardshipRole: string;
    stewardshipBody: string;
  };
  footer: {
    tagline: string;
    exploreHeading: string;
    learnTrustHeading: string;
    linkDirectory: string;
    linkCompare: string;
    linkUseCases: string;
    linkLearn: string;
    linkUpdates: string;
    linkAbout: string;
    copyrightSuffix: string;
    creatorCredit: string;
  };
}

export const UI_STRINGS: Record<Locale, UIStrings> = {
  en: {
    siteTagline: 'Compare AI tools by price, features and practical use.',
    skipToContent: 'Skip to main content',
    nav: {
      primaryAria: 'Primary navigation',
      mobileAria: 'Mobile quick navigation',
      tools: 'AI Directory',
      compare: 'Compare',
      useCases: 'Use Cases',
      learn: 'Learn',
      updates: 'Updates',
      about: 'About',
    },
    langSwitcher: {
      ariaLabel: 'Select language',
      switchToEn: 'Switch language to English',
      switchToMy: 'Switch language to Myanmar',
    },
    theme: {
      switchToLight: 'Switch to light theme',
      switchToDark: 'Switch to dark theme',
    },
    searchModal: {
      triggerText: 'Search AI tools...',
      triggerAria: 'Search AI tools',
      dialogAria: 'Search AI ATLAS',
      placeholder: 'Search by tool, category, pricing (Free, Open Source), or capability...',
      closeAria: 'Close search',
      featuredHeading: 'Featured AI Tools',
      matchesPrefix: 'Matches',
      emptyMessage: 'No matching tools found. Try searching "coding", "open source", or "video".',
    },
    home: {
      pageTitle: 'Compare AI tools by price and practical use',
      pageDescription: 'Search 30 AI tools by category and compare prices, strengths, supported platforms and limitations in English or Myanmar.',
      badge: '15 Categories · 30 Curated AI Tools · Bilingual EN / မြန်မာ',
      heroLine1: 'Compare AI tools by price and practical use',
      heroAccent: 'Artificial Intelligence.',
      heroSubtitle: 'Find tools for your work and compare prices, capabilities and limitations.',
      heroSearchLabel: 'Search AI tools',
      heroSearchPlaceholder: 'Search ChatGPT, Gemini, Ollama, coding, video, open source...',
      heroSearchButton: 'Search tools',
      ctaCompare: 'Compare Tools Side-by-Side',
      ctaLearn: 'Start Learning Tracks',
      ctaUseCases: 'Browse Role Workflows',
      railAria: 'Homepage sections',
      railHero: '01 Overview',
      railShowcase: '02 Showcase',
      railCategories: '03 Categories',
      railWorkflows: '04 Workflows',
      railFaq: '05 FAQ',
      showcaseEyebrow: '',
      showcaseTitle: 'AI tools',
      showcaseSubtitle: 'Browse tools by the work you need to do.',
      viewAllPrefix: 'View all 30',
      prevSlide: 'Previous featured tool',
      nextSlide: 'Next featured tool',
      inspectTool: 'Inspect Profile',
      compareTool: 'Compare',
      categoriesEyebrow: '',
      categoriesTitle: '15 AI Categories',
      categoriesSubtitle: 'Choose the category closest to your task.',
      useCasesTitle: 'Practical Use Cases',
      allWorkflows: 'All workflows',
      updatesTitle: 'AI Updates & Sources',
      allUpdates: 'All updates',
      readOfficial: 'Read official source ↗',
      readThirdParty: 'Read third-party analysis ↗',
      faqEyebrow: '',
      faqTitle: 'Frequently Asked Questions',
      faqSubtitle: 'Answers about the directory, tool information and Burmese model research.',
    },
    directory: {
      pageTitle: 'AI Tools Directory',
      pageDescription: 'Browse and filter 30 curated AI tools across 15 canonical categories with transparent verification status.',
      heading: 'AI Tools Directory',
      subtitle: 'Explore 30 curated AI tools organized across 15 categories. Filter by category, pricing model, or keyword, and select up to 4 tools to compare side-by-side.',
      searchPlaceholder: 'Filter 30 curated tools across 15 categories...',
      searchAria: 'Filter AI tools',
      categoryLabel: 'Category',
      allCategoriesPrefix: 'All 15 Categories',
      pricingAria: 'Filter by pricing model',
      allPricing: 'All Pricing',
      showingPrefix: 'Showing',
      showingMiddle: 'of',
      showingSuffix: 'curated AI tools',
      resetFilters: 'Reset filters',
      emptyTitle: 'No AI tools match your current filters.',
      emptySubtitle: 'Try switching pricing back to "All Pricing" or clearing your search query.',
      byDeveloper: 'by',
      compare: 'Compare',
      selected: 'Selected',
      details: 'Details',
      visitOfficialPrefix: 'Visit official website for',
      compareBarSelected: 'selected',
      compareBarHint: 'Select 2–4 tools to compare side-by-side',
      clear: 'Clear',
      compareNow: 'Compare Now',
      pricingLabels: {
        All: 'All Pricing',
        'Open Source': 'Open Source',
        'Source Available': 'Source Available',
        'Open Weights': 'Open Weights',
        Freemium: 'Freemium',
        Paid: 'Paid',
        Free: 'Free',
        Enterprise: 'Enterprise',
      },
    },
    toolDetail: {
      backToDirectory: '← Back to AI Directory',
      developedBy: 'Developed by',
      verifiedOfficial: 'Verified Official',
      pendingVerification: 'Pending Verification',
      visitOfficial: 'Visit Official Website ↗',
      comparePrefix: 'Compare',
      coreCapabilities: 'Core Capabilities',
      practicalUseCases: 'Practical Use Cases',
      strengths: 'Strengths',
      limitations: 'Limitations',
      pricingAndPlatforms: 'Pricing & Supported Platforms',
      pricingLabel: 'Pricing:',
      platformsLabel: 'Platforms:',
      verificationSources: 'Verification & Official Sources',
      lastVerified: 'Last Verified:',
      officialProduct: 'Official Product Information ↗',
      officialPricing: 'Official Pricing ↗',
      officialDocs: 'Official Documentation',
      verificationStatus: 'Verification Status',
      pendingNotice: 'This listing is curated from public product information and has not yet completed primary-source pricing and capability verification. Confirm current terms directly on the official website before making purchasing decisions.',
    },
    compare: {
      pageTitle: 'Compare AI Tools',
      pageDescription: 'Compare 2 to 4 AI tools side-by-side across pricing, platforms, strengths, and limitations.',
      heading: 'Interactive Tool Comparison',
      subtitle: 'Compare two to four tools by price, supported platforms, strengths and limitations.',
      addToolAria: 'Add a tool to compare',
      addToolPlaceholder: 'Add tool (up to 4)...',
      removePrefix: 'Remove',
      attribute: 'Attribute',
      category: 'Category',
      pricingTier: 'Pricing Tier',
      platforms: 'Platforms',
      keyStrengths: 'Key Strengths',
      limitations: 'Limitations',
      officialLink: 'Official Link',
      visitPrefix: 'Visit',
    },
    useCases: {
      pageTitle: 'Practical AI Use Cases',
      pageDescription: 'Role-based AI workflows and cost-conscious tool stacks for students, developers, creators, and businesses.',
      heading: 'Practical AI Use Cases',
      subtitle: 'Actionable multi-tool workflows designed for real students, developers, creators, and business teams.',
      recommendedStack: 'Recommended Stack',
      workflowSteps: 'Step-by-Step Workflow',
    },
    learn: {
      pageTitle: 'AI Learning Center',
      pageDescription: 'Progressive Beginner, Intermediate, and Advanced learning tracks for practical AI mastery.',
      heading: 'AI Learning Center',
      subtitle: 'Structured, jargon-free learning pathways from foundational prompting to local open-weight models and stateful AI agents.',
      exploreTools: 'View tools',
    },
    updates: {
      pageTitle: 'AI Updates & Sources',
      pageDescription: 'Source-linked AI announcements and ecosystem developments, with primary and third-party sources identified separately.',
      heading: 'AI Updates & Sources',
      subtitle: 'AI industry announcements and ecosystem changes, with links to the cited source for each item.',
    },
    about: {
      pageTitle: 'About & Editorial Standards',
      pageDescription: 'How AI ATLAS verifies AI tools, protects user privacy, and operates independently.',
      heading: 'About this site',
      intro: 'I started AI ATLAS because comparing AI tools often means opening separate product pages, pricing pages and language-support notes. I wanted one place to check what a tool does, what it costs, where it falls short and whether Burmese-language evidence exists.',
      verificationTitle: 'Verification Policy',
      verificationBody: 'Tool descriptions link to official product, pricing or help pages where available. Published research scores are labelled with their exact model version and are not presented as AI ATLAS hands-on tests.',
      privacyTitle: 'Privacy',
      privacyBody: 'You do not need to create an account to use the directory. Search and filter tools in your browser. The site remembers your light or dark theme on this device.',
      stewardshipTitle: 'About the creator',
      stewardshipRole: 'Creator and Maintainer — Aung Myint Mo',
      stewardshipBody: 'I maintain this directory independently. I separate product information from benchmark research and from hands-on tests, so readers can see where each result comes from.',
    },
    footer: {
      tagline: 'An independent directory for comparing AI tools.',
      exploreHeading: 'Explore',
      learnTrustHeading: 'Learn & Trust',
      linkDirectory: 'AI Tools Directory',
      linkCompare: 'Tool Comparison',
      linkUseCases: 'Practical Use Cases',
      linkLearn: 'Learning Center',
      linkUpdates: 'AI Updates & Sources',
      linkAbout: 'About this site',
      copyrightSuffix: 'AI ATLAS · Independent AI tool directory.',
      creatorCredit: 'Created and maintained by Aung Myint Mo.',
    },
  },
  my: {
    siteTagline: 'AI ကိရိယာများကို ဈေးနှုန်း၊ လုပ်ဆောင်ချက်နှင့် အသုံးဝင်မှုအလိုက် နှိုင်းယှဉ်ပါ။',
    skipToContent: 'အဓိကအကြောင်းအရာသို့ တိုက်ရိုက်သွားရန်',
    nav: {
      primaryAria: 'အဓိကလမ်းညွှန်မီနူး',
      mobileAria: 'မိုဘိုင်းအမြန်လမ်းညွှန်',
      tools: 'AI ကိရိယာများ',
      compare: 'နှိုင်းယှဉ်ရန်',
      useCases: 'အသုံးချမှုများ',
      learn: 'လေ့လာရန်',
      updates: 'သတင်းများ',
      about: 'ဤဆိုက်အကြောင်း',
    },
    langSwitcher: {
      ariaLabel: 'ဘာသာစကား ရွေးချယ်ရန်',
      switchToEn: 'အင်္ဂလိပ်ဘာသာသို့ ပြောင်းရန်',
      switchToMy: 'မြန်မာဘာသာသို့ ပြောင်းရန်',
    },
    theme: {
      switchToLight: 'အလင်းမြင်ကွင်း (Light theme) သို့ ပြောင်းရန်',
      switchToDark: 'အမှောင်မြင်ကွင်း (Dark theme) သို့ ပြောင်းရန်',
    },
    searchModal: {
      triggerText: 'AI ကိရိယာများ ရှာဖွေရန်...',
      triggerAria: 'AI ကိရိယာများ ရှာဖွေရန်',
      dialogAria: 'AI ATLAS တွင် ရှာဖွေရန်',
      placeholder: 'ကိရိယာအမည်၊ အမျိုးအစား၊ ဈေးနှုန်း (Free, Open Source) သို့မဟုတ် လုပ်ဆောင်ချက်ဖြင့် ရှာဖွေပါ...',
      closeAria: 'ရှာဖွေမှုပိတ်ရန်',
      featuredHeading: 'ထင်ရှားသော AI ကိရိယာများ',
      matchesPrefix: 'ကိုက်ညီသောရလဒ်များ',
      emptyMessage: 'ကိုက်ညီသော AI ကိရိယာ မတွေ့ပါ။ "coding", "open source", သို့မဟုတ် "video" စသည်ဖြင့် စမ်းသပ်ရှာဖွေကြည့်ပါ။',
    },
    home: {
      pageTitle: 'ဉာဏ်ရည်တု (Artificial Intelligence) ကမ္ဘာကို စူးစမ်းလေ့လာပါ',
      pageDescription: 'ခေတ်မီ AI ကိရိယာများကို အင်္ဂလိပ်–မြန်မာ နှစ်ဘာသာဖြင့် လွတ်လပ်စွာ ရှာဖွေလေ့လာ၊ နှိုင်းယှဉ်ပြီး လက်တွေ့အသုံးချနိုင်သော AI ATLAS ပလက်ဖောင်း။',
      badge: 'အမျိုးအစား ၁၅ ခု · စိစစ်ရွေးချယ်ထားသော AI ကိရိယာ ၃၀ · EN / မြန်မာ',
      heroLine1: 'ဉာဏ်ရည်တု (AI) ကမ္ဘာကို',
      heroAccent: 'စနစ်တကျ ရှာဖွေလေ့လာပါ။',
      heroSubtitle: 'ယုံကြည်စိတ်ချရသော AI ကိရိယာများကို ရှာဖွေတွေ့ရှိကာ အားသာချက်နှင့် ကန့်သတ်ချက်များကို ပွင့်လင်းစွာ နှိုင်းယှဉ်ပြီး လက်တွေ့လုပ်ငန်းခွင်တွင် အသုံးချနိုင်ရန် စုစည်းထားပါတယ်။',
      heroSearchLabel: 'AI ကိရိယာများ ရှာဖွေရန်',
      heroSearchPlaceholder: 'ChatGPT, Gemini, Ollama, coding, video, open source စသည်ဖြင့် ရှာဖွေပါ...',
      heroSearchButton: 'ကိရိယာများ ရှာဖွေရန်',
      ctaCompare: 'ကိရိယာများ ယှဉ်တွဲနှိုင်းယှဉ်ရန်',
      ctaLearn: 'လေ့လာရေးလမ်းကြောင်း စတင်ရန်',
      ctaUseCases: 'လုပ်ငန်းကဏ္ဍအလိုက် အသုံးချမှုများ',
      railAria: 'ပင်မစာမျက်နှာ အပိုင်းများ',
      railHero: '၀၁ မိတ်ဆက်',
      railShowcase: '၀၂ ထင်ရှားကိရိယာ',
      railCategories: '၀၃ အမျိုးအစားများ',
      railWorkflows: '၀၄ အသုံးချမှုများ',
      railFaq: '၀၅ မေးလေ့ရှိသောမေးခွန်း',
      showcaseEyebrow: 'စိစစ်ရွေးချယ်ထားသော ကိရိယာများ',
      showcaseTitle: 'ထင်ရှားသော AI ပလက်ဖောင်းများ',
      showcaseSubtitle: 'စကားပြော AI၊ ကုဒ်ရေးသားမှု၊ သုတေသန၊ ဖန်တီးမှုမီဒီယာနှင့် စက်တွင်းသုံး Open-Weight မော်ဒယ်များကို စိစစ်မှုအခြေအနေနှင့်တကွ ဖော်ပြထားပါတယ်။',
      viewAllPrefix: '၃၀ လုံး ကြည့်ရှုရန်',
      prevSlide: 'ယခင်ထင်ရှားကိရိယာ',
      nextSlide: 'နောက်ထင်ရှားကိရိယာ',
      inspectTool: 'အသေးစိတ်ကြည့်ရန်',
      compareTool: 'နှိုင်းယှဉ်ရန်',
      categoriesEyebrow: 'စနစ်တကျ ဖွဲ့စည်းထားသော ကဏ္ဍများ',
      categoriesTitle: 'AI အမျိုးအစား ၁၅ ခု',
      categoriesSubtitle: 'လုပ်ဆောင်နိုင်စွမ်းနှင့် လက်တွေ့လုပ်ငန်းလိုအပ်ချက်အလိုက် AI ကိရိယာများကို အလွယ်တကူ ရှာဖွေနိုင်ပါတယ်။',
      useCasesTitle: 'လက်တွေ့အသုံးချမှုများ',
      allWorkflows: 'အသုံးချမှုအားလုံး',
      updatesTitle: 'AI သတင်းနှင့် ရင်းမြစ်များ',
      allUpdates: 'သတင်းအားလုံး',
      readOfficial: 'တရားဝင်ရင်းမြစ် ဖတ်ရန်',
      readThirdParty: 'သုံးသပ်ချက် ဖတ်ရန်',
      faqEyebrow: 'ရှင်းလင်းချက်နှင့် စံနှုန်းများ',
      faqTitle: 'မေးလေ့ရှိသော မေးခွန်းများ (FAQ)',
      faqSubtitle: 'AI ATLAS ၏ ရွေးချယ်စိစစ်မှုစံနှုန်း၊ ကိုယ်ရေးအချက်အလက်လုံခြုံမှုနှင့် အင်္ဂလိပ်–မြန်မာ နှစ်ဘာသာ အသုံးပြုပုံဆိုင်ရာ အဓိကမေးခွန်းများ။',
    },
    directory: {
      pageTitle: 'AI ကိရိယာများ လမ်းညွှန်',
      pageDescription: 'အမျိုးအစား ၁၅ ခုအောက်ရှိ စိစစ်ရွေးချယ်ထားသော AI ကိရိယာ ၃၀ ကို ဈေးနှုန်း၊ ကဏ္ဍနှင့် စကားလုံးဖြင့် ရှာဖွေစစ်ထုတ်နိုင်ပါတယ်။',
      heading: 'AI ကိရိယာများ လမ်းညွှန်',
      subtitle: 'အမျိုးအစား ၁၅ ခုဖြင့် စနစ်တကျ စုစည်းထားသော AI ကိရိယာ ၃၀ ကို အမျိုးအစား၊ ဈေးနှုန်းပုံစံ သို့မဟုတ် အင်္ဂလိပ်/မြန်မာ စကားလုံးဖြင့် ရှာဖွေပြီး ၄ ခုအထိ ယှဉ်တွဲနှိုင်းယှဉ်နိုင်ပါတယ်။',
      searchPlaceholder: 'AI ကိရိယာ ၃၀ ထဲမှ အမည်၊ အမျိုးအစား သို့မဟုတ် လုပ်ဆောင်ချက်ဖြင့် ရှာဖွေပါ...',
      searchAria: 'AI ကိရိယာများ စစ်ထုတ်ရန်',
      categoryLabel: 'အမျိုးအစား',
      allCategoriesPrefix: 'အမျိုးအစား ၁၅ ခုလုံး',
      pricingAria: 'ဈေးနှုန်းပုံစံဖြင့် စစ်ထုတ်ရန်',
      allPricing: 'ဈေးနှုန်းအားလုံး',
      showingPrefix: 'စုစုပေါင်း AI ကိရိယာ',
      showingMiddle: 'ခုအနက်',
      showingSuffix: 'ခု ဖော်ပြထားပါတယ်',
      resetFilters: 'စစ်ထုတ်မှုများ ပြန်လည်သတ်မှတ်ရန်',
      emptyTitle: 'လက်ရှိစစ်ထုတ်မှုနှင့် ကိုက်ညီသော AI ကိရိယာ မတွေ့ပါ။',
      emptySubtitle: 'ဈေးနှုန်းကို "ဈေးနှုန်းအားလုံး" သို့ ပြန်ပြောင်းခြင်း သို့မဟုတ် ရှာဖွေစာသားကို ရှင်းလင်းခြင်းဖြင့် ထပ်မံစမ်းသပ်ကြည့်ပါ။',
      byDeveloper: 'ဖန်တီးသူ:',
      compare: 'နှိုင်းယှဉ်ရန်',
      selected: 'ရွေးချယ်ပြီး',
      details: 'အသေးစိတ်',
      visitOfficialPrefix: 'တရားဝင်ဝဘ်ဆိုက်သို့ သွားရန်:',
      compareBarSelected: 'ခု ရွေးချယ်ထားသည်',
      compareBarHint: 'ယှဉ်တွဲနှိုင်းယှဉ်ရန် ၂ ခုမှ ၄ ခုအထိ ရွေးချယ်ပါ',
      clear: 'ရှင်းလင်းရန်',
      compareNow: 'ယခုနှိုင်းယှဉ်ရန်',
      pricingLabels: {
        All: 'ဈေးနှုန်းအားလုံး',
        'Open Source': 'Open Source (အခမဲ့ကုဒ်ဖွင့်)',
        'Source Available': 'Source Available (ရင်းမြစ်ကြည့်ရှုနိုင်)',
        'Open Weights': 'Open Weights (model weight ရရှိနိုင်)',
        Freemium: 'Freemium (အခမဲ့ + အခပေး)',
        Paid: 'အခပေး (Paid)',
        Free: 'အခမဲ့ (Free)',
        Enterprise: 'လုပ်ငန်းကြီး (Enterprise)',
      },
    },
    toolDetail: {
      backToDirectory: 'ကိရိယာစာရင်းသို့ ပြန်ရန်',
      developedBy: 'တီထွင်ဖန်တီးသူ:',
      verifiedOfficial: 'တရားဝင်ရင်းမြစ်',
      pendingVerification: 'စစ်ဆေးရန်ကျန်ရှိ',
      visitOfficial: 'တရားဝင်ဝဘ်ဆိုက်သို့ သွားရန်',
      comparePrefix: 'နှိုင်းယှဉ်ရန်:',
      coreCapabilities: 'အဓိကလုပ်ဆောင်နိုင်စွမ်းများ',
      practicalUseCases: 'လက်တွေ့အသုံးချနိုင်ပုံများ',
      strengths: 'အားသာချက်များ',
      limitations: 'ကန့်သတ်ချက်များ',
      pricingAndPlatforms: 'ဈေးနှုန်းနှင့် အသုံးပြုနိုင်သော ပလက်ဖောင်းများ',
      pricingLabel: 'ဈေးနှုန်း:',
      platformsLabel: 'ပလက်ဖောင်းများ:',
      verificationSources: 'တရားဝင်ရင်းမြစ်များ',
      lastVerified: 'နောက်ဆုံးစိစစ်ရက်:',
      officialProduct: 'တရားဝင်ထုတ်ကုန်အချက်အလက် ↗',
      officialPricing: 'တရားဝင်ဈေးနှုန်းစာမျက်နှာ ↗',
      officialDocs: 'တရားဝင်အသုံးပြုလမ်းညွှန်',
      verificationStatus: 'စိစစ်မှုအခြေအနေ',
      pendingNotice: 'ဤအချက်အလက်ကို အများပြည်သူရရှိနိုင်သော ထုတ်ကုန်အချက်အလက်များမှ စုစည်းထားခြင်းဖြစ်ပြီး မူရင်းတရားဝင်ဈေးနှုန်းနှင့် လုပ်ဆောင်ချက်စိစစ်မှု မပြီးပြတ်သေးပါ။ ဝယ်ယူအသုံးပြုခြင်းမပြုမီ တရားဝင်ဝဘ်ဆိုက်တွင် နောက်ဆုံးအခြေအနေကို တိုက်ရိုက်အတည်ပြုပါ။',
    },
    compare: {
      pageTitle: 'AI ကိရိယာများ နှိုင်းယှဉ်ရန်',
      pageDescription: 'AI ကိရိယာ ၂ ခုမှ ၄ ခုအထိကို ဈေးနှုန်း၊ ပလက်ဖောင်း၊ အားသာချက်နှင့် ကန့်သတ်ချက်များအလိုက် ယှဉ်တွဲနှိုင်းယှဉ်နိုင်ပါတယ်။',
      heading: 'AI ကိရိယာများ ယှဉ်တွဲနှိုင်းယှဉ်မှု',
      subtitle: 'AI ပလက်ဖောင်း ၂ ခုမှ ၄ ခုအထိကို ဈေးနှုန်းပုံစံ၊ အသုံးပြုနိုင်သော စက်ပစ္စည်းများ၊ အားသာချက်နှင့် ကန့်သတ်ချက်များအလိုက် တိုက်ရိုက်နှိုင်းယှဉ်လေ့လာပါ။',
      addToolAria: 'နှိုင်းယှဉ်ရန် ကိရိယာထပ်ထည့်ရန်',
      addToolPlaceholder: 'ကိရိယာထပ်ထည့်ရန် (၄ ခုအထိ)...',
      removePrefix: 'ဖယ်ရှားရန်:',
      attribute: 'နှိုင်းယှဉ်ချက်',
      category: 'အမျိုးအစား',
      pricingTier: 'ဈေးနှုန်းပုံစံ',
      platforms: 'ပလက်ဖောင်းများ',
      keyStrengths: 'အဓိကအားသာချက်များ',
      limitations: 'ကန့်သတ်ချက်များ',
      officialLink: 'တရားဝင်လင့်ခ်',
      visitPrefix: 'သွားရန်:',
    },
    useCases: {
      pageTitle: 'လက်တွေ့ AI အသုံးချမှုများ',
      pageDescription: 'ကျောင်းသားများ၊ ဆော့ဖ်ဝဲအင်ဂျင်နီယာများ၊ ဖန်တီးသူများနှင့် လုပ်ငန်းရှင်များအတွက် လက်တွေ့ AI အသုံးချမှုလမ်းညွှန်များ။',
      heading: 'လက်တွေ့ AI အသုံးချမှုများ',
      subtitle: 'ကျောင်းသားများ၊ Developer များ၊ ဖန်တီးသူများနှင့် စီးပွားရေးလုပ်ငန်းများအတွက် ကုန်ကျစရိတ်သက်သာပြီး ထိရောက်သော AI ကိရိယာတွဲဖက်အသုံးချမှုများ။',
      recommendedStack: 'အကြံပြုထားသော ကိရိယာအစုအဖွဲ့',
      workflowSteps: 'အဆင့်ဆင့် လုပ်ဆောင်ပုံ',
    },
    learn: {
      pageTitle: 'AI လေ့လာရေးစင်တာ',
      pageDescription: 'အခြေခံ Prompting မှစ၍ စက်တွင်းသုံး Open-Weight မော်ဒယ်များနှင့် AI Agent များအထိ စနစ်တကျ လေ့လာနိုင်သော သင်ခန်းစာလမ်းကြောင်းများ။',
      heading: 'AI လေ့လာရေးစင်တာ',
      subtitle: 'အခြေခံအသုံးပြုမှုမှသည် လက်တွေ့လုပ်ငန်းအလိုအလျောက်စနစ်နှင့် စက်တွင်းသုံး Open-Weight AI မော်ဒယ်များအထိ အဆင့်ဆင့် လေ့လာနိုင်ပါတယ်။',
      exploreTools: 'အကြံပြုကိရိယာများ ကြည့်ရှုရန် →',
    },
    updates: {
      pageTitle: 'AI သတင်းနှင့် ရင်းမြစ်များ',
      pageDescription: 'AI နည်းပညာဆိုင်ရာ သတင်းများနှင့် သက်ဆိုင်ရာ မူရင်း သို့မဟုတ် တတိယပါတီ ရင်းမြစ်လင့်ခ်များ။',
      heading: 'AI သတင်းနှင့် ရင်းမြစ်များ',
      subtitle: 'သတင်းတစ်ခုစီအတွက် ကိုးကားထားသော မူရင်း သို့မဟုတ် တတိယပါတီ ရင်းမြစ်ကို သီးခြားဖော်ပြထားပါတယ်။',
    },
    about: {
      pageTitle: 'ဤဆိုက်အကြောင်း | AI ATLAS',
      pageDescription: 'ဒီဆိုက်ကို ဘာကြောင့် ဖန်တီးထားသလဲ၊ ကိရိယာအချက်အလက်များကို ဘယ်လိုစစ်ဆေးသလဲ။',
      heading: 'ဤဆိုက်အကြောင်း',
      intro: 'AI ကိရိယာတစ်ခုရွေးဖို့ product စာမျက်နှာ၊ ဈေးနှုန်းစာမျက်နှာနဲ့ ဘာသာစကားပံ့ပိုးမှုအချက်အလက်တွေကို နေရာခွဲပြီး လိုက်ရှာရတတ်ပါတယ်။ အဲဒီအချက်တွေကို တစ်နေရာတည်းမှာ နှိုင်းယှဉ်နိုင်ဖို့ ဒီဆိုက်ကို စတင်ခဲ့ပါတယ်။ ကိရိယာတစ်ခုစီ ဘာလုပ်နိုင်လဲ၊ ဘယ်နေရာမှာ ကန့်သတ်ချက်ရှိလဲ၊ မြန်မာစာအတွက် ဘယ်လိုအထောက်အထားရှိလဲဆိုတာကို သိသာစေချင်ပါတယ်။',
      verificationTitle: 'ကိရိယာအချက်အလက်များကို ဘယ်လိုစစ်သလဲ',
      verificationBody: 'ရနိုင်သမျှ တရားဝင် product၊ pricing နဲ့ help စာမျက်နှာတွေကို ချိတ်ထားပါတယ်။ ပြင်ပသုတေသနရမှတ်ကို model version အတိအကျနဲ့ ဖော်ပြပြီး AI ATLAS ကိုယ်တိုင် စမ်းသပ်ထားတဲ့ရလဒ်နဲ့ မရောထွေးစေပါဘူး။',
      privacyTitle: 'ကိုယ်ရေးအချက်အလက်',
      privacyBody: 'ဒီဆိုက်ကို အသုံးပြုဖို့ account ဖွင့်စရာမလိုပါဘူး။ Tool တွေကို browser ထဲမှာပဲ ရှာဖွေစစ်ထုတ်နိုင်ပြီး Light/Dark ရွေးချယ်မှုကို ဒီစက်ထဲမှာ မှတ်ထားပါတယ်။',
      stewardshipTitle: 'ဖန်တီးသူအကြောင်း',
      stewardshipRole: 'ဖန်တီးသူနှင့် ထိန်းသိမ်းစောင့်ရှောက်သူ ၊  Aung Myint Mo',
      stewardshipBody: 'ဒီစာရင်းကို Aung Myint Mo က ကိုယ်တိုင် ထိန်းသိမ်းထားပါတယ်။ Tool အချက်အလက်၊ ပြင်ပ benchmark ရလဒ်နဲ့ ကိုယ်တိုင်စမ်းသပ်ချက်တွေကို သီးခြားခွဲပြထားပါတယ်။',
    },
    footer: {
      tagline: 'AI ကိရိယာများကို ရှာဖွေ နှိုင်းယှဉ်ရန်။',
      exploreHeading: 'စူးစမ်းလေ့လာရန်',
      learnTrustHeading: 'လေ့လာမှုနှင့် ယုံကြည်စိတ်ချမှု',
      linkDirectory: 'AI ကိရိယာများ လမ်းညွှန်',
      linkCompare: 'ကိရိယာနှိုင်းယှဉ်မှု',
      linkUseCases: 'လက်တွေ့အသုံးချမှုများ',
      linkLearn: 'လေ့လာရေးစင်တာ',
      linkUpdates: 'AI သတင်းနှင့် ရင်းမြစ်များ',
      linkAbout: 'ဤဆိုက်အကြောင်း',
      copyrightSuffix: 'AI ATLAS · AI ကိရိယာရှာဖွေရေးနှင့် နှိုင်းယှဉ်ရေးဆိုက်။',
      creatorCredit: 'Aung Myint Mo မှ ဖန်တီးထိန်းသိမ်းပါတယ်။',
    },
  },
};
