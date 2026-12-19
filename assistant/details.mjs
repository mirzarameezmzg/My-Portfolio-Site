// Evidence-backed answers to common follow-ups. Use the underlying project
// ID for the hosted service, which has its own fixed source catalogue.
const work = './work.html#', inventory = './samples.html#inventory';
function detail(parent, href, label, en, ur, roman) {
  return Object.freeze({parent,href,label,en,ur,roman});
}
export const details = Object.freeze({
  'bandagi.design':detail('bandagi',work+'bandagi','See the emblem and animated outro',
    'Look at the emblem and the closing animation. Mirza set the visual direction, reviewed logo revisions and chose changes to the video outro.',
    'اس نمونے میں لوگو اور ویڈیو کا آخری منظر دیکھیں۔ مرزا رمیض نے ڈیزائن کی سمت طے کی، لوگو میں تبدیلیوں کا جائزہ لیا اور آخری منظر کے لیے ترامیم منتخب کیں۔',
    'Logo aur video ka aakhri scene dekhein. Mirza ne design ki simt tay ki, logo ki tabdeeliyan review keen aur outro ke liye edits chune.'),
  'youtube.readiness':detail('youtube',work+'youtube','Check the prototype status',
    'It is a prototype. The portfolio documents an experiment with video production. It does not confirm a commercial service or an automated publishing system.',
    'یہ ابھی ایک تجرباتی منصوبہ ہے۔ ویڈیو بنانے کے طریقے پر کام ہوا ہے۔ مکمل تجارتی سروس یا خودکار اشاعت کی تصدیق نہیں ہوئی۔',
    'Yeh abhi tajribati project hai. Video banane ka tareeqa explore kiya gaya hai. Mukammal commercial service ya automatic publishing ki tasdeeq nahi hui.'),
  'chaskabox.search':detail('chaskabox',work+'chaskabox','View the ChaskaBox case study',
    'Shoppers can search for a product instead of browsing every category. The project describes AI-assisted product search without specifying the algorithm or publishing accuracy figures.',
    'خریدار ہر زمرہ دیکھنے کے بجائے اپنی مطلوبہ چیز تلاش کر سکتے ہیں۔ منصوبے میں مصنوعی ذہانت سے تلاش کا ذکر ہے۔ اس کی درستگی کے اعداد و شمار شائع نہیں ہوئے۔',
    'Khareedar har category dekhne ke bajaye apni pasand ki cheez search kar sakte hain. Project mein AI se search ka zikr hai. Accuracy ke numbers publish nahi huay.'),
  'chaskabox.metrics':detail('chaskabox',work+'chaskabox','Review the documented scope',
    'Technical SEO and product search are listed in the project scope. The case study gives no before-and-after rankings or measured search accuracy, so I can’t confirm an improvement.',
    'منصوبے میں تکنیکی ایس ای او اور مصنوعات کی تلاش شامل ہیں۔ پہلے اور بعد کی درجہ بندی یا تلاش کی درستگی کے اعداد موجود نہیں۔ اس لیے بہتری کی تصدیق نہیں کی جا سکتی۔',
    'Technical SEO aur product search project mein shamil hain. Pehle aur baad ki ranking ya search accuracy ka data nahi diya gaya. Behtari ki tasdeeq nahi ho sakti.'),
  'documentation.inventory':detail('documentation',inventory,'View the inventory sample',
    'The sample tracks stock by item and lot. In the first row, 40 units were on hand and 12 were issued, leaving 28. You can download the example as a CSV.',
    'نمونے میں ہر چیز کا کوڈ، لاٹ نمبر اور مقدار درج ہے۔ پہلی مثال میں چالیس میں سے بارہ چیزیں جاری ہوئیں تو اٹھائیس باقی رہیں۔ آپ مثال کی فائل بھی حاصل کر سکتے ہیں۔',
    'Sample mein item code, lot aur quantity darj hain. Pehli row mein 40 mein se 12 units issue huay aur 28 baqi rahe. CSV file bhi download kar sakte hain.'),
  'documentation.data':detail('documentation',inventory,'Check the sample data',
    'The inventory rows are made-up examples. They demonstrate the layout and calculations without exposing customer or client records.',
    'یہ فرضی مثالیں ہیں۔ ان سے جدول اور حساب کا طریقہ سمجھایا گیا ہے۔ کسی گاہک کا اصل ریکارڈ استعمال نہیں ہوا۔',
    'Yeh farzi misaalein hain. In se table aur hisaab ka tareeqa samjhaya gaya hai. Kisi customer ka asal record istemal nahi hua.'),
  'experience.deals':detail('experience','#experience','See the stated role',
    'The portfolio confirms commission-based sourcing and market research with ALIF GROUP. It does not document a named deal, transaction amount or personal sale.',
    'الف گروپ میں کمیشن کی بنیاد پر خرید و فروخت کے لیے رابطوں اور مارکیٹ کی تحقیق کا ذکر ہے۔ کسی خاص سودے، اس کی رقم یا ذاتی فروخت کی تصدیق نہیں ہوئی۔',
    'ALIF GROUP mein commission par sourcing aur market research ka zikr hai. Kisi khaas deal, us ki raqam ya zaati sale ki tasdeeq nahi hui.'),
  'sourcing.recycling':detail('sourcing','#services','View sourcing services',
    'For scrap or recycling research, start with the material, grade and target market. Mirza can help identify potential buyers and suppliers for that brief. Each business still needs to be verified.',
    'سکریپ یا ری سائیکلنگ کے لیے پہلے سامان کی قسم، معیار اور مطلوبہ مارکیٹ بتائیں۔ مرزا رمیض ممکنہ خریدار اور سپلائر تلاش کرنے میں مدد کر سکتے ہیں۔ ہر کاروبار کی تصدیق الگ سے ضروری ہے۔',
    'Scrap ya recycling ke liye material, grade aur target market batayein. Mirza mumkin buyers aur suppliers dhoondhne mein madad kar sakte hain. Har business ki alag tasdeeq zaroori hai.'),
  'web.mobile':detail('web','#services','Review web development services',
    'Yes. A mobile redesign can adapt the layout, navigation and enquiry form to smaller screens. Share the page and the main action visitors should be able to complete.',
    'جی ہاں۔ موبائل کی چھوٹی سکرین کے لیے صفحے کی ترتیب، مینو اور رابطے کا فارم بہتر بنائے جا سکتے ہیں۔ صفحے کا لنک اور اس کا مقصد بتائیں۔',
    'Ji haan. Mobile ke liye page ka layout, menu aur contact form behtar banaye ja sakte hain. Page ka link aur maqsad batayein.'),
  'automation.research':detail('automation','#services','Review automation services',
    'Start with one repeatable research task, such as organizing public supplier information in a table. Mirza can scope a workflow and identify which details still need human review.',
    'تحقیق میں بار بار ہونے والا کوئی ایک کام منتخب کریں۔ مثلاً سپلائر کی عام معلومات کو جدول میں ترتیب دینا۔ مرزا رمیض اس کا طریقہ طے کر سکتے ہیں اور بتا سکتے ہیں کہ کہاں انسانی جانچ ضروری ہے۔',
    'Research ka koi aik kaam chunein, jaise suppliers ki public maloomat table mein jama karna. Mirza tareeqa tay karne aur insani jaanch ke marahil pehchanne mein madad kar sakte hain.'),
  'writing.experience':detail('writing','./samples.html#sop','Read the sample procedure',
    'Mirza lists freelance technical writing experience on Fiverr. You can assess his approach to step-by-step instructions using the illustrative inventory procedure.',
    'مرزا رمیض نے فائیور پر تکنیکی تحریر کا تجربہ درج کیا ہے۔ مرحلہ وار ہدایات لکھنے کا انداز دیکھنے کے لیے سامان کے اندراج کا نمونہ پڑھیں۔',
    'Mirza ne Fiverr par technical writing ka tajurba darj kiya hai. Qadam ba qadam hidayaat ka andaaz dekhne ke liye inventory ka namoona parhein.'),
  'clarify':detail(null,'#projects','Browse projects',
    'Which part would you like to explore? You can ask about the work, the evidence or the results.',
    'آپ کس پہلو کے بارے میں جاننا چاہتے ہیں؟ کام کی تفصیل، اس کا نمونہ یا نتائج کے بارے میں پوچھ سکتے ہیں۔',
    'Aap kis pehlu ke bare mein jaanna chahte hain? Kaam ki tafseel, us ka namoona ya nataij ke bare mein pooch sakte hain.')
});

