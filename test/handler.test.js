'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
process.env.LITELLM_BASE_URL = 'https://example.test/v1';
process.env.LITELLM_API_KEY = 'test';
process.env.NIWA_API_KEY = 'test';
process.env.RULES_URL = '';
globalThis.fetch = async url => ({ ok: true, json: async () => String(url).includes('chat/completions')
  ? { choices: [{ message: { content: 'High tide & waves < 2 metres.' } }] } : { values: [] } });
const { handler } = require('../lambda/index');
function invoke(request) {
  const envelope = { version: '1.0', session: { new: true, sessionId: 'test', attributes: {},
    application: { applicationId: 'test' }, user: { userId: 'test' } },
    request: { requestId: 'test', timestamp: new Date().toISOString(), locale: 'en-AU', ...request } };
  return new Promise((resolve, reject) => handler(envelope, {}, (error, response) => error ? reject(error) : resolve(response)));
}
test('launch succeeds and session end returns no speech', async () => {
  assert.match((await invoke({ type: 'LaunchRequest' })).response.outputSpeech.ssml, /My Assistant is ready/);
  assert.equal((await invoke({ type: 'SessionEndedRequest', reason: 'USER_INITIATED' })).response.outputSpeech, undefined);
});
test('home intent ends the session', async () => {
  const result = await invoke({ type: 'IntentRequest', intent: { name: 'AMAZON.NavigateHomeIntent' } });
  assert.equal(result.response.shouldEndSession, true);
});
test('model text is escaped before entering SSML', async () => {
  const result = await invoke({ type: 'IntentRequest', intent: { name: 'AskQwenIntent',
    slots: { query: { name: 'query', value: 'the tides today' } } } });
  assert.match(result.response.outputSpeech.ssml, /&amp; waves &lt; 2/);
});
