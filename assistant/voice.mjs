// Web Speech does not expose gender. Prefer only voices with known provider
// identities or a clear male label; never fall through to an unidentified browser default.
const knownMale = new Map([
  ['en', /\b(?:microsoft (?:david|mark|guy|ryan|thomas)|alex|daniel|fred|google uk english male)\b/i],
  ['ur', /\b(?:asad(?:neural)?|salman(?:neural)?)\b/i]
]);
export const spokenLanguage = lang => /^(?:ur(?:[-_]|$)|roman$)/i.test(lang ?? '') ? 'ur' : 'en';
export const voiceLocale = voice => String(voice?.lang ?? '').toLowerCase().replaceAll('_','-');
export function isKnownMaleVoice(voice, lang) {
  const label = `${voice.name ?? ''} ${voice.voiceURI ?? ''}`;
  if (/\b(?:female|woman|feminine|uzma|gul|asma)(?:neural)?\b/i.test(label)) return false;
  return /\bmale\b/i.test(label) || (knownMale.get(spokenLanguage(lang))?.test(label) ?? false);
}
export function availableVoices(all, lang, online = true) {
  const prefix = spokenLanguage(lang);
  const locale = prefix === 'ur' ? 'ur-pk' : 'en-pk';
  return all.filter(voice => voiceLocale(voice).split('-')[0] === prefix && isKnownMaleVoice(voice, lang) && (online || voice.localService === true))
    .sort((a,b) => Number(voiceLocale(b) === locale) - Number(voiceLocale(a) === locale)
      || Number(b.localService === true) - Number(a.localService === true));
}
export function selectVoice(all, lang, online, chosen) {
  const eligible = availableVoices(all, lang, online);
  return (chosen && eligible.find(voice => voice.voiceURI === chosen)) || eligible[0];
}
