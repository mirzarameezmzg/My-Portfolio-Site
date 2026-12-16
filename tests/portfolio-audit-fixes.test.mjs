import test from 'node:test';
import assert from 'node:assert/strict';
import {getFact, route} from '../assistant/knowledge.mjs';

const contribution = 'chaskabox.contribution';

test('personal contribution resolves to the documented case-study evidence', () => {
  for (const question of [
    'What did Mirza personally contribute to ChaskaBox?',
    'What did Mirza do on Chaska Box?',
    'چسکا باکس میں مرزا رمیض کا کیا کردار تھا؟',
    'ChaskaBox mein Mirza ne kya kaam kiya?',
    'ChaskaBox mein Mirza ka kya role tha?',
  ]) assert.equal(route(question), contribution, question);

  const fact = getFact(contribution);
  assert.match(fact.en, /reviewed the mobile layouts/);
  assert.match(fact.en, /category navigation and ordering copy/);
  assert.match(fact.en, /four layout directions/);
  assert.match(fact.en, /implementation ownership and performance results are not verified/);
  assert.match(fact.ur, /چار لے آؤٹ/);
  assert.match(fact.roman, /chaar layout/);
  assert.equal(fact.href, './work.html#chaskabox');
});

test('contribution follow-ups do not replace ordinary project, catalogue, or contact answers', () => {
  assert.equal(route('What was his role?', 'chaskabox'), contribution);
  assert.equal(route('What did he contribute?', 'chaskabox.catalogue'), contribution);
  assert.notEqual(route('What was his role?', 'bandagi'), contribution);
  assert.equal(route('Tell me about ChaskaBox'), 'chaskabox');
  assert.equal(route('What about its catalogue?', contribution), 'chaskabox.catalogue');
  assert.equal(route('اس کے کیٹ لاگ کے بارے میں بتائیں', contribution), 'chaskabox.catalogue');
  assert.equal(route('How do I contact Mirza?'), 'contact');
});

test('CV retrieval is distinct from hiring Mirza for writing', () => {
  for (const question of [
    'Where can I download Mirza’s CV?',
    'Show me your résumé PDF.',
    'Mirza ka CV kahan hai?',
    'مرزا رمیض کی سی وی کہاں ہے؟',
    'CV',
  ]) assert.equal(route(question), 'bio.cv', question);
  assert.equal(route('Can you write my CV?'), 'writing');
  assert.equal(route('Can you write a CV and send it as a PDF?'), 'writing');
  assert.equal(route('CV bnwany k kitny charges hain?'), 'contact');
  assert.equal(route('Can I download the PDF?', 'bio.cv'), 'bio.cv');
  assert.equal(getFact('bio.cv').href, './resume.html');
});

test('combined website and manual requests cover both deliverables', () => {
  for (const question of [
    'Can you build a website and write its user manual?',
    'Can you write the user manual and build the website too?',
    'Aap website aur user manual bana sakte hain?',
    'کیا آپ ویب سائٹ اور اس کا یوزر مینول بنا سکتے ہیں؟',
  ]) assert.equal(route(question), 'web.writing', question);
  assert.match(getFact('web.writing').en, /build a responsive website and write its user manual/);
  assert.equal(route('Can you build a website?'), 'web');
  assert.equal(route('Can you write a user manual?'), 'writing');
  assert.equal(route('What is the budget for my website and documentation?'), 'contact');
  assert.equal(route('What is your official website link?'), 'domain');
});

test('natural ChaskaBox catalogue follow-ups stay grounded in the correct context', () => {
  for (const question of [
    'What is in its catalogue?', 'What is in the catalogue?', 'Which product listings are there?',
    'Us ki catalogue mein kya hai?', 'اس کی مصنوعات کی فہرست میں کیا ہے؟',
  ]) {
    assert.equal(route(question, 'chaskabox'), 'chaskabox.catalogue', question);
    assert.equal(route(question, 'bandagi'), 'unknown', question);
  }
  assert.match(getFact('chaskabox.catalogue').en, /does not list the individual products/);
  assert.equal(getFact('chaskabox.catalogue').href, './work.html#chaskabox');
  assert.equal(route('Tell me about Bandagi Ka Safar and its catalogue', 'chaskabox'), 'bandagi');
});

test('Rahnuma identifies itself separately from Mirza in three languages', () => {
  for (const question of ['Who are you?', 'آپ کون ہیں؟', 'Aap kaun hain?', 'Tell me about yourself.']) {
    assert.equal(route(question), 'assistant.identity', question);
  }
  const identity = getFact('assistant.identity');
  assert.match(identity.en, /Rahnuma, Mirza Rameez’s portfolio assistant/);
  assert.match(identity.ur, /میں رہنما ہوں/);
  assert.match(identity.roman, /Main Rahnuma hoon/);
  assert.equal(route('مرزا رمیض کون ہیں؟'), 'bio');
  assert.equal(route('Who is Mirza Rameez?'), 'bio');
  assert.equal(route('بندگی کا سفر کیا ہے؟'), 'bandagi');
});

test('EN02 to EN03 supplies SOP contents, not the generic service overview', () => {
  const parent = route('Which technical documentation can Mirza prepare for a software team?');
  assert.equal(parent, 'writing');
  const question = 'What might go in one of those operating procedures?';
  assert.equal(route(question, parent), 'writing.sop-contents');
  assert.notEqual(route(question, 'chaskabox'), 'writing.sop-contents');
  assert.notEqual(route('What SOP did you deliver to a client?', parent), 'writing.sop-contents');
  assert.equal(route('What should an SOP include?'), 'writing.sop-contents');
  assert.equal(route('SOP mein kya shamil hota hai?', parent), 'writing.sop-contents');
  assert.equal(route('ایس او پی میں کیا شامل ہوتا ہے؟', parent), 'writing.sop-contents');
  const detail = getFact('writing.sop-contents');
  assert.match(detail.en, /purpose and scope.*ordered steps.*acceptance checks/);
  assert.match(detail.en, /a sample, not client work/);
  assert.equal(detail.href, './samples.html#sop');
});
