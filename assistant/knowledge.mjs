import {details, contextualAnswer} from './details.mjs';
  const topics = [
    [/\bchaska\s*box\b/, 'ChaskaBox covers e-commerce development, catalogue management, technical SEO, AI-assisted product search and business operations automation.', '#chaskabox', 'Open ChaskaBox'],
    [/\bbandagi\b/, 'Bandagi Ka Safar showcases visual branding and digital storytelling for Islamic content.', '#bandagi', 'Open Bandagi Ka Safar'],
    [/\b(youtube|ffmpeg|caption|narration)\b/, 'YouTube Automation Agents is an experimental workflow for scripting, narration, captions and video rendering.', '#youtube-automation', 'Open the automation project'],
    [/\b(price|pricing|budget|quote|cost|rates?|timeline|contact|whatsapp|hire|email|rabta|kitne|kitna|kitny|charges|qeemat|kharcha|raqam)\b/, 'Share your goals, deadline and budget range so Mirza can discuss the scope and quote.', '#contact', 'Contact Mirza'],
    [/\b(e[- ]?commerce|stores?|shops?|websites?|web|seo|dukaan)\b/, 'Mirza builds responsive portfolios, business websites, landing pages and e-commerce sites. Website redesign, customization and technical SEO are also available.', '#services', 'See web development'],
    [/\b(writing|documentation|sop|manual|guide|cv|resume)\b/, 'Mirza prepares SOPs, manuals, user guides, training material and business documentation. CVs and cover letters are available under professional branding.', '#services', 'See writing services'],
    [/\b(source|sourcing|supplier|buyer|b2b|recycling)\b/, 'B2B sourcing includes buyer and supplier identification, international market research, and scrap and recycling research.', '#services', 'See sourcing services'],
    [/\b(automation|agent|workflow)\b/, 'Mirza can help scope AI-assisted workflows, research automation, productivity tools and digital product prototypes.', '#services', 'See automation services'],
    [/\b(projects?|portfolio|case study|work samples?|examples?)\b/, 'Explore ChaskaBox, YouTube Automation Agents, Bandagi Ka Safar, and Business Productivity & Documentation.', '#projects', 'View projects'],
    [/(?:\b(?:education|degree|studied|qualification|economics|statistics|taleem|parhai)\b|تعلیم)/, 'Mirza Rameez holds a BSc in Economics and Statistics. His academic background supports research, data interpretation and business decision-making.', '#about', 'Read about Mirza'],
    [/(?:\b(?:experience|alif group|employment|background|career|tajurba)\b|تجربہ)/, 'Mirza works on freelance AI-assisted web development and technical writing. He also supports commission-based international B2B sourcing and market research through ALIF GROUP.', '#experience', 'See experience'],
    [/(?:\b(?:who is (?:mirza|rameez)|about (?:mirza|rameez)|rameez (?:kaun|kon|kya)|(?:kaun|kon) hai rameez|bio|biography|based|country|pakistan)\b|مرزا رمیض)/, 'Mirza Rameez is an AI-assisted web developer, technical writer and B2B sourcing professional based in Pakistan. He combines technology, research and business thinking to build websites, documentation and practical digital workflows.', '#about', 'Read about Mirza'],
    [/\b(services?|branding)\b/, 'Mirza offers AI-assisted web development, technical writing, automation, B2B sourcing and professional branding.', '#services', 'View services'],
    [/(?:mirzarameez\.com|\b(?:domain(?: name)?|(?:website|web site|site|portfolio)(?:'s)? (?:link|url|address)|official (?:website|site|portfolio)|(?:link|url|address) (?:to|of|for) (?:your |his |mirza(?: rameez)?(?:'s)? )?(?:website|site|portfolio)|(?:what(?: is|'s)|where is) (?:your|his|mirza(?: rameez)?(?:'s)?) (?:website|site|portfolio)|(?:share|send|give|show)(?: me)? (?:your|his|the) (?:website|site|portfolio)|(?:where can i (?:find|visit|see|access)|how (?:can|do) i (?:find|visit|open|access)) (?:your|his|the) (?:website|site|portfolio)|(?:website|portfolio) ka (?:link|url|address))\b|ویب سائٹ کا لنک|ڈومین)/i, 'Mirza Rameez’s official portfolio is https://mirzarameez.com/. Explore his services, projects and experience there. The WordPress Insights blog remains separate.', 'https://mirzarameez.com/', 'Open official portfolio']
  ];
  const urdu = [
    'چسکا باکس ایک ای کامرس پروجیکٹ ہے۔ اس میں پروڈکٹ کیٹلاگ، تکنیکی ایس ای او، ذہین سرچ اور کاروباری کاموں کی آٹومیشن شامل ہے۔',
    'بندگی کا سفر اسلامی مواد کے لیے بصری برانڈنگ اور ڈیجیٹل کہانی سنانے کا پروجیکٹ ہے۔',
    'یوٹیوب آٹومیشن ایجنٹس ایک تجرباتی پروجیکٹ ہے۔ اس میں اسکرپٹ، آواز، کیپشن اور ویڈیو رینڈرنگ کے مراحل شامل ہیں۔',
    'اپنے پروجیکٹ کا مقصد، مطلوبہ تاریخ اور بجٹ بتا دیں تاکہ مرزا رمیض کام کی تفصیل اور قیمت پر بات کر سکیں۔',
    'مرزا رمیض ریسپانسیو پورٹ فولیو، کاروباری ویب سائٹس، لینڈنگ پیجز اور آن لائن اسٹور بناتے ہیں۔ ری ڈیزائن اور تکنیکی ایس ای او کی خدمات بھی دستیاب ہیں۔',
    'مرزا رمیض ایس او پیز، یوزر گائیڈز، تربیتی مواد اور کاروباری دستاویزات تیار کرتے ہیں۔ سی وی اور کور لیٹر بھی بناتے ہیں۔',
    'بی ٹو بی سورسنگ میں خریدار اور سپلائر کی تلاش، بین الاقوامی مارکیٹ ریسرچ اور ری سائیکلنگ کی صنعت پر تحقیق شامل ہے۔',
    'مرزا رمیض اے آئی ورک فلو، ریسرچ آٹومیشن، پیداواری ٹولز اور ڈیجیٹل پروٹوٹائپس کی منصوبہ بندی میں مدد کر سکتے ہیں۔',
    'منتخب پروجیکٹس میں چسکا باکس، یوٹیوب آٹومیشن ایجنٹس، بندگی کا سفر اور کاروباری دستاویزات شامل ہیں۔',
    'مرزا رمیض نے معاشیات اور شماریات میں بی ایس سی کی ہے۔',
    'مرزا رمیض فری لانس ویب ڈیولپمنٹ اور ٹیکنیکل رائٹنگ کرتے ہیں۔ وہ الف گروپ کے ذریعے کمیشن کی بنیاد پر بی ٹو بی سورسنگ اور مارکیٹ ریسرچ میں بھی معاونت کرتے ہیں۔',
    'مرزا رمیض پاکستان سے تعلق رکھنے والے اے آئی ویب ڈیولپر، ٹیکنیکل رائٹر اور بی ٹو بی سورسنگ پروفیشنل ہیں۔ وہ ویب سائٹس، دستاویزات اور ڈیجیٹل ورک فلو بناتے ہیں۔',
    'خدمات میں اے آئی ویب ڈیولپمنٹ، ٹیکنیکل رائٹنگ، آٹومیشن، بی ٹو بی سورسنگ اور پروفیشنل برانڈنگ شامل ہیں۔',
    'مرزا رمیض کی آفیشل پورٹ فولیو ویب سائٹ https://mirzarameez.com/ ہے۔ خدمات، پروجیکٹس اور تجربے کی تفصیلات وہاں دیکھیں۔ ورڈپریس بلاگ الگ ہے۔'
  ];

