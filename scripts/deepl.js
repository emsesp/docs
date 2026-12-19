// Shared DeepL client for the translate-* scripts.

// our language code -> DeepL target language code
const DEEPL_LANG = {
  de: 'DE',
  en: 'EN-GB',
  nl: 'NL',
  sv: 'SV',
  pl: 'PL',
  no: 'NB',
  fr: 'FR',
  tr: 'TR',
  it: 'IT',
  sk: 'SK',
  cs: 'CS',
  hu: 'HU',
  es: 'ES',
  pt: 'PT-PT',
  da: 'DA',
  ru: 'RU',
  zh: 'ZH',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const deeplLang = (code) => {
  const l = DEEPL_LANG[code];
  if (!l) throw new Error(`No DeepL language mapping for "${code}", add it to scripts/deepl.js`);
  return l;
};

// body: URLSearchParams with one or more "text" plus source_lang/target_lang etc. Returns the translated texts.
async function deepl(body) {
  const key = process.env.DEEPL_API_KEY;
  if (!key) throw new Error('DEEPL_API_KEY environment variable is not set');
  // free keys end in ":fx" and only work on the free endpoint
  const url = key.endsWith(':fx') ? 'https://api-free.deepl.com/v2/translate' : 'https://api.deepl.com/v2/translate';
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {Authorization: `DeepL-Auth-Key ${key}`, 'Content-Type': 'application/x-www-form-urlencoded'},
      body,
    });
    if (res.ok) {
      const data = await res.json();
      return data.translations.map((t) => t.text);
    }
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await sleep(1000 * attempt * attempt);
      continue;
    }
    throw new Error(`DeepL API error: ${res.status} - ${await res.text()}`);
  }
}

module.exports = {DEEPL_LANG, deeplLang, deepl, sleep};
