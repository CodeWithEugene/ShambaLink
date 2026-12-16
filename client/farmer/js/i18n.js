// @ts-check
// English and Kiswahili for the page's own text. One table, no library. The chat writes
// in the language the farmer writes in.

/** @typedef {"en" | "sw"} Lang */

export const STRINGS = {
  en: {
    skip: "Skip to the main content",
    tagline: "Fair prices for farm inputs. Your budget stays yours.",
    demo: "Challenge demonstration. The three dealers are sample shops on their own websites with sample prices. Nothing is sold, charged or delivered.",
    heroTitle: "Compare real dealer prices. Never show your budget.",
    heroLead:
      "Tell the assistant what you need. It asks independent agro dealers, each on its own website, for quotes. Your browser compares them with a budget only you can see, and you reserve the best one.",
    step1Title: "Say what you need.",
    step1: "Seed, fertiliser or feed, and a delivery date.",
    step2Title: "Save your budget privately.",
    step2: "It stays in this tab. No AI model and no dealer ever sees it.",
    step3Title: "Approve each dealer.",
    step3: "A card asks before any dealer site is contacted.",
    step4Title: "Reserve the best fit.",
    step4: "You confirm here, then on the dealer's own site. Pay on delivery.",
    startChat: "Start with the assistant",
    needTitle: "1. What you need",
    needNote:
      'Set quantities here or tell the assistant, for example "seed and top dressing for two acres by Friday". Both update this form.',
    needLegend: "Items and quantities",
    needDate: "Deliver by",
    needSave: "Save my need",
    needEmpty: "No need saved yet.",
    needSaved: "Need saved: {items}. Deliver by {date}.",
    needNone: "Choose at least one item with a quantity.",
    budgetTitle: "2. Your budget, private",
    budgetNote:
      "Only this browser tab knows your budget. It is never put in the chat, never sent to an AI model and never sent to a dealer. It is cleared when you close the tab.",
    budgetLabel: "Most you will spend, in KSh",
    budgetSave: "Save privately",
    budgetSaved: "Saved privately in this tab: {amount}. Private to you.",
    budgetNone: "No budget saved. Quotes can be compared, but none can be reserved until you save one.",
    clearSession: "Clear everything in this tab",
    cleared: "Everything in this tab is cleared.",
    quotesTitle: "3. Quotes from dealers",
    quotesCaption: "Delivered totals checked against each dealer's published price list",
    colDealer: "Dealer",
    colTotal: "Delivered total",
    colDelivery: "Delivery",
    colStanding: "Fit",
    quotesNone: "No quotes yet. Save your need, then ask the dealers.",
    quotesBest: "Best fit: {dealer} at {total}.",
    quotesNoFit: "No quote fits yet. See each dealer's row for why.",
    quotesNoBudget: "Save a budget to see which quotes fit.",
    askQuotes: "Ask the dealers for quotes",
    askReserve: "Reserve the best fit",
    promptQuotes: "Please get quotes for my need from all the dealers.",
    promptReserve: "Please reserve the best quote that fits my budget.",
    standingBest: "Best fit",
    standingFits: "Fits",
    standingOver: "Over your budget by {amount}",
    standingOverNoBudget: "Save a budget to compare",
    standingIncomplete: "Missing items",
    standingLate: "Too late for your date",
    standingStale: "Out of date, ask again",
    deliveryLine: "{fee}, {window}",
    missingItem: "{name}: {status}",
    statusNotSold: "not sold here",
    statusShort: "only {stock} in stock",
    receiptTitle: "4. Your reservation",
    receiptLine: "Reservation {id} with {dealer}. Total {total}, delivery in {window}. Pay on delivery.",
    receiptCheck: "This number was checked against your approved reservation. Quote {ref}.",
    receiptLink: "Open the dealer's site",
    assistantTitle: "Ask ShambaLink",
    assistantLead:
      "The assistant fills in your need, asks the dealers after you approve each one, and reserves after you confirm. Write in English or Kiswahili.",
    assistantNote:
      "Your messages and the state above, without your budget, go to the AI provider in the settings below. This site pays for a daily allowance, or you can use your own key.",
    networkTitle: "Who talks to whom",
    networkLead:
      "Every dealer is a separate website with its own agent network. Your browser runs each dealer's agent after you approve it, and reads the dealer's public price list to check its quote.",
    connectedJson: "Connected networks, as published JSON",
    mapYou: "You, ShambaLink in this browser",
    mapNotAsked: "not asked yet",
    mapAllowed: "allowed",
    mapDeclined: "declined, not contacted",
    mapQuoted: "quote checked",
    mapReserved: "reserved",
    footerPrivacy:
      "Privacy. Your need goes to the AI provider and to the dealers you approve. Your budget never leaves this tab. Your name and phone are typed only on the dealer's own site. No cookies, no analytics.",
    footerOpen: "ShambaLink is an open agentic website for the Open Agentic Web Challenge. Dealers can publish their own site with",
  },
  sw: {
    skip: "Ruka hadi maudhui makuu",
    tagline: "Bei za haki za pembejeo. Bajeti yako ni siri yako.",
    demo: "Onyesho la shindano. Wauzaji watatu ni maduka ya mfano kwenye tovuti zao, wenye bei za mfano. Hakuna kinachouzwa, kulipwa wala kusafirishwa.",
    heroTitle: "Linganisha bei halisi za wauzaji. Usionyeshe bajeti yako kamwe.",
    heroLead:
      "Mwambie msaidizi unachohitaji. Anawauliza wauzaji huru wa pembejeo, kila mmoja kwenye tovuti yake, bei zao. Kivinjari chako kinazilinganisha na bajeti unayoiona wewe peke yako, kisha unahifadhi iliyo bora.",
    step1Title: "Sema unachohitaji.",
    step1: "Mbegu, mbolea au chakula cha mifugo, na tarehe ya kufikishiwa.",
    step2Title: "Hifadhi bajeti yako kwa siri.",
    step2: "Inabaki kwenye kichupo hiki. Hakuna AI wala muuzaji anayeiona.",
    step3Title: "Kubali kila muuzaji.",
    step3: "Kadi inakuuliza kabla tovuti ya muuzaji yeyote haijawasiliana.",
    step4Title: "Hifadhi inayofaa zaidi.",
    step4: "Unathibitisha hapa, kisha kwenye tovuti ya muuzaji. Lipa unapopokea.",
    startChat: "Anza na msaidizi",
    needTitle: "1. Unachohitaji",
    needNote:
      'Weka idadi hapa au mwambie msaidizi, kwa mfano "mbegu na mbolea ya kukuzia kwa ekari mbili kufikia Ijumaa". Zote zinasasisha fomu hii.',
    needLegend: "Bidhaa na idadi",
    needDate: "Fikisha kabla ya",
    needSave: "Hifadhi mahitaji yangu",
    needEmpty: "Bado hujahifadhi mahitaji.",
    needSaved: "Mahitaji yamehifadhiwa: {items}. Fikisha kabla ya {date}.",
    needNone: "Chagua angalau bidhaa moja na idadi yake.",
    budgetTitle: "2. Bajeti yako, siri",
    budgetNote:
      "Kichupo hiki cha kivinjari pekee ndicho kinachojua bajeti yako. Haiwekwi kwenye mazungumzo, haitumwi kwa AI wala kwa muuzaji. Inafutwa ukifunga kichupo.",
    budgetLabel: "Kiasi cha juu utakachotumia, kwa KSh",
    budgetSave: "Hifadhi kwa siri",
    budgetSaved: "Imehifadhiwa kwa siri kwenye kichupo hiki: {amount}. Ni yako peke yako.",
    budgetNone: "Hujahifadhi bajeti. Bei zinaweza kulinganishwa, lakini huwezi kuhifadhi bidhaa hadi uhifadhi bajeti.",
    clearSession: "Futa kila kitu kwenye kichupo hiki",
    cleared: "Kila kitu kwenye kichupo hiki kimefutwa.",
    quotesTitle: "3. Bei kutoka kwa wauzaji",
    quotesCaption: "Jumla hadi kufikishwa, zimekaguliwa dhidi ya orodha ya bei iliyochapishwa na kila muuzaji",
    colDealer: "Muuzaji",
    colTotal: "Jumla hadi kufikishwa",
    colDelivery: "Usafirishaji",
    colStanding: "Inafaa?",
    quotesNone: "Bado hakuna bei. Hifadhi mahitaji yako, kisha uwaulize wauzaji.",
    quotesBest: "Inayofaa zaidi: {dealer} kwa {total}.",
    quotesNoFit: "Bado hakuna bei inayofaa. Angalia safu ya kila muuzaji kujua sababu.",
    quotesNoBudget: "Hifadhi bajeti uone bei zipi zinafaa.",
    askQuotes: "Waulize wauzaji bei",
    askReserve: "Hifadhi inayofaa zaidi",
    promptQuotes: "Tafadhali niulizie bei za mahitaji yangu kwa wauzaji wote.",
    promptReserve: "Tafadhali hifadhi bei bora inayolingana na bajeti yangu.",
    standingBest: "Inafaa zaidi",
    standingFits: "Inafaa",
    standingOver: "Imezidi bajeti yako kwa {amount}",
    standingOverNoBudget: "Hifadhi bajeti ili kulinganisha",
    standingIncomplete: "Bidhaa zinakosekana",
    standingLate: "Imechelewa kwa tarehe yako",
    standingStale: "Imepitwa na wakati, uliza tena",
    deliveryLine: "{fee}, {window}",
    missingItem: "{name}: {status}",
    statusNotSold: "haiuzwi hapa",
    statusShort: "zipo {stock} tu",
    receiptTitle: "4. Uhifadhi wako",
    receiptLine: "Uhifadhi {id} kwa {dealer}. Jumla {total}, kufikishwa ndani ya {window}. Lipa unapopokea.",
    receiptCheck: "Namba hii imekaguliwa dhidi ya uhifadhi uliouidhinisha. Bei {ref}.",
    receiptLink: "Fungua tovuti ya muuzaji",
    assistantTitle: "Uliza ShambaLink",
    assistantLead:
      "Msaidizi anajaza mahitaji yako, anawauliza wauzaji baada ya kumkubali kila mmoja, na anahifadhi baada ya wewe kuthibitisha. Andika kwa Kiswahili au Kiingereza.",
    assistantNote:
      "Ujumbe wako na hali iliyo juu, bila bajeti yako, vinatumwa kwa mtoa huduma wa AI kwenye mipangilio hapa chini. Tovuti hii inalipia kiasi cha kila siku, au unaweza kutumia ufunguo wako.",
    networkTitle: "Nani anazungumza na nani",
    networkLead:
      "Kila muuzaji ni tovuti tofauti yenye mtandao wake wa mawakala. Kivinjari chako kinaendesha wakala wa kila muuzaji baada ya wewe kumkubali, na kinasoma orodha ya bei ya muuzaji ili kukagua bei yake.",
    connectedJson: "Mitandao iliyounganishwa, kama JSON iliyochapishwa",
    mapYou: "Wewe, ShambaLink kwenye kivinjari hiki",
    mapNotAsked: "bado hajaulizwa",
    mapAllowed: "amekubaliwa",
    mapDeclined: "amekataliwa, hajawasiliana",
    mapQuoted: "bei imekaguliwa",
    mapReserved: "imehifadhiwa",
    footerPrivacy:
      "Faragha. Mahitaji yako yanakwenda kwa mtoa huduma wa AI na kwa wauzaji unaowakubali. Bajeti yako haitoki kwenye kichupo hiki. Jina na simu yako unaviandika kwenye tovuti ya muuzaji pekee. Hakuna vidakuzi, hakuna ufuatiliaji.",
    footerOpen:
      "ShambaLink ni tovuti huru ya mawakala kwa shindano la Open Agentic Web Challenge. Wauzaji wanaweza kuchapisha tovuti yao kwa",
  },
};

/** @typedef {keyof typeof STRINGS.en} StringKey */

/**
 * Give a page string in a language, with {placeholders} filled.
 *
 * @param {Lang} lang The language.
 * @param {StringKey} key The string's key.
 * @param {Record<string, string | number>} [values] Values for the placeholders.
 * @returns {string} The text.
 */
export function t(lang, key, values = {}) {
  const text = STRINGS[lang][key] || STRINGS.en[key];
  return text.replace(/\{(\w+)\}/g, (_, name) => (name in values ? String(values[name]) : `{${name}}`));
}
