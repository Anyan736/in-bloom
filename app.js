(() => {
  const { levelNames, skills, goals, typing, notes, starterWords } = globalThis.BloomContent;
  const { byId, totalQuestions, questionsPerSkill, matches, getQuestion, resultFor, makePlan, getChoices } = globalThis.BloomLearning;
  const { clips } = globalThis.BloomListening;
  const { assess, tokenize } = globalThis.BloomWriting;
  const { interests, amounts, prepareProfile, enrichLesson, createHomework, dayStatus, dictionarySearch, checkAnswer } = globalThis.BloomJourney;
  const main = document.querySelector('#main');
  const header = document.querySelector('#site-header');
  const footer = document.querySelector('#site-footer');
  const storageKey = 'in-bloom-learning-v1';
  const emptyState = () => ({ history: [], profile: prepareProfile(), completed: [], seen: [], review: {}, typingBest: 0,
    lessons: {}, lessonWork: {}, assignments: {}, dictionary: {}, pendingWriting: null, writingRetry: null, drafts: {} });
  function restoreState(saved) {
    if (saved) {
      const initial = emptyState();
      const retained = Object.fromEntries(Object.keys(initial).filter(key => Object.hasOwn(saved, key)).map(key => [key, saved[key]]));
      const state = { ...initial, ...retained, history: (saved.history ?? []).filter(item => byId[item.id]), profile: prepareProfile(saved.profile, saved.goal) };
      state.lessonWork = Object.fromEntries(Object.entries(state.lessonWork).map(([index, {answer, checked}]) => [index, {answer, checked}]));
      state.lessons = Object.fromEntries(Object.entries(state.lessons).map(([index, {dialogue, ...lesson}]) => {
        const reviewText = state.assignments[index]?.days[2]?.typing.value ? dialogue?.prompts?.[1] : null;
        return [index, { ...lesson, reviewText: reviewText ?? lesson.reviewText }];
      }));
      if (!saved.profile && saved.goal && state.history.length === totalQuestions && resultFor(state.history).tier !== null) {
        const oldPlan = makePlan(resultFor(state.history), saved.goal);
        for (const index of new Set([...state.seen, ...state.completed])) {
          const lesson = oldPlan[index];
          if (!lesson) continue;
          state.lessons[index] = enrichLesson(lesson, state.profile, index);
          for (const [word, translation] of lesson.words) state.dictionary[word] = translation;
        }
      }
      return state;
    }
    return emptyState();
  }

  let guestState = emptyState();
  let persistent = true;
  try {
    guestState = restoreState(JSON.parse(localStorage.getItem(storageKey)));
    localStorage.setItem(storageKey, JSON.stringify(guestState));
  } catch {
    persistent = false;
  }
  let state = guestState;

  let profileDraft = null;
  let wordSession;
  let textSession;
  let dictQuery = '';
  let dictLetter = '';
  const glyphs = {
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    sparkle: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    chart: '<path d="M4 19v-4m5 4v-7m5 7V9m5 10V5"/>',
    checklist: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1m-6 6 1 1 2-2m-3 7 1 1 2-2m3-5h1m-1 6h1"/>',
    path: '<circle cx="5" cy="18" r="2"/><circle cx="19" cy="6" r="2"/><path d="M7 18h9a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h9"/>',
    book: '<path d="M12 20c-3-2-6-2-9-1V5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1Zm0 0V6"/>',
    words: '<rect x="6" y="6" width="14" height="14" rx="2"/><path d="M17 3H6a3 3 0 0 0-3 3v11m7-2 2-5 2 5m-3-1h2m3 1h1"/>',
    keyboard: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6.5 9h1m4 0h1m4 0h1m-11 4h1m4 0h1m4 0h1m-9 3h7"/>',
    audio: '<path d="M4 14v-2a8 8 0 1 1 16 0v2m-16 0a2 2 0 0 1 2-2h2v7H6a2 2 0 0 1-2-2Zm16 0a2 2 0 0 0-2-2h-2v7h2a2 2 0 0 0 2-2Z"/>',
    message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H5l1.3-2.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8 10h8m-8 4h5"/>',
    plane: '<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13l5-5"/>',
    case: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m-13 6h18m-11 0v2h4v-2"/>',
    lock: '<rect x="6" y="10" width="12" height="11" rx="2"/><path d="M9 10V7a3 3 0 1 1 6 0v3m-3 5v2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    replay: '<path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/>',
  };

  function icon(name, size = 20) {
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
  }

  function save(options) {
    if (accounts.save(options)) return;
    guestState = state;
    if (!persistent) return;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { persistent = false; }
  }

  function learningSummary(progress) {
    const report = progress.history.length === totalQuestions ? resultFor(progress.history) : null;
    return {
      level: levelNames[report?.tier] ?? '',
      testAnswered: progress.history.filter(entry => !entry.skipped).length,
      lessons: progress.completed.length,
      homeworkDays: Object.values(progress.assignments).reduce((count, assignment) =>
        count + assignment.days.filter(day => dayStatus(day).done).length, 0),
      words: Object.values(progress.review).filter(word => word.streak > 0).length,
      typingBest: Math.min(10000, Math.round(progress.typingBest)),
    };
  }

  function footerMessage() {
    return accounts.footer() || (persistent ? 'Прогресс сохраняется в этом браузере' : 'Браузер не сохраняет прогресс после закрытия страницы');
  }

  const accounts = globalThis.BloomAccounts.create({
    fresh: emptyState, normalize: restoreState, summary: learningSummary,
    read: () => state,
    readGuest: () => structuredClone(guestState),
    changeState(next, identityChanged) {
      state = next;
      if (!identityChanged) return;
      profileDraft = null;
      wordSession = undefined;
      textSession = undefined;
      dictQuery = '';
      dictLetter = '';
    },
    updateView(full = false) {
      if (full || ['account', 'students'].includes(currentRoute())) render();
      else {
        const accountBadge = header.querySelector('.account-badge');
        if (accountBadge) accountBadge.innerHTML = accounts.badge();
        const note = footer.querySelector('.sync-note');
        if (note) note.textContent = footerMessage();
      }
    },
    page, esc,
  });

  const currentRoute = () => window.location.hash.slice(1) || 'home';
  function navigate(path) {
    if (currentRoute() === path) render();
    else window.location.hash = path;
  }

  const tile = (name, color = '') => `<span class="icon-tile ${color}">${icon(name)}</span>`;
  const link = (path, label, style = '', symbol = 'arrow') => `<a href="#${path}" class="${style || 'button'}">${label}${symbol ? icon(symbol, 17) : ''}</a>`;
  const back = (path, label) => `<a href="#${path}" class="text-link flow-back">${icon('back', 16)}${label}</a>`;
  const brand = `<a class="brand" href="#home" aria-label="In Bloom, главная"><img src="flower.svg" alt="" width="36" height="36"> <span lang="en">In Bloom</span></a>`;
  const badge = (label, mark = 'sparkle') => `<span class="eyebrow badge">${icon(mark, 14)} ${label}</span>`;
  const hasPlan = () => Boolean(state.profile.goals.length && state.history.length === totalQuestions && resultFor(state.history).tier !== null);
  const planFor = () => hasPlan() ? makePlan(resultFor(state.history), state.profile.goals)
    .map((lesson, index) => state.lessons[index] ?? enrichLesson(lesson, state.profile, index)) : null;
  const catalog = () => [...new Map([...starterWords, ...Object.entries(state.dictionary)]).entries()];
  const profileNames = () => state.profile.goals.map(key => goals[key].name).join(' · ');
  const testRoute = () => state.history.length === totalQuestions ? 'result' : 'test';
  const testLabel = () => state.history.length === totalQuestions ? 'Мой результат' : state.history.length ? 'Продолжить тест' : 'Пройти тест';
  const progress = (value, max, label) => `<progress max="${max}" value="${value}" aria-label="${label}"></progress>`;

  function page(title, intro, body, { label, mark, previous, wide = false } = {}) {
    return `<div class="${wide ? 'wrap' : 'narrow'} page">${previous ? back(...previous) : ''}
      <div class="page-head">${label ? badge(label, mark) : ''}<h1>${title}</h1>${intro ? `<p>${intro}</p>` : ''}</div>${body}</div>`;
  }

  function home() {
    return `<section class="wrap hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        ${badge('Английский в твоём ритме')}
        <h1 id="hero-title" lang="en">Hello<em>!</em></h1>
        <h2>Привет! Давай учить английский.</h2>
        <p>Узнай свой уровень и получи личный план с уроками, словами и практикой для твоей цели.</p>
        <div class="actions">${link(hasPlan() ? 'plan' : testRoute(), hasPlan() ? 'Продолжить обучение' : testLabel())}${link('how', 'Как это работает', 'text-link', 'down')}</div>
        <div class="test-meta"><span>${icon('clock', 15)} 28 заданий</span><i aria-hidden="true" class="meta-dot"></i><span>${icon('chart', 16)} Уровни A1–C2</span></div>
      </div>
      <div class="hero-art"><img src="study.webp" width="1320" height="743" alt="Открытый блокнот, наушники и ромашка на сиреневом столе" fetchpriority="high"></div>
    </section>
    <section class="wrap home-section" id="how" aria-labelledby="how-title">
      <h2 class="section-title" id="how-title">Твой путь в английский</h2>
      <p class="section-intro">От первых вопросов до практики на каждый день.</p>
      <div class="feature-grid">
        <article class="feature-card">${tile('checklist')}<h3>Узнай свой уровень</h3><p>Грамматика, чтение, аудирование и письмо. Сложность меняется по твоим ответам.</p></article>
        <article class="feature-card">${tile('path', 'yellow')}<h3>Получи личный план</h3><p>Расскажи о целях и интересах. Уроки учтут их и темы, которые стоит подтянуть.</p></article>
        <article class="feature-card">${tile('book', 'pink')}<h3>Закрепляй на практике</h3><p>После каждого урока тебя ждут домашнее задание и слова для повторения.</p></article>
      </div>
      <div class="practice-banner"><div>${tile('keyboard')}<span><h2>Хочешь просто потренироваться?</h2><p>Карточки со словами и набор английского текста доступны сразу.</p></span></div>${link('practice', 'Открыть тренажёры', 'button light')}</div>
    </section>`;
  }

  function audio(clip, label, source = true) {
    const media = location.protocol === 'file:' ? `assets/listening/${clip.file}.mp3` : clip.media;
    return `<div class="audio-box">${icon('audio')}<audio controls preload="none" aria-label="${label}" src="${media}"></audio><span class="audio-credit">${source ? `<a href="${clip.url}" target="_blank" rel="noopener">ELLLO · ${clip.speakers}</a>` : `ELLLO · ${clip.speakers}`}</span></div>`;
  }

  function writingFeedback(entry) {
    const { answer, feedback } = entry;
    const marks = new Set(feedback.issues);
    if (!feedback.correct && !marks.size) return '';
    const highlighted = tokenize(answer);
    let end = 0;
    const parts = highlighted.map(({index, original}) => {
      const before = esc(answer.slice(end, index));
      end = index + original.length;
      const word = esc(answer.slice(index, end));
      return before + (marks.has(index) ? `<mark class="writing-error">${word}</mark>` : word);
    }).join('') + esc(answer.slice(end));
    return `<div class="writing-feedback"><strong>${feedback.correct ? 'Ответ засчитан' : 'Ответ не совпал с заданием'}</strong><p lang="en">${parts}</p>
      ${feedback.missing.length ? `<p>Нужно добавить <mark class="writing-error" lang="en">${feedback.missing.map(esc).join(', ')}</mark>.</p>` : ''}
      ${!feedback.exact ? `<p>Подходящий вариант · <b lang="en">${esc(feedback.example)}</b></p>` : ''}</div>`;
  }

  function assessmentHistory() {
    return currentRoute() === 'writing-test' && state.writingRetry
      ? [...state.history.slice(0, totalQuestions - questionsPerSkill), ...state.writingRetry]
      : state.history;
  }

  function test() {
    const history = assessmentHistory();
    if (history.length === totalQuestions) return result();
    const writingOnly = currentRoute() === 'writing-test' && state.writingRetry !== null && state.history.length === totalQuestions;
    const question = getQuestion(history);
    const skill = skills[question.skill];
    const index = history.length;
    const stage = writingOnly ? index - (totalQuestions - questionsPerSkill) : index;
    const target = writingOnly ? questionsPerSkill : totalQuestions;
    const prompt = `<h2 class="question" id="question-title" ${question.skill === 'grammar' ? 'lang="en"' : ''}>${esc(question.prompt)}</h2>`;
    const text = question.skill === 'reading' ? `<blockquote class="passage" lang="en">${esc(question.passage)}</blockquote>` : '';
    const sound = question.skill === 'listening' ? audio(clips[question.tier], 'Запись для задания', false) : '';
    const pending = state.pendingWriting?.id === question.id ? state.pendingWriting : null;
    const controls = question.choices
      ? `<fieldset class="options"><legend class="sr-only">Варианты ответа</legend>${getChoices(question).map((choice, order) => `<label class="option"><input type="radio" name="answer" value="${esc(choice)}"${order === 0 ? ' required' : ''}><span ${question.skill === 'grammar' ? 'lang="en"' : ''}>${esc(choice)}</span></label>`).join('')}</fieldset>`
      : `<label class="sr-only" for="written-answer">Твой ответ на английском</label><textarea class="field" id="written-answer" name="answer" required placeholder="Твой ответ по-английски" maxlength="250" lang="en" spellcheck="false" autocomplete="off"></textarea>`;
    return page(writingOnly ? 'Письменная часть' : 'Тест на уровень', writingOnly ? 'Этот результат заменит только оценку письма. Открытые уроки и домашка сохранятся.' : index === 0 ? 'Задания начинаются с простых и меняют сложность по твоим ответам. Можно сделать паузу и вернуться позже.' : '', `
      <div class="progress-head"><span>${writingOnly ? skill.name : `Часть ${Math.floor(index / questionsPerSkill) + 1} из 4 · ${skill.name}`}</span><span>${stage + 1} из ${target}</span></div>
      ${progress(stage, target, 'Прогресс теста')}
      <form id="test-form" class="panel assessment" aria-labelledby="question-title">
        <div class="eyebrow">${icon(skill.icon, 16)} ${skill.name}</div>
        <p class="subtle question">${question.skill === 'listening' ? 'Прочитай вопрос, включи запись и послушай до ответа. Запись можно остановить и переслушать.' : skill.instruction}</p>
        ${text}${sound}${prompt}${pending ? writingFeedback(pending) : controls}
        <div class="foot-actions">${pending ? '<span></span>' : '<button type="button" class="text-link" data-action="skip">Пропустить</button>'}<button type="${pending ? 'button' : 'submit'}" ${pending ? 'data-action="writing-continue"' : ''} class="button">${index === totalQuestions - 1 ? 'Посмотреть результат' : 'Дальше'}${icon('arrow', 17)}</button></div>
      </form>`, { previous: writingOnly ? ['result', 'К результату'] : ['home', 'На главную'] });
  }

  function result() {
    if (state.history.length < totalQuestions) return test();
    const report = resultFor(state.history);
    const description = ['Начальный', 'Базовый', 'Средний', 'Выше среднего', 'Продвинутый', 'Профессиональное владение'];
    const start = `<div class="panel"><h2>Недостаточно ответов</h2><p>Чтобы оценить уровень, ответь хотя бы на несколько заданий одной части.</p><div class="actions"><button type="button" class="button" data-action="reset-incomplete">Начать заново ${icon('replay', 17)}</button></div></div>`;
    const details = report.tier === null ? start : `<div class="panel">
      <div class="result-hero"><strong class="level">${levelNames[report.tier]}</strong><div><h2>${description[report.tier]}</h2><p class="subtle">${report.provisional ? 'Предварительная оценка · часть заданий пропущена' : 'Ориентировочный уровень по шкале CEFR'}</p></div></div>
      ${Object.entries(skills).map(([key, skill]) => {
        const value = report.reports[key];
        return `<div class="skill-row"><span>${skill.name}</span>${progress(value.count >= 2 ? value.tier + 1 : 0, 6, skill.name)}<span>${value.count >= 2 ? levelNames[value.tier] : '—'}</span></div>`;
      }).join('')}
      </div><div class="panel"><h2>Что потренировать</h2><p class="subtle question">${report.focus.slice(0, 2).map(key => `${skills[key].name}${report.reports[key].missed ? ` · ${esc(byId[report.reports[key].missed].topic)}` : ''}`).join('<br>')}</p>
      <div class="actions">${link(hasPlan() ? 'plan' : 'goal', hasPlan() ? 'Открыть личный план' : 'Настроить обучение')}<button type="button" class="text-link" data-action="writing-retry">${state.writingRetry ? 'Продолжить письменную часть' : 'Перепройти письменную часть'}</button></div></div>
      ${state.history.some(entry => entry.feedback && !entry.feedback.exact) ? `<div class="panel"><details><summary>Мои письменные ответы с подсказками</summary>${state.history.filter(entry => entry.feedback && !entry.feedback.exact).map(entry => `<p class="question">${esc(byId[entry.id].prompt)}</p>${writingFeedback(entry)}`).join('')}</details></div>` : ''}`;
    return page('Твой результат', '', details, { previous: ['home', 'На главную'], label: 'Тест завершён', mark: 'check' });
  }

  function chooseGoal() {
    if (state.history.length !== totalQuestions) return test();
    if (resultFor(state.history).tier === null) return result();
    if (!profileDraft) profileDraft = prepareProfile(state.profile);
    const profile = profileDraft;
    return page(hasPlan() ? 'Настройки обучения' : 'Давай познакомимся', 'Расскажи, где тебе пригодится английский и о чём тебе интересно говорить.', `
      <form id="profile-form">
        <section class="panel"><h2>Зачем тебе английский?</h2><p class="subtle">Можно выбрать несколько целей.</p>
        <div class="goal-grid" role="group" aria-label="Цели обучения">${Object.entries(goals).map(([key, goal], index) => `<button class="goal-card" type="button" aria-pressed="${profile.goals.includes(key)}" data-action="goal" data-key="${key}">${tile(goal.icon, ['', 'yellow', 'pink'][index % 3])}<strong>${goal.name}</strong><small>${goal.description}</small></button>`).join('')}</div>
        <label class="form-label" for="situations">В каких ситуациях хочется говорить увереннее?</label><textarea id="situations" class="field" data-profile="situations" maxlength="300" placeholder="Например, на собеседовании или при заселении в отель">${esc(profile.situations)}</textarea></section>
        <section class="panel"><h2>Что тебя увлекает?</h2><div class="split-controls interest-list" role="group" aria-label="Интересы">${Object.entries(interests).map(([key, interest]) => `<button type="button" class="button small outline" data-action="interest" data-key="${key}" aria-pressed="${profile.interests.includes(key)}">${interest.label}</button>`).join('')}</div>
        <label class="form-label" for="hobby">О чём ещё хотелось бы поговорить?</label><input class="field" id="hobby" data-profile="hobby" maxlength="160" value="${esc(profile.hobby)}" placeholder="Например, о фотографии или любимом сериале">
        <label class="form-label" for="learner-name">Как к тебе обращаться? <span class="subtle">По желанию</span></label><input class="field" id="learner-name" data-profile="name" maxlength="35" value="${esc(profile.name)}" placeholder="Твоё имя">
        <label class="form-label" for="profile-amount">Сколько слов добавлять в один день домашки?</label><select class="field number-field" id="profile-amount" data-profile="amount">${wordOptions(profile.amount)}</select></section>
        <div class="foot-actions end"><button type="submit" id="save-profile" class="button" ${profile.goals.length ? '' : 'disabled'}>${hasPlan() ? 'Сохранить настройки' : 'Составить мой план'} ${icon('arrow', 17)}</button></div>
      </form>`, { previous: hasPlan() ? ['plan', 'К урокам'] : ['result', 'К результату'] });
  }

  const wordOptions = value => amounts.map(amount => `<option value="${amount}" ${value === amount ? 'selected' : ''}>${amount} слов</option>`).join('');

  function plan() {
    const lessons = planFor();
    if (!lessons) return page('Уроки', 'Пройди тест и расскажи, для чего тебе английский. Тогда здесь появится первый урок.', `<div class="actions">${link(testRoute(), testLabel())}</div>`, { label: 'Обучение', mark: 'path' });
    const done = state.completed.length;
    const report = resultFor(state.history);
    return page('Мои уроки', `${state.profile.name ? `${esc(state.profile.name)}, твой план готов. ` : ''}${profileNames()} · уровень ${levelNames[report.tier]}.`, `
      <div class="panel plan-summary"><div class="progress-head"><strong>${done === lessons.length ? 'План завершён' : 'Твой прогресс'}</strong><span>${done} из ${lessons.length} уроков</span></div>${progress(done, lessons.length, 'Прогресс плана')}</div>
      <ol class="plan-lessons">${lessons.map((lesson, index) => {
        if (index > done) return `<li class="lesson-row locked">${tile('lock')}<div><h3>Урок ${index + 1}</h3><p>Откроется после предыдущей домашней работы</p></div></li>`;
        const status = state.completed.includes(index) ? 'Пройден' : state.seen.includes(index) ? 'Закончен · домашка в работе' : 'Доступен';
        return `<li class="lesson-row">${tile(state.completed.includes(index) ? 'check' : lesson.icon, index % 2 ? 'yellow' : '')}<div><h3>${esc(lesson.title)}</h3><p>Урок ${index + 1} · ${status}</p></div>${link(`lesson/${index}`, state.seen.includes(index) ? 'Повторить урок' : 'Открыть урок', 'button small outline', 'chevron')}</li>`;
      }).join('')}</ol><div class="settings split-controls">${link('goal', 'Настроить цели и интересы', 'text-link', '')}<button type="button" class="text-link" data-action="retest">Пройти тест заново</button></div>`, { label: 'Личный план', mark: 'path' });
  }

  function wordList(words) {
    return `<ul class="word-list">${words.map(([word, definition]) => `<li class="word-row"><strong lang="en">${esc(word)}</strong><span class="subtle">${esc(definition)}</span></li>`).join('')}</ul>`;
  }

  function rememberWords(words) {
    let changed = false;
    for (const [word, meaning] of words) {
      if (!Object.hasOwn(state.dictionary, word)) {
        state.dictionary[word] = meaning;
        changed = true;
      }
    }
    if (changed) wordSession = undefined;
    return changed;
  }

  function dictionary() {
    return page('Мой словарь', 'Здесь остаются слова и фразы из всех открытых уроков и дней домашки.', `<div class="panel">
      <label class="form-label" for="dictionary-query">Поиск по слову или переводу</label><input type="search" id="dictionary-query" class="field" value="${esc(dictQuery)}" placeholder="Например, рецепт или recipe" autocomplete="off">
      <div class="alphabet" role="group" aria-label="Первая буква английского слова"><button type="button" class="button small outline" data-action="dictionary-letter" data-key="" aria-pressed="${!dictLetter}">Все</button>${[...'abcdefghijklmnopqrstuvwxyz'].map(letter => `<button type="button" class="button small outline" data-action="dictionary-letter" data-key="${letter}" aria-pressed="${letter === dictLetter}">${letter.toUpperCase()}</button>`).join('')}</div>
      <div id="dictionary-results">${dictionaryResults()}</div></div>`, { label: 'Лексика', mark: 'words' });
  }

  function dictionaryResults() {
    const results = dictionarySearch(catalog(), dictQuery, dictLetter);
    return `<p class="subtle question" role="status">${results.length ? `Найдено слов и фраз · ${results.length}` : 'Ничего не нашлось. Попробуй другую букву или запрос.'}</p>${results.length ? wordList(results) : ''}`;
  }

  function lessonAt(index) {
    const lessons = planFor();
    return Number.isInteger(index) && index >= 0 && index <= state.completed.length ? lessons?.[index] : null;
  }

  function lessonExercise(lesson, index) {
    if (lesson.type === 'listening') {
      const clip = clips[lesson.tier];
      const [, prompt, answer] = clip.questions[(index + 1) % clip.questions.length];
      return { clip, prompt, accepted: [answer], language: 'ru' };
    }
    const [prompt, ...accepted] = lesson.drills[0];
    const readExample = lesson.type === 'reading' ? lesson.sample : lesson.followup?.name === 'Чтение' ? lesson.followup.example : null;
    return { prompt, accepted, readExample, language: 'en' };
  }

  function lessonView(index) {
    const lesson = lessonAt(index);
    if (!lesson) return plan();
    const work = state.lessonWork[index] ??= { answer: '', checked: null };
    if (!state.lessons[index]) {
      state.lessons[index] = lesson;
      save();
    }
    if (rememberWords(lesson.words)) save();
    const exercise = lessonExercise(lesson, index);
    const example = lesson.audio ? audio(clips[lesson.tier], 'Запись для урока') : `<blockquote class="passage" lang="en">${esc(lesson.sample)}</blockquote>`;
    const context = lesson.context ? `<div class="panel"><h2>Пример для твоей цели</h2><p class="question">${esc(lesson.context[1])}</p><p lang="en">${esc(lesson.context[2])}</p></div>` : '';
    const missed = lesson.missed ? `<div class="panel"><h2>${esc(lesson.missed.topic)}</h2><p class="subtle question">Разберём задание из теста.</p>
      ${lesson.missed.audio ? audio(clips[lesson.missed.tier], 'Запись из теста') : ''}
      ${lesson.missed.passage && lesson.missed.skill !== 'listening' ? `<blockquote class="passage" lang="en">${esc(lesson.missed.passage)}</blockquote>` : ''}
      <p ${lesson.missed.skill === 'grammar' ? 'lang="en"' : ''}>${esc(lesson.missed.prompt)}</p><p><strong>Подходящий ответ</strong> · <span ${lesson.missed.skill === 'grammar' || lesson.missed.skill === 'writing' ? 'lang="en"' : ''}>${esc(lesson.missed.answers[0])}</span></p>${notes[lesson.missed.topic] ? `<p>${esc(notes[lesson.missed.topic])}</p>` : ''}</div>` : '';
    const followup = lesson.followup ? `<div class="panel"><h2>${lesson.followup.name}</h2><p class="question">${esc(lesson.followup.explanation)}</p>${lesson.followup.audio ? audio(clips[lesson.tier], 'Запись для урока') : `<p lang="en">${esc(lesson.followup.example)}</p>`}</div>` : '';
    const revision = lesson.revision ? `<ul class="lesson-list">${lesson.revision.map(([title, note]) => `<li><strong>${esc(title)}.</strong> ${esc(note)}</li>`).join('')}</ul>` : '';
    const ready = state.seen.includes(index) || work.checked;
    return page(esc(lesson.title), esc(lesson.subtitle), `<div class="panel"><h2>${lesson.type === 'situation' ? 'Ситуация' : 'Правило и пример'}</h2><p class="question">${esc(lesson.explanation)}</p>${example}${revision}</div>${missed}${followup}${context}
      <div class="panel"><h2>Новые слова и фразы</h2>${lesson.interest ? `<p class="subtle">В том числе по теме «${esc(lesson.interest)}».</p>` : ''}${wordList(lesson.words)}</div>
      <form class="panel" id="lesson-form" data-index="${index}"><h2>Попробуй в уроке</h2>
        ${exercise.clip && !lesson.audio ? audio(exercise.clip, 'Аудио для упражнения') : ''}${exercise.readExample ? `<blockquote class="passage question" lang="en">${esc(exercise.readExample)}</blockquote>` : ''}
        <label class="form-label" for="lesson-answer">${esc(exercise.prompt)}</label><input class="field" name="answer" id="lesson-answer" lang="${exercise.language}" maxlength="250" autocomplete="off" value="${esc(work.answer)}" required>
        ${work.checked !== null ? `<p class="validation ${work.checked ? 'good' : 'retry'}" role="status">${work.checked ? 'Верно!' : 'Попробуй ещё раз.'}</p>${work.checked ? '' : `<details><summary>Подсказка</summary><p lang="${exercise.language}">${esc(exercise.accepted[0])}</p></details>`}` : ''}
        <div class="foot-actions end"><button class="button outline" type="submit">Проверить ответ</button></div>
      </form>
      <div class="foot-actions">${ready ? '<span></span>' : '<span class="subtle">Домашка откроется после упражнения.</span>'}<button type="button" class="button" data-action="open-homework" data-index="${index}" ${ready ? '' : 'disabled'}>К домашнему заданию ${icon('arrow', 17)}</button></div>`, { label: `Урок ${index + 1}`, mark: lesson.icon, previous: ['plan', 'К урокам'] });
  }

  function homeworkHub() {
    const lessons = planFor();
    const entries = lessons?.map((lesson, index) => ({lesson, index})).filter(({index}) => state.seen.includes(index)) ?? [];
    const cards = entries.reverse().map(({lesson, index}) => {
      const finished = state.completed.includes(index);
      const days = state.assignments[index]?.days.filter(day => dayStatus(day).done).length ?? 0;
      return `<li class="lesson-row">${tile(finished ? 'check' : 'checklist')}<div><h3>${esc(lesson.title)}</h3><p>Урок ${index + 1} · ${finished ? 'Выполнено' : `${days} из 3 дней`}</p></div>${link(`homework/${index}`, finished ? 'Открыть' : days ? 'Продолжить' : 'К заданию', 'button small outline', 'chevron')}</li>`;
    }).join('');
    return page('Домашние задания', entries.length ? 'Каждое задание разделено на три дня практики. Можно вернуться в любой момент.' : 'Здесь появится домашка, когда ты выполнишь упражнение в первом уроке.', entries.length ? `<ol class="plan-lessons">${cards}</ol>` : link('plan', 'Перейти к урокам'), { label: 'Практика', mark: 'checklist' });
  }

  function homeworkItems(lesson, day) {
    if (day === 0 && lesson.type === 'listening') {
      const clip = clips[lesson.tier];
      const [, prompt, answer] = clip.questions.at(-1);
      return { drills: [[prompt, answer]], clip, language: 'ru' };
    }
    const [phrase, translation] = lesson.words[day % lesson.words.length];
    const recall = [`Вспомни фразу из урока «${translation}».`, phrase];
    const task = day === 0 ? lesson.drills.at(-1) : day === 1 ? (lesson.context?.[4] ?? lesson.drills[0]) : recall;
    return { drills: day === 2 ? [lesson.drills[0], recall] : [task], language: 'en' };
  }

  function homeworkTyping(lesson, day) {
    const texts = [lesson.typingText || lesson.sample, lesson.followup?.audio ? typing[lesson.tier] : (lesson.followup?.example ?? typing[lesson.tier]), lesson.reviewText || typing[(lesson.tier + 1) % typing.length]];
    return texts[day].replace(/[’‘]/g, "'");
  }

  function homework(index) {
    const lesson = lessonAt(index);
    if (!lesson || !state.seen.includes(index)) return homeworkHub();
    if (!state.assignments[index]) {
      if (state.completed.includes(index)) {
        return page('Домашняя работа', `Урок ${index + 1} · ${esc(lesson.title)}`, `<div class="panel"><p class="validation good">Домашняя работа выполнена.</p><div class="actions">${link(`lesson/${index}`, 'Повторить урок')}${link('words', 'Потренировать слова', 'button outline')}</div></div>`, { previous: ['homework', 'К домашним заданиям'] });
      }
      state.assignments[index] = createHomework(lesson, state.profile, lesson.tier, index);
      const previous = state.drafts?.[index];
      if (previous?.answers?.length) {
        const oldDrills = [...lesson.drills, ...lesson.words.map(([word, translation]) => [`Как по-английски «${translation}»?`, word])];
        for (const [number, day] of state.assignments[index].days.entries()) {
          day.fields = homeworkItems(lesson, number).drills.map(([prompt]) => previous.answers[oldDrills.findIndex(([oldPrompt]) => oldPrompt === prompt)] ?? '');
        }
      }
      save();
    }
    const assignment = state.assignments[index];
    const day = assignment.days[assignment.day];
    const visibleWords = day.words.slice(0, day.limit);
    if (rememberWords(visibleWords)) save();
    const complete = state.completed.includes(index);
    const { drills, clip, language } = homeworkItems(lesson, assignment.day);
    const status = dayStatus(day);
    const typingText = homeworkTyping(lesson, assignment.day);
    const nextWord = visibleWords.find(([word]) => !day.quiz[word]);
    const currentWord = day.quizWord && visibleWords.some(([word]) => word === day.quizWord) ? visibleWords.find(([word]) => word === day.quizWord) : nextWord;
    const steps = [[status.topic,'Тема урока'], [status.marked,'Отметки по словам'], [status.quiz,'Тренажёр слов'], [status.typing,'Печать']];
    return page('Домашняя работа', `Урок ${index + 1} · ${esc(lesson.title)}. Прогресс сохраняется по ходу работы.`, `
      <div class="split-controls day-switch" role="group" aria-label="Дни домашнего задания">${assignment.days.map((item, order) => `<button class="button small outline" type="button" data-action="homework-day" data-index="${index}" data-day="${order}" aria-pressed="${assignment.day === order}">День ${order + 1} ${dayStatus(item).done ? icon('check', 15) : ''}</button>`).join('')}</div>
      <div class="panel day-status" aria-label="Прогресс дня">${steps.map(([done, label]) => `<span class="${done ? 'task-done' : ''}">${icon(done ? 'check' : 'clock', 16)} ${label}<span class="sr-only">${done ? ' выполнено' : ' осталось'}</span></span>`).join('')}</div>
      <form class="panel" id="homework-form" data-index="${index}"><h2>Повтори тему</h2>${clip ? audio(clip, 'Аудио для домашнего задания') : ''}
      ${drills.map(([prompt, sample], order) => {
        const checked = day.checked?.[order];
        return `<div class="homework-item"><label for="hw-${order}">${esc(prompt)}</label><input class="field" id="hw-${order}" name="hw-${order}" data-field="${order}" value="${esc(day.fields[order])}" required maxlength="250" lang="${language}" spellcheck="false" autocomplete="off">
          ${checked === true ? '<p class="validation good">Верно</p>' : checked === false ? `<p class="validation retry">Попробуй ещё раз.</p><details><summary>Посмотреть пример ответа</summary><p lang="${language}">${esc(sample)}</p></details>` : ''}</div>`;
      }).join('')}
      <div class="foot-actions">${link(`lesson/${index}`, 'К материалу урока', 'text-link', '')}<button class="button outline" type="submit">Проверить упражнение ${icon('check', 17)}</button></div></form>
      <section class="panel"><div class="section-controls"><h2>Слова на сегодня</h2><label for="daily-limit">Объём <select class="field number-field" id="daily-limit" data-index="${index}">${wordOptions(day.limit)}</select></label></div><p class="subtle question">Отметь, что ты уже запомнил(а), а что ещё хочется повторить.</p>
        <ul class="word-list">${visibleWords.map(([word, definition]) => `<li class="word-row mark-row"><strong lang="en">${esc(word)}</strong><span class="subtle">${esc(definition)}</span><div class="split-controls mini-controls" role="group" aria-label="Как запомнилось ${esc(word)}">${[['known','Помню'],['repeat','Повторить']].map(([key,label]) => `<button class="button small outline" type="button" data-action="mark-word" data-index="${index}" data-word="${esc(word)}" data-key="${key}" aria-pressed="${day.marks[word] === key}">${label}</button>`).join('')}</div></li>`).join('')}</ul></section>
      <section class="panel"><h2>Тренажёр домашки</h2><p class="subtle question">Вспомни перевод всех ${visibleWords.length} слов из этой подборки. Можно повторять отдельные слова.</p>
      ${homeQuiz(currentWord, day, index, visibleWords)}
      </section>
      <section class="panel" id="home-typing" data-index="${index}"><h2>Тренировка печати</h2><p class="subtle question">Перепечатай фразу целиком, включая знаки препинания.</p>
        <p class="typing-copy" id="home-typing-copy" lang="en" aria-label="${esc(typingText)}">${esc(typingText)}</p>
        <label class="sr-only" for="home-typing-input">Текст для домашней тренировки печати</label><textarea class="field" id="home-typing-input" lang="en" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="600" ${day.typing.done ? 'readonly' : ''}>${esc(day.typing.value)}</textarea>
        <div class="typing-stats"><span>Точность · <strong id="home-typing-accuracy">—</strong></span><span id="home-typing-status" role="status"></span></div></section>
      <div class="foot-actions">${complete ? '<span class="validation good">Домашняя работа выполнена.</span>' : assignment.days.every(item => dayStatus(item).done) ? '<span class="validation good">Выполнены все три дня.</span>' : '<span class="subtle">Заверши все три дня, чтобы открыть следующий урок.</span>'}${complete ? link('plan', 'К урокам') : `<button class="button" data-action="finish-homework" data-index="${index}" ${assignment.days.every(item => dayStatus(item).done) ? '' : 'disabled'}>Завершить домашку ${icon('check', 17)}</button>`}</div>`, { previous: ['homework', 'К домашним заданиям'] });
  }

  function homeQuiz(item, day, index, words) {
    const answered = words.filter(([word]) => day.quiz[word]);
    const options = answered.length ? `<details><summary>Проверенные слова · ${answered.length} из ${words.length}</summary><ul class="word-list">${answered.map(([word, translation]) => `<li class="word-row"><strong lang="en">${esc(word)}</strong><span>${esc(translation)} · ${day.quiz[word].correct ? 'верно' : 'на повторение'}</span><button type="button" class="button small outline" data-action="quiz-again" data-index="${index}" data-word="${esc(word)}">Ещё раз</button></li>`).join('')}</ul></details>` : '';
    const feedback = day.quizLast ? `<p class="validation ${day.quizLast.correct ? 'good' : 'retry'}" role="status">${day.quizLast.correct ? 'Верно' : 'На повторение'} · <span lang="en">${esc(day.quizLast.word)}</span></p>` : '';
    if (!item) return `<p class="validation good">Все слова проверены.</p>${feedback}${options}`;
    const [word, translation] = item;
    return `<form id="home-quiz" data-index="${index}" data-word="${esc(word)}"><label class="form-label" for="home-quiz-input">${esc(translation)}</label><input class="field" id="home-quiz-input" name="answer" lang="en" autocomplete="off" spellcheck="false" required maxlength="100" value="${day.quizDraft?.word === word ? esc(day.quizDraft.answer) : ''}"><div class="foot-actions end"><button type="submit" class="button outline">Проверить слово</button></div></form>
      ${feedback}${options}`;
  }

  function lessonDone(index) {
    const lesson = lessonAt(index);
    if (!lesson || !state.completed.includes(index)) return plan();
    const next = lessonAt(index + 1);
    return page(next ? 'Урок пройден!' : 'План пройден!', next ? 'Домашнее задание выполнено. Можно переходить к следующему уроку.' : 'Ты прошёл все уроки и домашние задания своего плана.', `<div class="panel"><h2>${next ? `Следующий урок · ${esc(next.title)}` : 'Повтори слова из курса'}</h2><div class="actions">${next ? link(`lesson/${index + 1}`, 'Открыть урок') : link('words', 'Тренировать слова')}${link('plan', 'К моему плану', 'button outline', '')}</div></div>`, { label: 'Задание выполнено', mark: 'check' });
  }

  function practice() {
    return page('Тренажёры', 'Запоминай слова и набирай английские фразы в своём темпе.', `<div class="practice-grid">
      <article class="practice-card">${tile('words')}<h3>Тренажёр слов</h3><p>Переворачивай карточки, проверяй себя и повторяй знакомые и новые фразы.</p>${link('words', 'Открыть карточки', 'text-link')}</article>
      <article class="practice-card">${tile('keyboard', 'yellow')}<h3>Тренажёр печати</h3><p>Набирай английские тексты. Тренажёр покажет скорость, точность и места ошибок.</p>${link('typing', 'Начать печатать', 'text-link')}</article>
    </div>`, { label: 'Практика', mark: 'book' });
  }

  function newWordSession(mode = 'cards', onlyDue = false) {
    const words = catalog();
    const due = words.filter(([word]) => (state.review[word]?.due ?? 0) <= Date.now());
    const sorted = [...words].sort(([a], [b]) => (state.review[a]?.due ?? 0) - (state.review[b]?.due ?? 0));
    wordSession = { mode, deck: onlyDue ? due : sorted, index: 0, flipped: false, feedback: null, correct: 0 };
  }

  function words() {
    if (!wordSession) newWordSession();
    const { mode, deck, index, flipped, feedback, correct } = wordSession;
    const item = deck[index];
    const due = catalog().filter(([word]) => (state.review[word]?.due ?? 0) <= Date.now()).length;
    const modeControls = `<div class="split-controls"><button type="button" class="button small outline" data-action="word-mode" data-mode="cards" aria-pressed="${mode === 'cards'}">Карточки</button><button type="button" class="button small outline" data-action="word-mode" data-mode="quiz" aria-pressed="${mode === 'quiz'}">Проверка слов</button></div>`;
    let body;
    if (!item) {
      body = `<div class="question"><h2>${deck.length ? 'Раунд завершён' : 'На сегодня слов к повторению нет'}</h2>${mode === 'quiz' && deck.length ? `<p>Верных ответов · ${correct} из ${deck.length}</p>` : ''}</div><div class="actions"><button type="button" class="button" data-action="word-restart">Начать новый раунд ${icon('replay', 17)}</button></div>`;
    } else if (mode === 'cards') {
      body = `<button class="flash" type="button" data-action="flip"><strong lang="${flipped ? 'ru' : 'en'}">${esc(flipped ? item[1] : item[0])}</strong><span>${flipped ? 'Показать английскую фразу' : 'Нажми, чтобы увидеть перевод'}</span></button>
        <div class="foot-actions"><button type="button" class="text-link" data-action="word-prev" ${index < 1 ? 'disabled' : ''}>${icon('back', 16)} Назад</button><button type="button" class="button" data-action="word-next">${index + 1 === deck.length ? 'Завершить' : 'Следующая'} ${icon('arrow', 17)}</button></div>`;
    } else {
      body = `<form id="word-form"><div class="flash"><strong>${esc(item[1])}</strong><span>Напиши по-английски</span></div>
        <label class="sr-only" for="word-answer">Ответ</label><input class="field" id="word-answer" name="answer" required maxlength="120" lang="en" spellcheck="false" autocomplete="off" value="${esc(feedback?.answer)}" ${feedback ? 'readonly' : ''}>
        ${feedback ? `<p class="validation ${feedback.correct ? 'good' : 'retry'}" role="status">${feedback.correct ? 'Верно!' : `Подходящий ответ · <span lang="en">${esc(item[0])}</span>`}</p>` : ''}
        <div class="foot-actions end">${feedback ? `<button class="button" type="button" data-action="word-next">${index + 1 === deck.length ? 'К итогам' : 'Дальше'} ${icon('arrow', 17)}</button>` : `<button class="button" type="submit">Проверить ${icon('check', 17)}</button>`}</div></form>`;
    }
    return page('Тренажёр слов', 'Повторяй слова из уроков и домашки, которые уже появились в твоём словаре.', `<div class="panel">${modeControls}<div class="progress-head question"><span>${item ? `${index + 1} из ${deck.length}` : ''}</span><span>К повторению · ${due}</span></div>${body}</div>
      ${mode === 'quiz' ? '<div class="actions"><button type="button" class="text-link" data-action="words-due">Проверить слова, которые пора повторить</button></div>' : ''}`, { previous: ['practice', 'К тренажёрам'] });
  }

  function newTypingSession(index) {
    const report = state.history.length === totalQuestions ? resultFor(state.history) : null;
    textSession = { index: index ?? report?.tier ?? 0, typed: '', start: null, end: null, attempts: 0, accurate: 0 };
  }

  function typer() {
    if (!textSession) newTypingSession();
    const { index, typed, end } = textSession;
    return page('Тренажёр печати', 'Перепечатай текст, включая пробелы и знаки препинания.', `<div class="panel">
      <div class="progress-head"><span>Текст ${index + 1} из ${typing.length}</span><span>Рекорд · <b id="typing-best">${state.typingBest}</b> сл/мин</span></div>
      <p id="typing-copy" class="typing-copy" lang="en" aria-label="${esc(typing[index])}">${esc(typing[index])}</p>
      <label class="sr-only" for="typing-input">Перепечатай текст</label><textarea class="field" id="typing-input" lang="en" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Начни печатать здесь…" maxlength="300" ${end ? 'readonly' : ''}>${esc(typed)}</textarea>
      <div class="typing-stats"><span>Скорость · <strong id="wpm">0</strong> сл/мин</span><span>Точность · <strong id="accuracy">—</strong></span><span id="typing-done" role="status"></span></div>
      <div class="foot-actions"><button class="text-link" type="button" data-action="typing-reset">${icon('replay', 16)} Сначала</button><button class="button outline" type="button" data-action="typing-next">Другой текст ${icon('arrow', 17)}</button></div></div>`, { previous: ['practice', 'К тренажёрам'] });
  }

  function updateTyping() {
    const target = typing[textSession.index];
    const { typed, start, end, attempts, accurate } = textSession;
    showTyping('#typing-copy', target, typed);
    const correct = [...typed].filter((character, index) => target[index] === character).length;
    const wpm = start === null ? 0 : Math.round(correct / 5 * 60_000 / Math.max(1_000, (end ?? Date.now()) - start));
    document.querySelector('#wpm').textContent = wpm;
    document.querySelector('#accuracy').textContent = attempts ? `${Math.round(accurate / attempts * 100)}%` : '—';
    if (end && wpm > state.typingBest) {
      state.typingBest = wpm;
      save();
    }
    document.querySelector('#typing-best').textContent = state.typingBest;
    if (end) document.querySelector('#typing-done').textContent = 'Текст набран!';
  }

  function showTyping(selector, target, typed) {
    document.querySelector(selector).innerHTML = [...target].map((character, index) => {
      const style = typed[index] === character ? 'right' : index < typed.length ? 'wrong' : index === typed.length ? 'current' : '';
      return `<span class="${style}" aria-hidden="true">${esc(character)}</span>`;
    }).join('');
  }

  function updateHomeworkTyping(index) {
    const assignment = state.assignments[index];
    const day = assignment.days[assignment.day].typing;
    showTyping('#home-typing-copy', homeworkTyping(lessonAt(index), assignment.day), day.value);
    document.querySelector('#home-typing-accuracy').textContent = day.attempts ? `${Math.round(day.accurate / day.attempts * 100)}%` : '—';
    if (day.done) document.querySelector('#home-typing-status').textContent = 'Фраза набрана!';
  }

  function captureTyping(progressData, event, value, target) {
    const inserted = typeof event.data === 'string' && event.inputType?.startsWith('insert') ? event.data : '';
    if (!inserted) return;
    const from = event.target.selectionEnd - inserted.length;
    progressData.attempts += inserted.length;
    progressData.accurate += [...inserted].filter((character, index) => target[from + index] === value[from + index]).length;
  }

  function render({ focus = false } = {}) {
    const route = currentRoute();
    const [view, arg] = route.split('/');
    const index = arg !== undefined && /^\d+$/.test(arg) ? Number(arg) : -1;
    const section = ['lesson', 'goal'].includes(view) ? 'plan' : view === 'done' ? 'homework' : ['words', 'typing'].includes(view) ? 'practice' : ['result', 'writing-test'].includes(view) ? 'test' : view;
    const pages = { home, how: home, test, result, 'writing-test': test, goal: chooseGoal, plan, practice, words, typing: typer, dictionary,
      lesson: () => lessonView(index), homework: () => index < 0 ? homeworkHub() : homework(index), done: () => lessonDone(index),
      account: accounts.account, students: accounts.students };
    const nav = [[testRoute(), 'Тест', 'test'], ['plan', 'Уроки', 'plan'], ['homework', 'Домашка', 'homework'], ['dictionary', 'Словарь', 'dictionary'], ['practice', 'Тренажёры', 'practice']];
    const action = accounts.enabled
      ? `<a href="#account" class="account-badge"${view === 'account' ? ' aria-current="page"' : ''}>${accounts.badge()}</a>`
      : link(hasPlan() ? 'plan' : testRoute(), hasPlan() ? 'К обучению' : testLabel(), 'button small outline');
    header.innerHTML = `<div class="wrap topbar">${brand}<nav class="nav" aria-label="Основное">${nav.map(([target, title, parent]) => `<a href="#${target}"${parent === section ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav><div class="top-action">${action}</div></div>`;
    footer.innerHTML = `<div class="wrap footer-row">${brand}<span class="sync-note">${esc(footerMessage())}</span></div>`;
    main.innerHTML = accounts.opening() && !['account', 'students'].includes(view)
      ? page('Загружаем прогресс', '', '<div class="panel" role="status">Подключаемся к твоему аккаунту…</div>')
      : (Object.hasOwn(pages, view) ? pages[view] : home)();
    if (view === 'typing' && main.querySelector('#typing-input')) updateTyping();
    if (view === 'homework' && main.querySelector('#home-typing-copy')) updateHomeworkTyping(index);
    const title = main.querySelector('h1').textContent;
    document.title = view === 'home' || view === 'how' ? 'In Bloom — английский в твоём ритме' : `${title} · In Bloom`;
    if (view === 'how' && main.querySelector('#how')) {
      document.querySelector('#how').scrollIntoView();
      if (focus) {
        const heading = document.querySelector('#how-title');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    } else if (focus) {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  }

  function answerTest(answer, skipped = false) {
    const question = getQuestion(assessmentHistory());
    if (!question || (!skipped && !String(answer).trim())) return;
    const entry = { id: question.id, correct: !skipped && matches(answer, question.answers), skipped };
    if (!skipped && question.skill === 'writing') {
      entry.answer = String(answer).trim();
      entry.feedback = assess(entry.answer, question.answers);
      entry.correct = entry.feedback.correct;
      if (!entry.feedback.exact) {
        state.pendingWriting = entry;
        save();
        render({ focus: true });
        return;
      }
    }
    recordTest(entry);
  }

  function recordTest(entry) {
    state.pendingWriting = null;
    const writingOnly = currentRoute() === 'writing-test' && state.writingRetry;
    if (writingOnly) {
      state.writingRetry.push(entry);
      if (state.writingRetry.length === questionsPerSkill) {
        state.history.splice(totalQuestions - questionsPerSkill, questionsPerSkill, ...state.writingRetry);
        state.writingRetry = null;
        save();
        navigate('result');
        return;
      }
    } else state.history.push(entry);
    save();
    if (!writingOnly && state.history.length === totalQuestions) navigate('result');
    else render({ focus: true });
  }

  function reset(asking) {
    if (asking && !window.confirm('Начать новый тест? Текущий план и прогресс уроков будут сброшены.')) return;
    state = { ...emptyState(), dictionary: state.dictionary, review: state.review, typingBest: state.typingBest };
    profileDraft = null;
    wordSession = undefined;
    save({ reset: true });
    navigate('test');
  }

  main.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.target;
    const data = new FormData(form);
    if (accounts.submit(form, data)) return;
    if (form.id === 'test-form') {
      const answer = data.get('answer');
      if (answer?.trim()) answerTest(answer);
      else {
        const field = form.elements.namedItem('answer');
        field.setCustomValidity('Введи ответ или пропусти задание.');
        field.reportValidity();
      }
    } else if (form.id === 'profile-form') {
      if (!profileDraft?.goals.length) return;
      state.profile = prepareProfile(profileDraft);
      profileDraft = null;
      save();
      navigate('plan');
    } else if (form.id === 'lesson-form') {
      const index = Number(form.dataset.index);
      const lesson = lessonAt(index);
      const work = state.lessonWork[index];
      if (!lesson || !work) return;
      const exercise = lessonExercise(lesson, index);
      work.checked = checkAnswer(data.get('answer'), exercise.accepted);
      save();
      render();
      main.querySelector(work.checked ? '[data-action="open-homework"]' : '#lesson-answer')?.focus({preventScroll: true});
    } else if (form.id === 'homework-form') {
      const index = Number(form.dataset.index);
      const lesson = lessonAt(index);
      const assignment = state.assignments[index];
      if (!lesson || !assignment) return;
      const day = assignment.days[assignment.day];
      const { drills } = homeworkItems(lesson, assignment.day);
      day.fields = drills.map((_, order) => data.get(`hw-${order}`));
      day.checked = drills.map(([, ...accepted], order) => checkAnswer(day.fields[order], accepted));
      save();
      render();
      main.querySelector(day.checked.every(Boolean) ? '#daily-limit' : `#hw-${day.checked.indexOf(false)}`)?.focus({preventScroll: true});
    } else if (form.id === 'home-quiz') {
      const index = Number(form.dataset.index);
      const assignment = state.assignments[index];
      if (!assignment) return;
      const day = assignment.days[assignment.day];
      const word = form.dataset.word;
      if (!day.words.slice(0, day.limit).some(([entry]) => entry === word)) return;
      const response = String(data.get('answer') ?? '').trim();
      if (!response) return;
      const correct = matches(response, [word]) || globalThis.BloomWriting.normalize(response) === globalThis.BloomWriting.normalize(word);
      day.quiz[word] = { correct, response };
      day.quizLast = { word, correct };
      day.quizWord = '';
      day.quizDraft = null;
      const streak = correct && day.marks[word] !== 'repeat' ? (state.review[word]?.streak ?? 0) + 1 : 0;
      state.review[word] = { streak, due: Date.now() + (streak ? Math.min(30, 2 ** (streak - 1)) * 86_400_000 : 0) };
      save();
      render();
      document.querySelector('#home-quiz-input')?.focus({preventScroll: true});
    } else if (form.id === 'word-form' && !wordSession.feedback) {
      const [word] = wordSession.deck[wordSession.index];
      const answer = data.get('answer');
      const correct = matches(answer, [word]);
      wordSession.feedback = { answer, correct };
      const streak = correct ? (state.review[word]?.streak ?? 0) + 1 : 0;
      const days = streak ? Math.min(30, 2 ** (streak - 1)) : 0;
      state.review[word] = { streak, due: Date.now() + days * 86_400_000 };
      if (correct) wordSession.correct += 1;
      save();
      render();
      document.querySelector('[data-action="word-next"]').focus();
    }
  });

  main.addEventListener('click', event => {
    const accountAction = event.target.closest('button[data-account-action]');
    if (accountAction) {
      accounts.click(accountAction.dataset.accountAction);
      return;
    }
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const { action, key, index: raw, word, mode, day } = button.dataset;
    const index = Number(raw);
    const assignment = state.assignments[index];
    switch (action) {
      case 'skip': answerTest('', true); break;
      case 'writing-continue':
        if (state.pendingWriting) recordTest(state.pendingWriting);
        break;
      case 'writing-retry':
        if (state.history.length !== totalQuestions) break;
        state.writingRetry ??= [];
        save();
        navigate('writing-test');
        break;
      case 'reset-incomplete': reset(false); break;
      case 'retest': reset(true); break;
      case 'goal':
      case 'interest': {
        const field = action === 'goal' ? 'goals' : 'interests';
        const values = profileDraft[field];
        profileDraft[field] = values.includes(key) ? values.filter(value => value !== key) : [...values, key];
        button.setAttribute('aria-pressed', profileDraft[field].includes(key));
        document.querySelector('#save-profile').disabled = !profileDraft.goals.length;
        break;
      }
      case 'dictionary-letter':
        dictLetter = key;
        for (const control of main.querySelectorAll('[data-action="dictionary-letter"]')) control.setAttribute('aria-pressed', control === button);
        document.querySelector('#dictionary-results').innerHTML = dictionaryResults();
        break;
      case 'open-homework':
        if (!lessonAt(index)) break;
        if (!state.seen.includes(index)) {
          const work = state.lessonWork[index];
          if (!work?.checked) break;
          state.seen.push(index);
          save();
        }
        navigate(`homework/${index}`);
        break;
      case 'homework-day':
        assignment.day = Number(day);
        save();
        render();
        main.querySelector(`[data-day="${day}"]`).focus({preventScroll: true});
        break;
      case 'mark-word':
        assignment.days[assignment.day].marks[word] = key;
        if (key === 'repeat') state.review[word] = { streak: 0, due: Date.now() };
        save();
        render();
        [...main.querySelectorAll('[data-action="mark-word"]')].find(item => item.dataset.word === word && item.dataset.key === key)?.focus({preventScroll: true});
        break;
      case 'quiz-again':
        assignment.days[assignment.day].quizWord = word;
        save();
        render();
        main.querySelector('#home-quiz-input').focus();
        break;
      case 'finish-homework':
        if (!lessonAt(index) || !assignment?.days.every(item => dayStatus(item).done) || state.completed.includes(index)) break;
        state.completed.push(index);
        save();
        navigate(`done/${index}`);
        break;
      case 'word-mode':
        newWordSession(mode);
        render();
        main.querySelector(`[data-mode="${mode}"]`).focus();
        break;
      case 'word-restart':
      case 'words-due':
        newWordSession(wordSession.mode, action === 'words-due');
        render({ focus: true });
        break;
      case 'flip':
        wordSession.flipped = !wordSession.flipped;
        render();
        main.querySelector('[data-action="flip"]').focus();
        break;
      case 'word-next':
      case 'word-prev':
        wordSession.index += action === 'word-next' ? 1 : -1;
        wordSession.flipped = false;
        wordSession.feedback = null;
        render();
        (main.querySelector('#word-answer, [data-action="flip"], [data-action="word-restart"]') ?? main).focus();
        break;
      case 'typing-reset':
      case 'typing-next':
        newTypingSession((textSession.index + Number(action === 'typing-next')) % typing.length);
        render();
        document.querySelector('#typing-input').focus();
        break;
    }
  });

  main.addEventListener('input', event => {
    const field = event.target;
    accounts.input(field);
    if (field.id === 'written-answer') field.setCustomValidity('');
    if (field.dataset.profile) {
      profileDraft[field.dataset.profile] = field.dataset.profile === 'amount' ? Number(field.value) : field.value;
    }
    if (field.id === 'dictionary-query') {
      dictQuery = field.value;
      document.querySelector('#dictionary-results').innerHTML = dictionaryResults();
    }
    if (field.form?.id === 'lesson-form') {
      state.lessonWork[Number(field.form.dataset.index)].answer = field.value;
      save();
    }
    if (field.form?.id === 'homework-form' || field.form?.id === 'home-quiz') {
      const assignment = state.assignments[Number(field.form.dataset.index)];
      const day = assignment.days[assignment.day];
      if (field.id === 'home-quiz-input') day.quizDraft = { word: field.form.dataset.word, answer: field.value };
      else day.fields[Number(field.dataset.field)] = field.value;
      save();
    }
    if (field.id === 'home-typing-input') {
      const index = Number(document.querySelector('#home-typing').dataset.index);
      const assignment = state.assignments[index];
      const day = assignment.days[assignment.day].typing;
      const target = homeworkTyping(lessonAt(index), assignment.day);
      const value = field.value.replace(/[’‘]/g, "'");
      captureTyping(day, event, value, target);
      day.value = value;
      day.done = day.value === target;
      save();
      if (day.done) {
        render();
        main.querySelector('#home-typing-input').focus({preventScroll: true});
      } else updateHomeworkTyping(index);
    }
    if (field.id !== 'typing-input' || textSession.end) return;
    captureTyping(textSession, event, field.value, typing[textSession.index]);
    textSession.typed = field.value;
    if (textSession.start === null && field.value) textSession.start = Date.now();
    if (field.value === typing[textSession.index]) {
      textSession.end = Date.now();
      field.readOnly = true;
    }
    updateTyping();
  });

  main.addEventListener('toggle', event => accounts.rememberEmailSettings(event.target), true);

  main.addEventListener('change', event => {
    const field = event.target;
    if (field.id !== 'daily-limit') return;
    const assignment = state.assignments[Number(field.dataset.index)];
    const amount = Number(field.value);
    if (!amounts.includes(amount)) return;
    assignment.days[assignment.day].limit = amount;
    save();
    render();
    document.querySelector('#daily-limit').focus({preventScroll: true});
  });

  main.addEventListener('focusin', event => {
    const field = event.target;
    if (field.id !== 'home-typing-input' || field.readOnly || field.dataset.caret || !field.value) return;
    if (field.selectionStart === 0 && field.selectionEnd === 0) field.setSelectionRange(field.value.length, field.value.length);
    field.dataset.caret = 'placed';
  });

  for (const event of ['paste', 'drop']) main.addEventListener(event, change => {
    if (['typing-input', 'home-typing-input'].includes(change.target.id)) change.preventDefault();
  });

  window.addEventListener('hashchange', () => {
    render({ focus: true });
  });
  document.querySelector('.skip-link').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  });
  render();
  accounts.init();
})();
