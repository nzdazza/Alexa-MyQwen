'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { answerQuestion, routeQuery, spokenAnswer } = require('../lambda/orchestrator');

test('routes tide language to NIWA and other questions to web search', () => {
  assert.equal(routeQuery('What are the tides today?'), 'tides');
  assert.equal(routeQuery('What happened in Wellington today?'), 'web');
});

test('grounds a tide answer with rules and NIWA data', async () => {
  let promptOptions;
  const answer = await answerQuestion('What are the tides?', [], {
    env: { ALEXA_MAX_WORDS: '20' },
    loadRules: async () => 'Keep tide answers short.',
    getNiwaTides: async () => ({ provider: 'NIWA', forecast: [{ time: 'tomorrow' }] }),
    askLiteLLM: async (_query, _history, options) => {
      promptOptions = options;
      return 'The next high tide is tomorrow.';
    }
  });
  assert.match(promptOptions.extraSystemPrompt, /Keep tide answers short/);
  assert.match(promptOptions.extraSystemPrompt, /NIWA/);
  assert.equal(answer, 'The next high tide is tomorrow.');
});

test('removes URLs and limits spoken answers', () => {
  assert.equal(spokenAnswer('See [this](https://example.test) now at https://example.test please', 4), 'See this now at.');
});

test('tide follow-ups retain the previous topic', () => {
  assert.equal(routeQuery('What about tomorrow?', [{ role: 'user', content: 'What are the tides?' }]), 'tides');
  assert.equal(routeQuery('What is the latest news?', [{ role: 'user', content: 'What are the tides?' }]), 'web');
});

test('overall deadline bounds slow upstream operations', async () => {
  await assert.rejects(answerQuestion('hello', [], {
    env: { ALEXA_REQUEST_BUDGET_MS: '100' },
    loadRules: async () => new Promise(() => {}),
    searchBrave: async () => []
  }), error => error.code === 'TIMEOUT');
});