export function baseTopic(id) {
  if (Object.hasOwn(details,id)) return details[id].parent;
  if (id?.startsWith('chaskabox.')) return 'chaskabox';
  if (id === 'writing.sop-contents') return 'writing';
  return id;
}
export function contextualAnswer(q, prior) {
  const previous=baseTopic(prior);
  const named = [
    ['bandagi',/\bbandagi\b|بندگی کا سفر/],
    ['youtube',/\byoutube\b|یوٹیوب/],
    ['chaskabox',/\bchaska\s*box\b|چسکا باکس/],
    ['experience',/\balif group\b|الف گروپ/],
    ['documentation',/\binventory\b|انوینٹری/],
    ['sourcing',/\b(?:sourcing|supplier|buyer|scrap|recycling)\b|سورسنگ|سپلائر|خریدار|سکریپ|ری سائیکلنگ/],
    ['web',/\b(?:website|landing page)\b|ویب سائٹ/],
    ['writing',/\b(?:technical writing|documentation)\b|دستاویز/],
    ['automation',/\b(?:automate|automation)\b|خودکار|آٹومیشن/]
  ].find(([,pattern])=>pattern.test(q))?.[0];
  const subject = named ?? previous;
  if (/\b(?:whatsapp|price|cost|charges|contact|email|budget|quote|deadline|phone|hire)\b|قیمت|رابطہ|بجٹ/.test(q)) return;
  if (subject === 'bandagi' && /(?:showcase|logo|emblem|outro|animation|what (?:work|did|does)|kaam (?:kiya|nazar|dikh)|کام (?:کیا|نظر)|مزید بتائیں|more details|tell me more|aur batao|mazeed batao)/u.test(q)) return 'bandagi.design';
  if (subject === 'youtube' && /production[ -]ready|ready to run|commercial|established|production service|ready for|تجارتی|کمرشل|تیار ہے|tayyar/.test(q)) return 'youtube.readiness';
  if (subject === 'chaskabox') {
    if (/\b(?:scope|overview)\b/.test(q) && /technical seo/.test(q)) return 'chaskabox';
    if (/rank(?:ing)?|measur|metric|improve|accuracy|کارکردگی|درجہ بندی|درستگی|ناپی|ثبوت/.test(q)) return 'chaskabox.metrics';
    if (/\b(?:search|find(?:ing)? products?|dhoond\w*)\b|سرچ|تلاش|ڈھونڈ/.test(q)) return 'chaskabox.search';
  }
  if (subject === 'documentation') {
    if (/real (?:client|customer|data)|client data|actual (?:record|data)|synthetic|asal|farzi|اصل ریکارڈ|فرضی/.test(q)) return 'documentation.data';
    if (named || /sheet|stock|lot number|how many|quantity|کتنی/.test(q)) return 'documentation.inventory';
  }
  if (subject === 'experience' && /\b(?:deal|transaction|million|sale|closed|bari deal)\b|سودا|لین دین/.test(q)) return 'experience.deals';
  if (named === 'experience' && !/\b(?:contact|profile|link|url)\b/.test(q)) return 'experience';
  if (subject === 'sourcing' && /scrap|recycl|سکریپ|ری سائیکل/.test(q)) return 'sourcing.recycling';
  if (subject === 'web' && /mobile|responsive redesign|small screens|موبائل/.test(q)) return 'web.mobile';
  if (subject === 'automation' && /research|تحقیق/.test(q)) return 'automation.research';
  if (subject === 'writing' && /experience|تجربہ|tajurba/.test(q)) return 'writing.experience';
  if (previous==='writing' && /آپریٹنگ طریقہ کار|operating procedure/.test(q) &&
      !/customer|client|کلائنٹ|previous|actual|deliver/.test(q) && /مدد|bana sakte|prepare/.test(q)) return 'writing.sop-contents';
  if (previous && /^(?:what about that|us wala (?:kia|kya) hai|اس کا کیا)[?!.؟۔ ]*$/.test(q)) return 'clarify';
}