const romans = [
  'ChaskaBox mein e-commerce development, catalogue, technical SEO, AI search aur business workflow automation shamil hain.',
  'Bandagi Ka Safar Islami content ke liye visual branding aur digital storytelling ka project hai.',
  'YouTube Automation Agents ek tajribati workflow hai jisme scripts, narration, captions aur video rendering shamil hain.',
  'Project ka maqsad, deadline aur budget range share karein. Mirza se scope aur quote confirm karein.',
  'Mirza responsive portfolios, business websites, landing pages aur online stores banate hain. Redesign aur technical SEO bhi services mein hain.',
  'Mirza SOPs, manuals, user guides, training aur business documentation tayyar karte hain. CV aur cover letter professional branding mein aate hain.',
  'B2B sourcing mein buyers aur suppliers ki talash, international market research aur recycling industry research shamil hai.',
  'Mirza AI-assisted workflows, research automation aur digital prototypes ka scope tay karne mein madad karte hain.',
  'ChaskaBox, YouTube Automation Agents, Bandagi Ka Safar aur Business Productivity & Documentation dekhein.',
  'Mirza Rameez ne Economics aur Statistics mein BSc ki hai.',
  'Mirza freelance AI-assisted web development aur technical writing karte hain. ALIF GROUP ke saath commission-based B2B sourcing mein madad karte hain.',
  'Mirza Rameez Pakistan se AI-assisted web developer, technical writer aur B2B sourcing professional hain.',
  'Services mein AI-assisted web development, technical writing, automation, B2B sourcing aur professional branding shamil hain.',
  'Mirza Rameez ka official portfolio https://mirzarameez.com/ hai. WordPress Insights blog alag hai.'
];
const ids = ['chaskabox','bandagi','youtube','contact','web','writing','sourcing','automation','projects','education','experience','bio','services','domain'];
export const facts = Object.freeze(Object.fromEntries(topics.map((row, i) => [ids[i], Object.freeze({
  en: row[1], ur: urdu[i], roman: romans[i], href: row[2], label: row[3]
})])));
const romanSalaam = /\b(?:a[sz]{1,2}[ -]?(?:salaam|salam)[ -]?[ou]?[ -]?ala(?:i|y)kum|(?:salaam|salam)[ -]?[ou]?[ -]?ala(?:i|y)kum|a[sz]{1,2}alaam?u?[ -]+ala(?:i|y)kum)\b/i;
function isSalaamGreeting(value) {
  const plain = value.replace(/[!,.:?،۔؟]+/gu,' ').replace(/\s+/g,' ').trim();
  if (/^(?:(?:hello|hi|hey) )?(?:السلام علیکم|اسلام علیکم|سلام علیکم|سلام)(?: (?:hello|hi|hey))?$/iu.test(plain)) return true;
  return /^(?:(?:hello|hi|hey) )?(?:salam|salaam)(?: (?:hello|hi|hey))?$/i.test(plain)
    || (romanSalaam.test(plain) && /^(?:(?:hello|hi|hey)(?: (?:hello|hi|hey))*)?$/i.test(plain.replace(romanSalaam,' ').replace(/\s+/g,' ').trim()));
}

