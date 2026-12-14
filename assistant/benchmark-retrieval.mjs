import {retrieve} from './generation.mjs';

// One pass in a fresh Node process includes the cold first call.
// This measures candidate retrieval only. No AI or network calls are made.
const cases = [
  ['en', 'What about its catalogue?', 'chaskabox', 'catalogue'],
  ['ur', 'اس کے کیٹلاگ کے بارے میں بتائیں', 'chaskabox', 'catalogue'],
  ['ur', 'کیٹ لاگ کا بتائیں', 'chaskabox', 'catalogue'],
  ['ur', 'اس کے کیٹالاگ کا کیا کام ہے؟', 'chaskabox', 'catalogue'],
  ['roman', 'Catalogue ka batao', 'chaskabox', 'catalogue'],
  ['en', 'How is product search used?', 'chaskabox', 'search'],
  ['ur', 'اس کی تلاش کیسے کام کرتی ہے؟', 'chaskabox', 'search'],
  ['roman', 'ChaskaBox mein talash kaise hoti hai?', 'chaskabox', 'search'],
  ['en', 'What is its production status?', 'youtube', 'status'],
  ['ur', 'کیا یہ تیار ہے؟', 'youtube', 'status'],
  ['roman', 'Kya yeh tayyar hai?', 'youtube', 'status'],
  ['en', 'What was his role?', 'experience', 'sourcing'],
  ['ur', 'ان کا کردار کیا تھا؟', 'experience', 'sourcing'],
  ['roman', 'Unka kirdar kya tha?', 'experience', 'sourcing'],
];

const results = cases.map(([language, question, parent, facet]) => {
  const start = performance.now();
  const evidence = retrieve({question, language, history: [], prior: [parent]});
  const duration = performance.now() - start;
  const predicted = evidence[0]?.id ?? null;
  return {language, question, expected: parent + '.' + facet, predicted, duration};
});

const times = results.map(row => row.duration).sort((a, b) => a - b);
const middle = Math.floor(times.length / 2);
const correct = results.filter(row => row.predicted === row.expected).length;
console.log(JSON.stringify({
  stage: 'local deterministic retrieval',
  correct,
  total: results.length,
  median_ms: (times[middle] + times[Math.floor((times.length - 1) / 2)]) / 2,
  p95_ms: times[Math.ceil(times.length * 0.95) - 1],
  results
}, null, 2));
process.exitCode = correct === cases.length ? 0 : 1;
