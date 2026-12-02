'use strict';

// After importing the skill into Alexa-hosted, edit this file in the Alexa
// Developer Console Code editor. Do not copy real credentials back to the
// public GitHub repository.
module.exports = {
  LITELLM_BASE_URL: 'https://openrouter.ai/api/v1',
  LITELLM_API_KEY: '',
  LITELLM_MODEL: 'deepseek/deepseek-v4.1-flash',
  BRAVE_SEARCH_API_KEY: '',
  NIWA_API_KEY: '',
  DEFAULT_LOCATION_NAME: 'Cape Kidnappers',
  DEFAULT_LATITUDE: '-39.641094632353166',
  DEFAULT_LONGITUDE: '177.09114235430408',
  DEFAULT_TIMEZONE: 'Pacific/Auckland',
  RULES_URL: '',
  RULES_CACHE_HOURS: '24',
  REQUEST_TIMEOUT_MS: '7000',
  SERVICE_TIMEOUT_MS: '5000',
  MAX_HISTORY_TURNS: '4',
  MAX_RESPONSE_CHARS: '7000',
  ALEXA_MAX_WORDS: '120'
};
