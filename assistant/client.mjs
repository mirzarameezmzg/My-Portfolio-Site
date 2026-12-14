import {safe} from './privacy.mjs';
import {setupWhatsApp} from './whatsapp.mjs';
import {evidenceFor, getFact, messages, route} from './knowledge.mjs';

(() => {
  const dialog = document.getElementById('portfolio-assistant');
  const field = document.getElementById('assistant-question');
  const log = document.getElementById('assistant-log');
  let lastTopic;
  let lastReply = '';
  let visibleReply = '';
  let replyVoice = 'en';
  let lastDetected = 'en';
  const language = document.getElementById('guide-language');
  const mic = document.getElementById('guide-mic');
  const listen = document.getElementById('guide-listen');
  const voiceStatus = document.getElementById('guide-voice-status');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speaker = window.speechSynthesis;
  const voicePicker = document.getElementById('guide-voice');
  const voiceChoice = document.getElementById('guide-voice-choice');
  function updateVoices() {
    const chosen = voicePicker.value;
    const voices = speaker?.getVoices().filter(voice => voice.lang.toLowerCase().startsWith(replyVoice.slice(0,2))) ?? [];
    voicePicker.replaceChildren(new Option('Browser default',''));
    for (const voice of voices) voicePicker.add(new Option(voice.name, voice.voiceURI));
    if (voices.some(voice => voice.voiceURI === chosen)) voicePicker.value = chosen;
    voiceChoice.hidden = !lastReply || voices.length === 0;
  }
  speaker?.addEventListener('voiceschanged', updateVoices);
  let recognition;
  let utterance;

  function stopReading() {
    if (utterance) {
      utterance = undefined;
      speaker.cancel();
    }
    listen.textContent = 'Read reply aloud';
  }

  if (Recognition) {
    recognition = new Recognition();
    recognition.lang = 'en-PK';
    mic.hidden = false;
    mic.addEventListener('click', () => {
      if (mic.getAttribute('aria-pressed') === 'true') {
        recognition.stop();
        return;
      }
      stopReading();
      try {
        recognition.lang = (language.value === 'ur' || (language.value === 'auto' && lastDetected === 'ur')) ? 'ur-PK' : 'en-PK';
        recognition.start();
        mic.setAttribute('aria-pressed', 'true');
        mic.setAttribute('aria-label', 'Stop dictation');
        voiceStatus.textContent = 'Listening… Your browser may process audio online.';
      } catch {
        voiceStatus.textContent = 'Dictation could not start. You can type your question.';
      }
    });
    recognition.addEventListener('result', event => {
      field.value = event.results[0][0].transcript.slice(0, field.maxLength);
      voiceStatus.textContent = 'Review your question, then tap Send.';
    });
    recognition.addEventListener('error', () => {
      voiceStatus.textContent = 'Voice input was unavailable. You can type your question.';
    });
    recognition.addEventListener('end', () => {
      mic.setAttribute('aria-pressed', 'false');
      mic.setAttribute('aria-label', 'Dictate question');
      if (voiceStatus.textContent.startsWith('Listening')) voiceStatus.textContent = 'No speech detected. Try again or type your question.';
    });
  }

  listen.addEventListener('click', () => {
    if (utterance) {
      stopReading();
      return;
    }
    recognition?.abort();
    const reply = new window.SpeechSynthesisUtterance(lastReply);
    reply.lang = replyVoice;
    const selected = speaker.getVoices().find(voice => voice.voiceURI === voicePicker.value);
    if (selected) reply.voice = selected;
    const reset = () => {
      if (utterance !== reply) return;
      utterance = undefined;
      listen.textContent = 'Read reply aloud';
    };
    reply.addEventListener('end', reset);
    reply.addEventListener('error', () => {
      if (utterance !== reply) return;
      reset();
      voiceStatus.textContent = 'Audio playback was unavailable. You can read the reply above.';
    });
    voiceStatus.textContent = '';
    utterance = reply;
    listen.textContent = 'Stop reading';
    speaker.speak(reply);
  });
  dialog.addEventListener('close', () => {
    recognition?.abort();
    stopReading();
    voiceStatus.textContent = '';
  });

  setupWhatsApp(dialog);
  const endpoint = dialog.dataset.endpoint;
  const turnstileKey = dialog.dataset.turnstileSitekey;
  let turnstileLoad;
  function getTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!turnstileLoad) {
      turnstileLoad = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        const timeout = setTimeout(fail, 6000);
        function fail() {
          clearTimeout(timeout);
          script.remove();
          reject(new Error('Verification unavailable'));
        }
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.onerror = fail;
        script.onload = () => {
          clearTimeout(timeout);
          if (window.turnstile) resolve(window.turnstile);
          else fail();
        };
        document.head.append(script);
      }).catch(error => {
        turnstileLoad = undefined;
        throw error;
      });
    }
    return turnstileLoad;
  }
  async function challengeToken() {
    if (!turnstileKey || !navigator.onLine || !dialog.open) throw new Error('Verification unavailable');
    const turnstile = await getTurnstile();
    if (!dialog.open) throw new Error('Dialog closed');
    const container = document.createElement('div');
    container.setAttribute('aria-label', 'Verify to use the online assistant');
    field.closest('form').before(container);
    let widget;
    let timeout;
    let cancel;
    try {
      return await new Promise((resolve, reject) => {
        cancel = () => reject(new Error('Verification unavailable'));
        timeout = setTimeout(cancel, 25000);
        dialog.addEventListener('close', cancel, {once:true});
        widget = turnstile.render(container, {
          sitekey: turnstileKey,
          action: 'rahnuma_ask',
          appearance: 'interaction-only',
          size: 'flexible',
          retry: 'never',
          'response-field': false,
          callback: resolve,
          'error-callback': cancel,
          'expired-callback': cancel,
          'timeout-callback': cancel,
          'unsupported-callback': cancel
        });
      });
    } finally {
      clearTimeout(timeout);
      dialog.removeEventListener('close', cancel);
      if (widget !== undefined) turnstile.remove(widget);
      container.remove();
    }
  }
  let history = [];
  let prior = [];
  if (endpoint && turnstileKey) document.getElementById('guide-intro').textContent += ' Questions and up to two recent turns may go to Cloudflare. Please omit personal details.';
  const clear = document.getElementById('guide-clear');
  const copy = document.getElementById('guide-copy');
  copy.hidden = true;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(visibleReply);
      voiceStatus.textContent = 'Reply copied.';
    } catch {
      voiceStatus.textContent = 'Could not copy. You can select and copy the reply above.';
    }
  });
  let generation = 0;
  let waiting = false;
  function addMessage(text, lang, visitor = false) {
    const message = document.createElement('p');
    if (visitor) {
      message.className = 'visitor-message';
      message.dir = 'auto';
    } else {
      message.lang = lang;
      message.dir = lang === 'ur' ? 'rtl' : 'ltr';
    }
    message.textContent = text;
    log.append(message);
  }
  async function respond(question) {
    if (waiting || !question || question.length > 220) return;
    const turn = ++generation;
    const hasUrdu = /[\u0600-\u06ff]/.test(question);
    const hasEnglish = /[a-z]{3}/i.test(question);
    const isRoman = /\b(?:mujy|mujhe|ap|aap|kia|kya|chahye|chahiye|hai|hain|ka|ki|k|liy|batao|bnaty|banwana|kitny)\b/i.test(question);
    const detected = hasUrdu ? (hasEnglish ? 'both' : 'ur') : isRoman ? 'roman' : 'en';
    lastDetected = detected;
    const mode = language.value === 'auto' ? detected : language.value;
    stopReading();
    voiceStatus.textContent = '';
    addMessage(question, '', true);
    const id = route(question, lastTopic);
    let generated;
    if(endpoint && turnstileKey && navigator.onLine && safe(question.normalize('NFKC')) && id!=='hello'){
      waiting=true;
      voiceStatus.textContent='Looking up portfolio information…';
      try {
        const token = await challengeToken();
        if (turn !== generation || !dialog.open) throw new Error('Request cancelled');
        const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Rahnuma-Challenge':token},
          body:JSON.stringify({question,history,prior,language:mode}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)});
        if(response.ok){
          const data=await response.json();
          if(data?.mode==='generated' && typeof data.answer==='string' && data.answer.length<=650 &&
             Array.isArray(data.sources) && data.sources.length>0 && data.sources.length<=3 &&
             data.sources.every(source=>typeof source==='string'&&getFact(source)!==messages.unknown&&getFact(source).href))generated=data;
        }
      } catch { /* Local answers remain available without the backend. */ }
      if(turn!==generation)return;
      waiting=false;
      voiceStatus.textContent=generated?(generated.answer_type==='evidence-selected'?'AI-selected portfolio facts.':'Online answer.'):'Verified local reply.';
    }
    const answer=getFact(id);
    if(generated)lastTopic=generated.sources[0];
    else if(answer!==messages.unknown && id!=='hello')lastTopic=id;
    if(safe(question.normalize('NFKC')))history=[...history,question].slice(-2);
    prior=(generated?.sources??(lastTopic?[lastTopic]:[])).filter(id=>getFact(id).href);
    const languages=mode==='both'?['en','ur']:[mode];
    if(generated)addMessage(generated.answer,mode==='roman'?'ur-Latn':mode==='both'?'en':mode);
    else for(const lang of languages)addMessage(answer[lang],lang==='roman'?'ur-Latn':lang);
    const evidence=generated?generated.sources.map(getFact):[answer,...evidenceFor(id,question)];
    if(evidence[0].href){
      const row = document.createElement('div');
      row.className = 'assistant-source';
      for (const source of evidence) {
        const link = document.createElement('a');
        link.href = source.href;
        link.textContent = source.label;
        if (source.href.startsWith('#')) link.addEventListener('click', () => dialog.close());
        row.append(link);
      }
      log.append(row);
    }
    while (log.children.length > 60) log.firstElementChild.remove();
    visibleReply = generated?.answer ?? languages.map(lang => answer[lang]).join('\n');
    copy.hidden = !navigator.clipboard;
    lastReply = generated?.answer ?? (mode === 'both' ? answer.en : answer[mode]);
    replyVoice = mode === 'ur' ? 'ur-PK' : 'en';
    listen.hidden = !(speaker && window.SpeechSynthesisUtterance);
    updateVoices();
    log.scrollTop = log.scrollHeight;
  }
  clear.addEventListener('click', () => {
    generation++;
    waiting = false;
    stopReading();
    recognition?.abort();
    log.replaceChildren();
    lastTopic = undefined;
    history = [];
    prior = [];
    lastReply = '';
    visibleReply = '';
    copy.hidden = true;
    listen.hidden = true;
    voiceChoice.hidden = true;
    voiceStatus.textContent = 'Conversation cleared.';
  });
  const viewport = window.visualViewport;
  function fitGuideToViewport() {
    if (!dialog.open || !viewport) return;
    dialog.style.setProperty('--guide-viewport-top', viewport.offsetTop + 'px');
    dialog.style.setProperty('--guide-viewport-height', viewport.height + 'px');
    dialog.classList.toggle('guide-keyboard', window.innerHeight - viewport.height > 120);
  }
  viewport?.addEventListener('resize', fitGuideToViewport);
  viewport?.addEventListener('scroll', fitGuideToViewport);
  document.getElementById('assistant-open').addEventListener('click', () => {
    dialog.showModal();
    fitGuideToViewport();
    log.scrollTop = log.scrollHeight;
  });
  document.getElementById('assistant-form').addEventListener('submit', event => {
    event.preventDefault();
    const question = field.value.trim();
    if (!question || waiting) return;
    respond(question);
    field.value = '';
  });
  for (const button of dialog.querySelectorAll('[data-topic]')) {
    button.addEventListener('click', () => respond(button.dataset.topic));
  }
  document.getElementById('guide-contact').addEventListener('click', () => dialog.close());
  document.getElementById('assistant-open').hidden = false;
})();
