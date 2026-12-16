import {safe} from './privacy.mjs';
import {setupWhatsApp} from './whatsapp.mjs';
import {isLocalProfile, evidenceFor, getFact, messages, route} from './knowledge.mjs';

(() => {
  const dialog = document.getElementById('portfolio-assistant');
  const field = document.getElementById('assistant-question');
  const log = document.getElementById('assistant-log');
  const scroll = document.getElementById('guide-scroll');
  const welcome = document.getElementById('guide-welcome');
  const send = document.getElementById('guide-send');
  const settings = document.getElementById('guide-settings');
  const expand = document.getElementById('guide-expand');
  const inquiry = document.getElementById('guide-inquiry');
  const wa = document.getElementById('guide-wa');
  const contextButton = document.getElementById('guide-context');
  function scrollBottom() { scroll.scrollTop = scroll.scrollHeight; }
  function resizeComposer() { field.style.height = '44px'; field.style.height = Math.min(112, Math.max(44, field.scrollHeight)) + 'px'; }
  field.addEventListener('input', resizeComposer);
  field.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      if (!send.disabled && field.value.trim()) field.form.requestSubmit();
    }
  });
  expand.addEventListener('click', () => {
    const expanded = dialog.classList.toggle('guide-expanded');
    expand.setAttribute('aria-pressed', String(expanded));
    expand.setAttribute('aria-label', expanded ? 'Restore assistant size' : 'Expand assistant');
    expand.title = expanded ? 'Restore assistant size' : 'Expand assistant';
    if (welcome.hidden) scrollBottom();
    else scroll.scrollTop = 0;
  });
  inquiry.addEventListener('click', () => {
    settings.open = false;
    const opening = wa.hidden || !wa.open;
    wa.hidden = !opening;
    wa.open = opening;
    inquiry.setAttribute('aria-expanded', String(opening));
    if (opening) { wa.querySelector('summary').focus(); scrollBottom(); }
  });
  wa.addEventListener('toggle', () => {
    if (!wa.open) {
      if (wa.contains(document.activeElement)) inquiry.focus({preventScroll:true});
      wa.hidden = true;
    }
    inquiry.setAttribute('aria-expanded', String(wa.open && !wa.hidden));
  });
  dialog.addEventListener('click', event => {
    if (settings.open && !settings.contains(event.target)) settings.open = false;
  });
  function updateContext() {
    const map = {
      '#chaskabox': ['What is ChaskaBox?', 'Explore ChaskaBox in more detail ↗'],
      '#bandagi': ['What is Bandagi Ka Safar?', 'Learn about Bandagi Ka Safar ↗'],
      '#services': ['What services does Mirza offer?', 'Find the right service for your project ↗'],
      '#projects': ['What projects has Mirza worked on?', 'Explore the featured projects ↗'],
      '#experience': ['How can a recruiter assess role fit?', 'Explore Mirza’s professional experience ↗'],
      '#contact': ['What goes in a project brief?', 'Prepare a project inquiry ↗']
    };
    const item = map[location.hash];
    contextButton.hidden = !item;
    if (item) { contextButton.dataset.topic = item[0]; contextButton.textContent = item[1]; }
  }

  let lastTopic;
  let lastReply = '';
  let replyVoice = 'en';
  let lastDetected = 'en';
  const language = document.getElementById('guide-language');
  const mic = document.getElementById('guide-mic');
  let activeReader;
  const stop = document.getElementById('guide-stop');
  const retry = document.getElementById('guide-retry');
  let request;
  const voiceStatus = document.getElementById('guide-voice-status');
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speaker = window.speechSynthesis;
  const voicePicker = document.getElementById('guide-voice');
  const voiceChoice = document.getElementById('guide-voice-choice');
  const autoRead = document.getElementById('guide-auto-read');
  const voiceLocale = voice => voice.lang.toLowerCase().replaceAll('_','-');
  function updateVoices() {
    const chosen = voicePicker.value;
    const voices = speaker?.getVoices().filter(voice => voiceLocale(voice).startsWith(replyVoice.slice(0,2))) ?? [];
    voicePicker.replaceChildren(new Option('Browser default',''));
    for (const voice of voices) voicePicker.add(new Option(`${voice.name} (${voice.lang}${voice.localService ? ', on-device' : ''})`, voice.voiceURI));
    if (voices.some(voice => voice.voiceURI === chosen)) voicePicker.value = chosen;
    voiceChoice.hidden = !lastReply || voices.length === 0;
  }
  speaker?.addEventListener('voiceschanged', updateVoices);
  let recognition;
  let utterance;
  let dictatedLanguage;
  let speechStartTimer;
  let recognitionActive = false;
  let pendingPlayback;
  let captureTimer;

  function stopReading() {
    clearTimeout(speechStartTimer);
    clearTimeout(captureTimer);
    pendingPlayback = undefined;
    if (utterance) {
      utterance = undefined;
      speaker.cancel();
    }
    activeReader?.setAttribute('aria-label', 'Read reply aloud');
    activeReader = undefined;
    dialog.removeAttribute('data-speaking');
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
      dictatedLanguage = undefined;
      try {
        recognition.lang = (language.value === 'ur' || (language.value === 'auto' && lastDetected === 'ur')) ? 'ur-PK' : 'en-PK';
        recognition.start();
        recognitionActive = true;
        mic.setAttribute('aria-pressed', 'true');
        mic.setAttribute('aria-label', 'Stop dictation');
        voiceStatus.textContent = 'Listening… Your browser may process audio online.';
      } catch {
        voiceStatus.textContent = 'Dictation could not start. You can type your question.';
      }
    });
    recognition.addEventListener('result', event => {
      field.value = event.results[0][0].transcript.slice(0, field.maxLength);
      dictatedLanguage = recognition.lang;
      resizeComposer();
      voiceStatus.textContent = 'Review your question, then tap Send for a voice reply.';
    });
    recognition.addEventListener('error', () => {
      voiceStatus.textContent = 'Voice input was unavailable. You can type your question.';
    });
    recognition.addEventListener('end', () => {
      recognitionActive = false;
      clearTimeout(captureTimer);
      const playback = pendingPlayback;
      pendingPlayback = undefined;
      mic.setAttribute('aria-pressed', 'false');
      mic.setAttribute('aria-label', 'Dictate question');
      if (voiceStatus.textContent.startsWith('Listening')) voiceStatus.textContent = 'No speech detected. Try again or type your question.';
      if (playback && dialog.open) playback();
    });
  }

  function readReply(text, lang, button) {
    if (!speaker || !window.SpeechSynthesisUtterance || !button) {
      voiceStatus.textContent = 'Voice playback is not supported by this browser. Read the reply above.';
      return;
    }
    if (utterance) {
      const sameReply = activeReader === button;
      stopReading();
      if (sameReply) return;
    }
    if (recognitionActive) {
      pendingPlayback = () => readReply(text, lang, button);
      voiceStatus.textContent = 'Finishing microphone capture before playback…';
      captureTimer = setTimeout(() => {
        pendingPlayback = undefined;
        voiceStatus.textContent = 'Microphone is still active. Tap the speaker to retry.';
      }, 4000);
      try { recognition.stop(); } catch { /* Wait for the capture end event. */ }
      return;
    }
    const reply = new window.SpeechSynthesisUtterance(text);
    reply.lang = lang === 'ur' ? 'ur-PK' : 'en';
    const prefix = reply.lang.slice(0, 2);
    const all = speaker.getVoices();
    const matching = all.filter(voice => voiceLocale(voice).split('-')[0] === prefix);
    const usable = matching.filter(voice => navigator.onLine || voice.localService === true);
    const selected = usable.find(voice => voice.voiceURI === voicePicker.value)
      ?? usable.find(voice => voiceLocale(voice) === reply.lang.toLowerCase())
      ?? usable.find(voice => voice.localService === true)
      ?? usable[0];
    if (!navigator.onLine && !selected) {
      voiceStatus.textContent = 'No compatible offline voice is available. Reconnect or install a supported device voice.';
      return;
    }
    if (lang === 'ur' && all.length && !selected) {
      voiceStatus.textContent = 'No Urdu voice is available in this browser. Check your device text-to-speech settings.';
      return;
    }
    if (selected) { reply.voice = selected; reply.lang = selected.lang.replaceAll('_','-'); }
    if (lang === 'ur') reply.rate = 0.9;
    const reset = () => {
      if (utterance !== reply) return;
      clearTimeout(speechStartTimer);
      utterance = undefined;
      dialog.removeAttribute('data-speaking');
      activeReader?.setAttribute('aria-label', 'Read reply aloud');
      activeReader = undefined;
    };
    reply.addEventListener('start', () => {
      if (utterance !== reply) return;
      clearTimeout(speechStartTimer);
      voiceStatus.textContent = selected ? `Speaking: ${selected.name} (${selected.lang})` : `Speaking: browser default (${reply.lang})`;
    });
    reply.addEventListener('end', () => { if (utterance === reply) voiceStatus.textContent = ''; reset(); });
    reply.addEventListener('error', event => {
      if (utterance !== reply) return;
      reset();
      const reason = ['not-allowed','audio-busy','audio-hardware','network','language-unavailable','voice-unavailable','synthesis-unavailable','synthesis-failed','text-too-long','invalid-argument','canceled','interrupted'].includes(event.error) ? ` (${event.error})` : '';
      voiceStatus.textContent = `Audio playback was unavailable${reason}. Tap the speaker to retry or check your device voice settings.`;
    });
    voiceStatus.textContent = 'Preparing voice reply…';
    utterance = reply;
    dialog.dataset.speaking = 'true';
    activeReader = button;
    button.setAttribute('aria-label', 'Stop reading');
    speechStartTimer = setTimeout(() => {
      if (utterance !== reply) return;
      stopReading();
      voiceStatus.textContent = 'Voice playback did not start. Tap the speaker to retry or check your device voice settings.';
    }, 10000);
    try {
      speaker.speak(reply);
    } catch {
      reset();
      voiceStatus.textContent = 'Audio playback was unavailable. Tap the speaker to retry or check your device voice settings.';
    }
  }
  dialog.addEventListener('close', () => {
    cancelResponse();
    dictatedLanguage = undefined;
    recognition?.abort();
    stopReading();
    settings.open = false;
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
  async function challengeToken(signal) {
    if (!turnstileKey || !navigator.onLine || !dialog.open) throw new Error('Verification unavailable');
    const turnstile = await getTurnstile();
    if (!dialog.open) throw new Error('Dialog closed');
    signal.throwIfAborted();
    const container = document.createElement('div');
    container.setAttribute('aria-label', 'Verify to use the online assistant');
    container.className = 'guide-challenge';
    field.closest('form').before(container);
    let widget;
    let timeout;
    let cancel;
    try {
      return await new Promise((resolve, reject) => {
        cancel = () => reject(new Error('Verification unavailable'));
        timeout = setTimeout(cancel, 25000);
        dialog.addEventListener('close', cancel, {once:true});
        signal.addEventListener('abort', cancel, {once:true});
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
      if (cancel) signal.removeEventListener('abort', cancel);
      if (widget !== undefined) turnstile.remove(widget);
      container.remove();
    }
  }
  let history = [];
  let prior = [];
  if (endpoint && turnstileKey) document.getElementById('guide-privacy').textContent = 'Questions and up to two recent turns may go to Cloudflare. Avoid sharing personal details.';
  const clear = document.getElementById('guide-clear');
  function replyControls(text, lang) {
    const tools = document.createElement('div');
    tools.className = 'reply-tools';
    const add = (label, drawing, action) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'guide-icon-button';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + drawing + '</svg>';
      button.addEventListener('click', () => action(button));
      tools.append(button);
      return button;
    };
    if (navigator.clipboard) add('Copy reply', '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', async () => {
      try {
        await navigator.clipboard.writeText(text);
        voiceStatus.textContent = 'Reply copied.';
      } catch {
        voiceStatus.textContent = 'Could not copy. Select the reply text to copy it.';
      }
    });
    const reader = speaker && window.SpeechSynthesisUtterance ? add('Read reply aloud', '<path d="M4 10h4l5-4v12l-5-4H4zm12-1a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10"/>', button => readReply(text, lang, button)) : null;
    if (tools.childElementCount) log.append(tools);
    return reader;
  }
  let generation = 0;
  let waiting = false;
  function addMessage(text, lang, visitor = false) {
    const message = document.createElement('p');
    if (visitor) {
      message.className = 'visitor-message';
      message.dir = 'auto';
    } else {
      message.className = 'guide-reply';
      message.lang = lang;
      message.dir = lang === 'ur' ? 'rtl' : 'ltr';
    }
    message.textContent = text;
    log.append(message);
    return visitor ? null : replyControls(text, lang);
  }
  let retryQuestion;
  function cancelResponse() {
    generation++;
    request?.abort();
    request = undefined;
    waiting = false;
    stop.hidden = true;
    send.disabled = false;
  }
  stop.addEventListener('click', () => {
    cancelResponse();
    voiceStatus.textContent = 'Response stopped.';
    retry.hidden = false;
    field.focus();
  });
  retry.addEventListener('click', () => { if (retryQuestion) respond(retryQuestion, true); });
  async function respond(question, retrying = false, voiceLanguage) {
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
    if (welcome.contains(document.activeElement)) log.focus({preventScroll:true});
    welcome.hidden = true;
    wa.open = false;
    wa.hidden = true;
    inquiry.setAttribute('aria-expanded', 'false');
    retryQuestion = question;
    retry.hidden = true;
    if (!retrying) addMessage(question, '', true);
    else while (log.lastElementChild && !log.lastElementChild.classList.contains('visitor-message')) log.lastElementChild.remove();
    scrollBottom();
    const id = route(question, lastTopic);
    let generated;
    let replyMode = 'local';
    if(endpoint && turnstileKey && navigator.onLine && safe(question.normalize('NFKC')) && id!=='writing.sop-contents' && id!=='hello' && id!=='chaskabox.catalogue' && id!=='chaskabox.contribution' && !isLocalProfile(id)){
      waiting=true;
      send.disabled=true;
      stop.hidden = false;
      const controller = new AbortController();
      request = controller;
      replyMode='connection-fallback';
      voiceStatus.textContent='Looking up portfolio information…';
      try {
        const token = await challengeToken(controller.signal);
        if (turn !== generation || !dialog.open) throw new Error('Request cancelled');
        const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json','X-Rahnuma-Challenge':token},
          body:JSON.stringify({question,history,prior,language:mode}),credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.any([controller.signal, AbortSignal.timeout(8500)])});
        if(response.ok){
          const data=await response.json();
          if(data?.mode==='fallback')replyMode='server-fallback';
          if(data?.mode==='generated' && typeof data.answer==='string' && data.answer.length<=650 &&
             Array.isArray(data.sources) && data.sources.length>0 && data.sources.length<=3 &&
             data.sources.every(source=>typeof source==='string'&&getFact(source)!==messages.unknown&&getFact(source).href))generated=data;
        }
      } catch { /* Local answers remain available without the backend. */ }
      if(turn!==generation)return;
      waiting=false;
      send.disabled=false;
      stop.hidden = true;
      request = undefined;
      if(generated)replyMode='generated';
      voiceStatus.textContent = replyMode === 'connection-fallback' ? 'Online answer unavailable. Showing local help.' : '';
      retry.hidden = replyMode !== 'connection-fallback';
    }
    const answer=getFact(id);
    if(generated)lastTopic=generated.sources[0];
    else if(answer!==messages.unknown && id!=='hello')lastTopic=id;
    if(replyMode!=='connection-fallback' && safe(question.normalize('NFKC')))history=[...history,question].slice(-2);
    prior=[...new Set((generated?.sources??(lastTopic?[lastTopic]:[]))
      .filter(id=>!isLocalProfile(id)&&getFact(id).href)
      .map(id=>id==='chaskabox.contribution'?'chaskabox':id))];
    const languages=mode==='both'?['en','ur']:[mode];
    const spokenParts = [];
    const appendReply = (text, lang) => spokenParts.push({text, lang, button:addMessage(text, lang)});
    const sections = generated?.answer_type === 'evidence-selected' && mode === 'both'
      ? generated.answer.split('\n\n').map(entry => entry.split('\n')) : [];
    const bilingual = sections.length > 0 && sections.every(parts => parts.length === 2);
    if (bilingual) {
      for (const [english, urdu] of sections) {
        appendReply(english, 'en');
        appendReply(urdu, 'ur');
      }
    } else if (generated) {
      appendReply(generated.answer, mode === 'roman' ? 'ur-Latn' : mode === 'both' ? 'en' : mode);
    } else for(const lang of languages)appendReply(answer[lang],lang==='roman'?'ur-Latn':lang);
    const originLabel = document.createElement('span');
    originLabel.className = 'guide-reply-origin';
    originLabel.dataset.mode = replyMode;
    originLabel.textContent = ({generated:generated?.answer_type==='evidence-selected'?'AI-selected · verified portfolio facts':'Online answer · portfolio references', 'server-fallback':'Local answer · online request accepted', 'connection-fallback':'Local answer · online service unavailable', local:'Local answer · portfolio knowledge'})[replyMode];
    log.append(originLabel);
    const evidence=generated?generated.sources.map(getFact):[answer,...evidenceFor(id,question)];
    if(evidence[0].href){
      const row = document.createElement('div');
      row.className = 'assistant-source';
      for (const source of evidence) {
        const link = document.createElement('a');
        link.href = source.href;
        const images = {'#chaskabox':'assets/chaskabox-live.webp','#bandagi':'assets/bandagi.webp'};
        if (images[source.href]) {
          const thumbnail = document.createElement('img');
          thumbnail.src = images[source.href]; thumbnail.alt = ''; thumbnail.width = 48; thumbnail.height = 36;
          link.append(thumbnail);
        }
        const label = document.createElement('span'); label.textContent = source.label; link.append(label);
        const arrow = document.createElement('span'); arrow.className = 'guide-source-arrow'; arrow.setAttribute('aria-hidden','true'); arrow.textContent = '↗'; link.append(arrow);
        if (source.href.startsWith('#')) link.addEventListener('click', () => dialog.close());
        row.append(link);
      }
      log.append(row);
    }
    lastReply = bilingual ? sections.map(([english]) => english).join(' ')
      : generated?.answer ?? (mode === 'both' ? answer.en : answer[mode]);
    replyVoice = mode === 'ur' ? 'ur-PK' : 'en';
    updateVoices();
    if (voiceLanguage && dialog.open) {
      const preferred = voiceLanguage.toLowerCase().startsWith('ur') ? 'ur' : 'en';
      const first = spokenParts.find(part => part.lang === preferred) ?? spokenParts[0];
      if (first) {
        const spoken = spokenParts.filter(part => part.lang === first.lang).map(part => part.text).join('\n\n');
        readReply(spoken, first.lang, first.button);
      }
    }
    scrollBottom();
  }
  clear.addEventListener('click', () => {
    cancelResponse();
    retry.hidden = true;
    retryQuestion = undefined;
    dictatedLanguage = undefined;
    stopReading();
    recognition?.abort();
    log.replaceChildren();
    welcome.hidden = false;
    wa.open = false; wa.hidden = true;
    inquiry.setAttribute('aria-expanded','false');
    settings.open = false;
    field.value = ''; resizeComposer();
    updateContext(); scroll.scrollTop = 0;
    lastTopic = undefined;
    history = [];
    prior = [];
    lastReply = '';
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
  document.getElementById('assistant-open').addEventListener('rahnuma:open', () => {
    dialog.showModal();
    updateContext();
    fitGuideToViewport();
    if (welcome.hidden) scrollBottom();
    else scroll.scrollTop = 0;
  });
  document.getElementById('assistant-form').addEventListener('submit', event => {
    event.preventDefault();
    const question = field.value.trim();
    if (!question || waiting) return;
    const voiceLanguage = dictatedLanguage ?? (autoRead?.checked ? (language.value === 'ur' || /[\u0600-\u06ff]/.test(question) ? 'ur-PK' : 'en-PK') : undefined);
    dictatedLanguage = undefined;
    respond(question, false, voiceLanguage);
    field.value = '';
    resizeComposer();
  });
  for (const button of dialog.querySelectorAll('[data-topic]')) {
    button.addEventListener('click', () => { if (button.dataset.topic) respond(button.dataset.topic); });
  }
  document.getElementById('guide-contact').addEventListener('click', () => dialog.close());
  document.getElementById('assistant-open').hidden = false;
})();
