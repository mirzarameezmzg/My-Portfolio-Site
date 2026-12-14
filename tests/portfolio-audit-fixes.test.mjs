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