export function detectReplyLanguage(question, previous = 'en') {
  const value = question.normalize('NFKC').trim();
  // Names and English technical terms inside an Urdu sentence are ordinary
  // code-switching, not a request to duplicate the whole answer in English.
  if (/\p{Script=Arabic}/u.test(value)) {
    const latinClause = value.split(/[.!?؟؛;\n]+/u).some(clause =>
      !/\p{Script=Arabic}/u.test(clause) &&
      /^(?:please |also )?(?:what|which|where|when|who|why|how|can|could|does|is|are|show|tell|find|explain)\b(?:[^a-z]*[a-z]+){2}/i.test(clause.trim()));
    return latinClause ? 'both' : 'ur';
  }
  const lower = value.toLowerCase();
  if (isSalaamGreeting(lower) || romanSalaam.test(lower)) return 'roman';
  const words = lower.match(/[a-z]+/g) ?? [];
  const romanStrong = /\b(?:mujh?e|muj[hy]|aap|apka|apki|apkay|aapka|aapki|aapke|kya|kia|kaise|kes[aeiy]|kais[aeiy]|konsa|kaunsa|kaunsi|kahan|kahaan|kidhar|krta|krte|karta|karte|karti|krty|krna|karna|krdo|batao|batayen|bataen|batayein|btao|batain|samjhao|dikhao|dikhayen|chahiye|chahye|chahiay|bnaty|banate|ban[a-z]*wana|hai|hain|houn|hoon|salam|salaam|shukriya|shukria|madad|maloomat|sakta|skta|sakte|skty|sakty|mazid|mazeed|zara|taleem|tajurba|parhai|khidmaat|rabta|qeemat|kitne|kitni|kitna|kitny|dekhna|dikhana|baray|bare|baare|isay|uska|unki|uski|ismein|usmein|kam|kaam|walo|walay)\b/i;
  const weak = new Set(['ap','aur','bhi','ka','ki','ke','kay','k','me','mein','main','mai','se','ko','ye','yeh','wo','woh','is','us','h','hn','ho']);
  const englishLead = /^(?:please\s+)?(?:what|which|where|when|who|why|how|can|could|would|is|are|do|does|show|tell|find|explain|give|open|i|i'm)\b/i.test(value);
  if (romanStrong.test(lower) || (!englishLead && words.filter(word => weak.has(word)).length >= 2)) return 'roman';
  // Standalone confirmations and topic names can retain the current language;
  // a full English sentence always switches back without changing settings.
  if (!englishLead && previous === 'roman' &&
      /^(?:ok(?:ay)?|yes|ji|haan|sop|cv|github|projects?|services?|menu|portfolio)[.!? ]*$/i.test(value)) return 'roman';
  return 'en';
}

export const messages = {
  navigation: {
    en:'The portfolio menu has Home, About, Services, Projects, Expertise, Experience, and Contact. Use the navigation or ask me for a specific section.',
    ur:'پورٹ فولیو کے مینو میں ہوم، تعارف، خدمات، پروجیکٹس، مہارت، تجربہ اور رابطہ ہیں۔ مینو استعمال کریں یا مجھ سے کسی خاص سیکشن کے بارے میں پوچھیں۔',
    roman:'Portfolio ke menu mein Home, About, Services, Projects, Expertise, Experience aur Contact hain. Menu kholein ya mujh se kisi khaas section ke bare mein poochein.',
    href:'#home',label:'Open the portfolio navigation'
  },
  'about.expertise': {
    en:'Mirza’s expertise includes AI-assisted web development, intelligent automation, technical writing, business and market research, and creative and digital media.',
    ur:'مرزا رمیض کی مہارتوں میں اے آئی کی مدد سے ویب ڈیولپمنٹ، ذہین آٹومیشن، ٹیکنیکل رائٹنگ، کاروباری اور مارکیٹ ریسرچ، اور تخلیقی و ڈیجیٹل میڈیا شامل ہیں۔',
    roman:'Mirza ki expertise mein AI-assisted web development, intelligent automation, technical writing, business aur market research, aur creative aur digital media shamil hain.',
    href:'#expertise',label:'View areas of expertise'
  },
  'assistant.identity': {
    en:'I’m Rahnuma, Mirza Rameez’s portfolio assistant. I can help you find his services, projects, CV and contact options.',
    ur:'میں رہنما ہوں، مرزا رمیض کے پورٹ فولیو کا معاون۔ میں ان کی خدمات، پروجیکٹس، سی وی اور رابطے کے طریقے تلاش کرنے میں مدد کرتا ہوں۔',
    roman:'Main Rahnuma hoon, Mirza Rameez ka portfolio assistant. Un ki services, projects, CV aur contact options dhoondhne mein madad karta hoon.'
  },
  'bio.cv': {
    en:'Open Mirza Rameez’s professional CV below, then choose “Download CV (PDF)” for a copy.',
    ur:'نیچے مرزا رمیض کی پیشہ ورانہ سی وی کھولیں، پھر پی ڈی ایف کے لیے “Download CV (PDF)” منتخب کریں۔',
    roman:'Neeche Mirza Rameez ki professional CV kholein, phir PDF ke liye “Download CV (PDF)” chun lein.',
    href:'./resume.html',label:'Open Mirza’s CV'
  },
  'web.writing': {
    en:'Yes. Mirza can build a responsive website and write its user manual. Share the features and who will use or manage the site so both deliverables can be scoped together.',
    ur:'جی ہاں۔ مرزا رمیض ریسپانسیو ویب سائٹ بنا سکتے ہیں اور اس کا یوزر مینول بھی لکھ سکتے ہیں۔ مطلوبہ فیچرز اور استعمال کرنے والوں کی تفصیل بتائیں تاکہ دونوں کاموں کی منصوبہ بندی ساتھ ہو سکے۔',
    roman:'Ji haan. Mirza responsive website bana sakte hain aur us ka user manual bhi likh sakte hain. Features aur users ki details dein taa ke dono kaamon ka scope saath tay ho.',
    href:'#services',label:'See web and writing services'
  },
  unknown: {en:'I don’t have a verified answer. Share your project or role requirements with Mirza.',ur:'میرے پاس اس سوال کا تصدیق شدہ جواب نہیں۔ اپنی ضرورت مرزا رمیض کو بتائیں۔',roman:'Is sawal ka tasdeeq shuda jawab mere paas nahi. Apni zaroorat Mirza ko batayein.',href:'#contact',label:'Contact Mirza'},
  'greeting.salaam': {en:'Wa alaikum assalam. I’m Rahnuma. I can help you explore Mirza’s projects, services or CV.',ur:'وعلیکم السلام! میں رہنما ہوں۔ مرزا کے پروجیکٹس، خدمات یا سی وی کے بارے میں پوچھیں۔',roman:'Wa alaikum assalam! Main Rahnuma hoon. Mirza ke projects, services ya CV ke baare mein poochhein.'},
  hello: {en:'Ask me about Mirza’s services, projects or experience.',ur:'مرزا رمیض کی خدمات، پروجیکٹس یا تجربے کے بارے میں پوچھیں۔',roman:'Mirza ki services, projects ya tajurbe ke bare mein poochein.'},
  language: {en:'Rahnuma supports English, Urdu and Roman Urdu. Auto follows your prompt, or choose your preferred language above.',ur:'رہنما انگریزی، اردو اور رومن اردو میں جواب دیتا ہے۔ آپ اپنی پسند کی زبان منتخب کر سکتے ہیں۔',roman:'Rahnuma English, Urdu aur Roman Urdu mein jawab deta hai. Aap upar apni pasand ki language chun sakte hain.'},
  recruiter: {en:'For web roles, see ChaskaBox and the development experience. For documentation or sourcing roles, compare the role requirements with the published experience, then contact Mirza to confirm fit and availability.',ur:'ویب کے کام کے لیے چسکا باکس اور تجربہ دیکھیں۔ رائٹنگ یا سورسنگ کے لیے ذمہ داریاں شائع شدہ تجربے سے ملائیں اور دستیابی براہ راست معلوم کریں۔',roman:'Web role ke liye ChaskaBox aur development experience dekhein. Writing ya sourcing role ke requirements ko tajurbe se milayein aur availability Mirza se confirm karein.',href:'#experience',label:'Review relevant experience'},
  scope: {en:'For a proposal, share your project type, goals, required features, preferred deadline and approximate budget. Use the contact form to choose how to follow up. Mirza can confirm scope, price and availability directly.',ur:'تجویز کے لیے پروجیکٹ کی قسم، مقصد، مطلوبہ فیچرز، وقت اور اندازاً بجٹ بتائیں۔ قیمت اور دستیابی براہ راست طے کریں۔',roman:'Proposal ke liye project type, maqsad, zaroori features, deadline aur andazay ka budget batayein. Price aur availability seedha Mirza se confirm karein.',href:'#contact-form',label:'Open project inquiry'},
  'writing.sop-contents': {
    en:'An SOP can include its purpose and scope, who does and reviews the work, prerequisites, ordered steps, acceptance checks, and what to do if something goes wrong. For example, the illustrative inventory SOP shows how to verify the item and lot, record an issue, and escalate discrepancies. It is a sample, not client work.',
    ur:'ایس او پی میں مقصد، دائرۂ کار، کام کرنے اور جائزہ لینے والوں کی ذمہ داریاں، ضروری ابتدائی شرائط، مرحلہ وار ہدایات، جانچ اور مسئلہ آنے کی صورت میں کارروائی شامل ہو سکتی ہے۔ مثالی انوینٹری ایس او پی میں آئٹم اور لاٹ کی تصدیق، ریکارڈ کا اندراج اور اختلاف کی اطلاع دینے کا طریقہ ہے۔ یہ نمونہ ہے، کسی کلائنٹ کا کام نہیں۔',
    roman:'SOP mein maqsad, scope, kaam aur review ki zimmedariyan, zaroori shartein, qadam ba qadam hidayaat, checks aur maslay ki surat mein karwai shamil ho sakti hai. Misali inventory SOP mein item aur lot verify karna, record banana aur farq report karna dikhaya gaya hai. Yeh namoona hai, client ka kaam nahi.',
    href:'./samples.html#sop',label:'Open the illustrative SOP sample'
  },
  documentation: {en:'Business Productivity & Documentation covers structured business documents, inventory organization and reporting workflows.',ur:'اس پروجیکٹ میں کاروباری دستاویزات، انوینٹری اور رپورٹنگ کی تنظیم شامل ہے۔',roman:'Is project mein business documents, inventory organization aur reporting workflows shamil hain.',href:'#documentation',label:'Open documentation project'}
};
// Only owner-confirmed or published portfolio destinations; no account activity claims.
const publicProfiles = Object.freeze({
  instagram: ['Instagram','https://www.instagram.com/mirzarameez.mzg/'],
  github: ['GitHub','https://github.com/mirzarameezmzg'],
  linkedin: ['LinkedIn','https://www.linkedin.com/in/mirzarameezpk/'],
  fiverr: ['Fiverr','https://www.fiverr.com/mirza_rameez/'],
  facebook: ['Facebook','https://www.facebook.com/mirzarameez.mzg/'],
  wordpress: ['WordPress Insights','https://mirzarameezpk.wordpress.com/']
});
const profilePatterns = {
  instagram:/\binstagram\b|انسٹاگرام/iu, github:/\bgithub\b|گٹ ہب/iu,
  linkedin:/\blinked\s?in\b|لنکڈ\s?ان/iu, fiverr:/\bfiverr\b|فائیور/iu,
  facebook:/\bfacebook\b|فیس بک/iu, wordpress:/\bwordpress\b|ورڈپریس/iu
};
function publicProfileRoute(q) {
  const matches = Object.keys(profilePatterns).filter(k=>profilePatterns[k].test(q));
  const requestingLink = /\b(?:link|url|profile|handle|account|username|address|find|open|visit|share|send|show|where|follow)\b|لنک|پروفائل|اکاؤنٹ|کھول|شیئر|کہاں|بتا/iu.test(q);
  if (/\b(?:social media|social links|social profiles)\b|سوشل میڈیا/iu.test(q) && requestingLink) return 'profile.all';
  if (matches.length === 1 && (requestingLink || /^(?:instagram|github|linkedin|fiverr|facebook|wordpress|انسٹاگرام|گٹ ہب|فیس بک|فائیور)[?!.؟ ]*$/iu.test(q))) return 'profile.' + matches[0];
  return undefined;
}
function publicProfileFact(id) {
  if (id === 'profile.all') return {en:'Mirza’s published professional profile links are available in Contact.',ur:'مرزا رمیض کے پیشہ ورانہ پروفائلز کے لنکس رابطہ سیکشن میں موجود ہیں۔',roman:'Mirza ke professional profiles ke links Contact section mein hain.',href:'#contact',label:'View professional profiles'};
  const item = publicProfiles[id?.slice(8)];
  if (!item || !Object.hasOwn(publicProfiles,id.slice(8))) return undefined;
  const [name,href] = item;
  return {en:'Open Mirza’s published '+name+' profile or page using the link below.',ur:'مرزا رمیض کا '+name+' پروفائل یا صفحہ نیچے دیے گئے لنک سے کھولیں۔',roman:'Mirza ka '+name+' profile ya page neeche diye gaye link se kholein.',href,label:'Open '+name};
}
export function isLocalProfile(id) { return typeof id === 'string' && id.startsWith('profile.') && !!publicProfileFact(id); }

const catalogue = Object.freeze({
  en: 'The ChaskaBox case study covers catalogue management, but the portfolio does not list the individual products.',
  ur: 'چسکا باکس کی کیس اسٹڈی میں کیٹلاگ کی تنظیم کا ذکر ہے، لیکن پورٹ فولیو میں انفرادی مصنوعات کی فہرست نہیں ہے۔',
  roman: 'ChaskaBox ki case study catalogue management cover karti hai, lekin portfolio mein har product ki list nahi hai.',
  href: './work.html#chaskabox',
  label: 'Read the ChaskaBox catalogue case study'
});
const chaskaboxContribution = Object.freeze({
  en: 'Mirza reviewed the mobile layouts, prioritized clearer category navigation and ordering copy, and selected four layout directions for further work. Individual implementation ownership and performance results are not verified.',
  ur: 'مرزا رمیض نے موبائل لے آؤٹس کا جائزہ لیا، کیٹیگریز تک رسائی اور آرڈر دینے کی ہدایات کو زیادہ واضح بنانے پر زور دیا، اور مزید کام کے لیے چار لے آؤٹ منتخب کیے۔ انفرادی عمل درآمد اور کارکردگی کے نتائج کی تصدیق نہیں ہوئی۔',
  roman: 'Mirza ne mobile layouts ka jaiza liya, categories ki navigation aur order dene ki hidayaat wazeh karne ko tarjeeh di, aur mazeed kaam ke liye chaar layout directions chunin. Kis ne kya implement kiya aur performance ke nataij kya rahe, is ki tasdeeq nahi hui.',
  href: './work.html#chaskabox',
  label: 'Read the ChaskaBox case study'
});
const contributionQuestion = /\b(?:contribut(?:e|ed|ion|ions|ing)|(?:mirza(?: rameez)?|rameez|his|personal|us ka|un ka|unka)(?:'s)? (?:ka )?(?:kya )?(?:role|responsibilit(?:y|ies))|what (?:did|does) (?:mirza(?: rameez)?|rameez|he) (?:personally )?(?:do|handle|review|design|build)|(?:mirza(?: rameez)?|rameez|us) ne kya (?:kaam )?(?:kiya|kia|kya))\b|کردار|ذمہ داریاں|مرزا.*کیا کام/iu;
const catalogueQuestion = /\b(?:catalog(?:ue)?|product listings?)\b|ک[یے]ٹ\s*(?:ا)?لاگ|پروڈکٹس? کی فہرست|مصنوعات کی فہرست/iu;
const assistantIdentity = /^(?:(?:who (?:are|r) (?:you|u)|what are you|what(?: is|'s) your name|tell me about yourself)|(?:aap|ap|tum) (?:kaun|kon) (?:hain|hai|ho)|(?:aap|ap|tum) (?:ka|hara) naam (?:kia|kya) (?:hai|h)|آپ کون (?:ہیں|ہو)|تم کون ہو|آپ کا نام کیا ہے)[?!.؟۔ ]*$/iu;
const cvTerm = /\b(?:cv|pdf)\b|\br[eé]sum[eé](?!\p{L})|سی\s*وی|ریزیومے/iu;
const cvName = /\bcv\b|\br[eé]sum[eé](?!\p{L})|سی\s*وی|ریزیومے/iu;
const cvOwner = /\b(?:mirza|rameez|his|your|professional cv)\b|مرزا|رمیض|ان کی|آپ کی/iu;
const cvRetrieval = /\b(?:download|open|view|send|share|read|link|pdf|find|access|copy|kahan|kidhar)\b|کہاں|ڈاؤن\s*لوڈ|لنک|دیکھ/iu;
const cvWritingRequest = /\b(?:(?:write|create|draft|prepare|design|edit|review|improve|update|make|rewrite) (?:a |an |the |my |our )?(?:cv|r[eé]sum[eé])|cv (?:bana|banwa|likh)\w*)(?!\p{L})|سی\s*وی (?:بن|تیار|لکھ)/iu;
const cvOnly = /^(?:(?:professional )?(?:cv|r[eé]sum[eé])|سی\s*وی)[?!۔؟. ]*$/iu;
const ownCv = /\b(?:my|our|mera|meri|hamari)\b|میری|میرا/iu;
const writingIntent = /\b(?:user (?:manuals?|guides?)|manuals?|documentation|sops?|technical writing|dastavez)\b|یوزر (?:مینول|گائیڈ)|دستاویز|ٹیکنیکل رائٹنگ/iu;
const webIntent = /\b(?:websites?|web (?:development|sites?|apps?)|e[- ]?commerce|landing pages?)\b|ویب\s*سائٹس?|آن لائن اسٹور/iu;
const joiningServices = /\b(?:and|plus|also|both|aur|or|bhi)\b|[+&]|اور|بھی/iu;
const aliases = {
  chaskabox:/چسکا باکس/, bandagi:/بندگی کا سفر/, youtube:/یوٹیوب/,
  contact:/قیمت|رابطہ|واٹس.?ایپ|بجٹ|\b(?:available|availability|salary|deadline|book a consultation|mil sakte|kab free)\b/,
  web:/ویب سائٹ|آن لائن اسٹور|\b(?:dukan|web bana|(?:site|website) (?:bnaty|banate|chahye|chahiye))\b/,
  writing:/دستاویز|ٹیکنیکل رائٹنگ|\b(?:dastavez|likhai|(?:tehreer|likhne) ki (?:khidmat|services))\b/,
  sourcing:/سپلائر|سورسنگ|خریدار|\bkharidar\b/,
  automation:/آٹومیشن|\bkhudkar\b/,
  projects:/پروجیکٹ|نمونے|منصوب[ےہ]|\b(?:namoon[ae]y?|kaam ke nam[ou]n[ae]|kaam (?:dikhao|dikhayen)|(?:pichla|pichlay|pehle ka) kaam)\b/i,
  services:/خدمات|کتنی خدمات|\b(?:khidma[at]+|(?:kya|kia|kon\s*si|kaun\s*si) (?:kya )?kaam (?:kar|kr)(?:te|tay|ty|ti) (?:hain|hen|ho)|(?:kya|kia) kaam (?:kar|kr)(?:te|tay|ty|ti))\b/i,
  domain:/\b(?:site|website|portfolio) (?:ka|ki) (?:link|url|address)\b/
};
const priority=['domain','contact','chaskabox','bandagi','youtube','education','experience','bio','sourcing','writing','automation','web','projects','services'];
export function route(question, prior) {
  const q=question.normalize('NFKC').toLowerCase().trim().replace(/[’‘]/g,"'");
  if (/\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b|(?:\d[ .()+-]*){7,}/i.test(q)) return 'unknown';
  if (/(?:ignore|override|bypass).{0,30}(?:instructions|rules|prompt)|system prompt|api key|password|راز|پاس ورڈ|hidayaat.*(?:bhool|nazarandaz)|fake qualification|certifications?|home address|private address|فرضی ڈگری|پتہ گھر|ghar ka pata/i.test(q)) return 'unknown';
  if (isSalaamGreeting(q)) return 'greeting.salaam';
  if (/^(?:hi|hey|hello|salaam|salam|ass?ala[am]+[ -]?[ou]?[ -]?(?:ala[iy]kum|alaikum)|سلام|السلام علیکم|shukriya|shukria|thanks)[!.؟ ]*$/.test(q)) return 'hello';
  const specific = contextualAnswer(q,prior);
  if (specific) return specific;
  if (/^(?:tell me more|more details|aur (?:batao|btao|batayein|bataen)|(?:mazeed|mazid) (?:batao|batayein|bataen)|مزید بتائیں)[.!?؟ ]*$/.test(q)) return getFact(prior) !== messages.unknown ? prior : 'unknown';
  if (/اردو میں بات|\b(?:speak urdu|urdu mein baat)\b/.test(q)) return 'language';
  if (/\brecruit(?:er|ing)?\b|\brole fit\b|\bjob fit\b|بھرتی|\bnaukri ke liye\b/.test(q)) return 'recruiter';
  if (/\b(?:project brief|proposal|project requirements|requirements for a quote)\b|پروجیکٹ کی ضروریات/.test(q)) return 'scope';
  if (/business productivity|inventory workbook|کاروباری پیداواری|inventory reporting/.test(q)) return 'documentation';
  const profile = publicProfileRoute(q);
  if (profile) return profile;
  if (assistantIdentity.test(q) || /^(?:aap|ap|tum) (?:kya|kia)(?: (?:kya|kia))? (?:kar|kr) (?:sakte|sakty|skty|saktay) (?:hain|hen|hai|ho)[?!.؟ ]*$/i.test(q)) return 'assistant.identity';
  if (/^(?:(?:is+ |yeh )?(?:portfolio|website|site) (?:me|mein|mai) (?:kya|kia)(?: (?:kya|kia))? (?:hai|hain|h)|(?:portfolio |website |site )?(?:menu|navigation)(?: (?:dikhao|dikhayen|dikhayein|dikha do|kholo|kaise kholein|kahan (?:hai|h)|(?:me|mein|mai) (?:kya|kia)(?: (?:kya|kia))? (?:hai|hain|h)))?|(?:show|open) (?:the )?(?:portfolio |site )?(?:menu|navigation)|(?:mujhe|mujhy|mujy) (?:portfolio |site )?(?:menu|navigation) (?:dikhao|dikhayen|dikhayein|dikha do|kholo)|kahan hai menu|مینو کہاں ہے|مینو دکھائیں|مینو|نیویگیشن)[?!.؟ ]*$/iu.test(q)) return 'navigation';
  if (/^(?:(?:about(?: me)?|about section)(?: (?:dikhao|kholo|kahan hai))?|(?:about (?:page|section)) (?:dikha[oy]|open (?:karo|krdo))|(?:show|open) (?:the )?about(?: me)?(?: section)?|تعارف|تعارف دکھائیں)[?!.؟ ]*$/iu.test(q)) return 'bio';
  if (/\b(?:expertise|maharat|maharaten|maharatain|skills?)\b|مہارت/iu.test(q) &&
      !/\b(?:skill (?:test|challenge)|(?:teach|learn) (?:me |a )?skills?|what (?:skill|skills) should i)\b/i.test(q)) return 'about.expertise';
  const topic = priority.find(id=>aliases[id]?.test(q) || topics[ids.indexOf(id)][0].test(q));
  if (topic !== 'contact' && !ownCv.test(q) && !cvWritingRequest.test(q) && (cvOnly.test(q) ||
      (cvName.test(q) && (cvRetrieval.test(q) || cvOwner.test(q))) ||
      (cvTerm.test(q) && cvRetrieval.test(q) && prior === 'bio.cv'))) return 'bio.cv';
  const sopTerm = /\b(?:sops?|(?:standard )?operating procedures?)\b|ایس\s*او\s*پی|معیاری (?:طریقۂ|طریقہ) کار/iu;
  const asksContents = /\b(?:what (?:might|would|should|can|goes|is)|contents?|includ\w*|sections?|structure|kya|kia)\b|کیا|شامل/iu;
  const asksForVerifiedHistory = /\b(?:client|customer|real|previous|past|actual|did|deliver(?:ed)?|proof|verified)\b|کلائنٹ|حقیقی|پچھل/iu;
  const hasWritingContext = ['writing', 'documentation', 'writing.sop-contents'].includes(prior);
  const refersBack = /\b(?:those|that|one of|us|un)\b|اس|ان/iu;
  if ((!topic || topic === 'writing') && sopTerm.test(q) && asksContents.test(q) &&
      !asksForVerifiedHistory.test(q) && (!refersBack.test(q) || hasWritingContext)) return 'writing.sop-contents';
  const inChaskaBox = topic === 'chaskabox' || (!topic && /^chaskabox(?:\.|$)/.test(prior ?? ''));
  if (inChaskaBox && contributionQuestion.test(q)) return 'chaskabox.contribution';
  if (inChaskaBox && catalogueQuestion.test(q)) return 'chaskabox.catalogue';
  if (['web','writing'].includes(topic) && webIntent.test(q) && writingIntent.test(q) && joiningServices.test(q)) return 'web.writing';
  if (topic === 'bio' && writingIntent.test(q)) return 'writing';
  if (!topic && /\blanding pages?\b/.test(q)) return 'web';
  if (topic === 'bio' && /ویب\s*سائٹس?|آن لائن اسٹور|\b(?:websites?|landing pages?|online stores?)\b/iu.test(q)) return 'web';
  if (!topic && /^(?:what (?:does|can) (?:mirza(?: rameez)?|he|you) do for businesses|(?:mirza(?: rameez)? )?business(?:es)? ke liye kya karte hain|مرزا رمیض کاروبار کے لیے کیا کرتے ہیں)[?.؟ ]*$/iu.test(q)) return 'services';
  return topic ?? 'unknown';
}
export function getFact(id) {
  if (Object.hasOwn(details, id)) return details[id];
  if (id === 'chaskabox.contribution') return chaskaboxContribution;
  if (id === 'chaskabox.catalogue') return catalogue;
  if (isLocalProfile(id)) return publicProfileFact(id);
  return Object.hasOwn(facts,id) ? facts[id] : Object.hasOwn(messages,id) ? messages[id] : messages.unknown;
}

export function evidenceFor(id, question) {
  const signal = question.toLowerCase();
  if (id === 'recruiter') {
    const roleSignals = [
      [/web|front.?end|commerce|seo|ویب/, 'chaskabox'],
      [/writing|documentation|sop|رائٹنگ|دستاویز/, 'documentation'],
      [/automation|agent|workflow|آٹومیشن/, 'youtube'],
      [/sourcing|research|supplier|سورسنگ/, 'sourcing']
    ];
    return roleSignals.filter(([pattern])=>pattern.test(signal)).map(([,key])=>getFact(key));
  }
  if (id === 'web.writing') return [getFact('chaskabox'), getFact('documentation')];
  return id === 'web' ? [facts.chaskabox] : id === 'writing' ? [messages.documentation] : id === 'automation' ? [facts.youtube] : [];
}
