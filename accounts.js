(() => {
  const { same, mergeProgress } = globalThis.BloomProgressSync;
  const copy = value => JSON.parse(JSON.stringify(value));
  const temporarilyUnavailable = 'Не удалось связаться с сервером. Попробуй ещё раз.';
  const avatars = {
    tulip: ['🌷', 'Тюльпан'],
    sprig: ['🌿', 'Веточка'],
    lemon: ['🍋', 'Лимон'],
    butterfly: ['🦋', 'Бабочка'],
    tea: ['☕', 'Чашка'],
    moon: ['🌙', 'Луна'],
  };
  const avatarKey = value => Object.hasOwn(avatars, value) ? value : 'tulip';
  const avatar = (value, size = '') => {
    const key = avatarKey(value);
    return `<span class="account-avatar ${size}" data-avatar="${key}" aria-hidden="true">${avatars[key][0]}</span>`;
  };
  const errors = {
    'auth/invalid-credential': 'Проверь электронную почту и пароль.',
    'auth/invalid-email': 'Проверь адрес электронной почты.',
    'auth/weak-password': 'Выбери пароль длиной не меньше 8 символов.',
    'auth/too-many-requests': 'Слишком много попыток. Попробуй чуть позже.',
    'auth/unauthorized-domain': 'Вход по этому адресу сайта пока недоступен.',
    'auth/requires-recent-login': 'Войди ещё раз с текущей почтой и паролем, затем запроси смену адреса.',
    'auth/email-already-in-use': 'С этим адресом уже связан аккаунт. Укажи другую почту.',
    'auth/network-request-failed': temporarilyUnavailable,
  };

  function create({ fresh, normalize, summary, read, readGuest, changeState, updateView, page, esc }) {
    const config = globalThis.BloomFirebaseConfig;
    const localFile = globalThis.location?.protocol === 'file:';
    let status = localFile ? 'local' : config ? 'loading' : 'disabled';
    let client;
    let user;
    let connection;
    let email = '';
    let alternateEmail = null;
    let emailSettingsOpen = false;
    let registration;
    let mode = 'login';
    let message = '';
    let busy = false;
    let opening = false;
    let owner = false;
    let learners;
    let nextPage;
    let view = 'account';
    let profileDraft;

    const cacheKey = uid => `in-bloom-account:${config.projectId}:${uid}`;
    function saveCache(session) {
      try {
        localStorage.setItem(cacheKey(session.uid), JSON.stringify({
          base: session.base,
          draft: read(),
          reset: Boolean(session.reset),
        }));
        session.cacheError = false;
      } catch {
        session.cacheError = true;
      }
    }

    function getCache(uid) {
      try { return JSON.parse(localStorage.getItem(cacheKey(uid))); }
      catch { return null; }
    }

    function footer() {
      if (!connection) return '';
      if (connection.failed) return connection.cacheError
        ? 'Не удалось сохранить последние изменения'
        : 'Прогресс сохранён в браузере. Синхронизация ожидает подключения';
      if (connection.pending || connection.writing) return 'Синхронизируем прогресс…';
      return 'Прогресс сохранён в аккаунте';
    }

    function schedule(session, delay = 900) {
      clearTimeout(session.timer);
      session.timer = setTimeout(() => sync(session), delay);
    }

    function save({ reset = false } = {}) {
      const session = connection;
      if (!session) return false;
      if (reset) session.reset += 1;
      session.pending = true;
      saveCache(session);
      schedule(session);
      return true;
    }

    function sync(session = connection, profile) {
      if (!session || session !== connection) return Promise.resolve(false);
      clearTimeout(session.timer);
      if (session.writing) return session.writing;
      if (!session.pending && !profile) return Promise.resolve(true);
      const base = session.base;
      const draft = copy(read());
      const reset = session.reset;
      session.failed = false;
      session.writing = client.save(
        session.uid,
        remote => mergeProgress(base, draft, remote ? normalize(remote) : fresh(), Boolean(reset)),
        summary,
        session.name?.trim().slice(0, 60) || 'Ученик',
        profile,
      ).then(saved => {
        if (session !== connection) return false;
        const current = read();
        const normalized = normalize(saved.progress);
        const laterReset = reset !== session.reset;
        const next = mergeProgress(draft, current, normalized, laterReset);
        session.base = copy(normalized);
        session.name = saved.name;
        if (saved.avatar) session.avatar = avatarKey(saved.avatar);
        if (!laterReset) session.reset = 0;
        session.pending = !same(next, normalized);
        if (!same(next, current)) {
          changeState(next, false);
          updateView(true);
        }
        saveCache(session);
        if (session.pending) schedule(session);
        return true;
      }).catch(() => {
        if (session !== connection) return false;
        session.failed = true;
        saveCache(session);
        if (session.pending && navigator.onLine) schedule(session, 15000);
        return false;
      }).finally(() => {
        session.writing = null;
        if (session === connection) updateView();
      });
      return session.writing;
    }

    async function identity(nextUser) {
      const enteredName = registration?.email.toLowerCase() === nextUser?.email?.toLowerCase() ? registration?.name : undefined;
      if (user?.uid !== nextUser?.uid || nextUser?.emailVerified) {
        alternateEmail = null;
        emailSettingsOpen = false;
      }
      if (connection) clearTimeout(connection.timer);
      if (user?.uid !== nextUser?.uid && connection) changeState(readGuest(), true);
      connection = null;
      user = nextUser;
      status = 'ready';
      if (nextUser?.email) email = nextUser.email;
      owner = false;
      learners = undefined;
      nextPage = null;
      profileDraft = undefined;
      opening = Boolean(nextUser);
      updateView(true);
      if (!opening) return;

      const cached = getCache(nextUser.uid);
      const [snapshot, permission] = await Promise.allSettled([
        client.snapshot(nextUser.uid),
        nextUser.emailVerified ? client.owner(nextUser.uid) : false,
      ]);
      if (user !== nextUser) return;
      const server = snapshot.status === 'fulfilled' ? snapshot.value : null;
      const base = normalize(server?.progress ?? cached?.base);
      const draft = cached ? mergeProgress(normalize(cached.base), normalize(cached.draft), base, cached.reset) : base;
      connection = { uid: nextUser.uid, base: copy(base), name: server?.name ?? enteredName ?? nextUser.displayName, avatar: avatarKey(server?.avatar), reset: cached?.reset ? 1 : 0,
        failed: !server, pending: !server?.name || !same(draft, base) };
      owner = permission.status === 'fulfilled' && permission.value;
      opening = false;
      changeState(draft, true);
      updateView(true);
      if (connection.pending) sync(connection);
      if (view === 'students' && owner) loadStudents();
    }

    async function init() {
      if (!config || localFile) return;
      try {
        client = await globalThis.BloomFirebase.connect(config);
        client.watch(identity);
      } catch (error) {
        console.warn('In Bloom account initialization failed:', error.code ?? error.name);
        status = 'error';
        updateView();
      }
      window.addEventListener('online', () => sync());
      window.addEventListener('pagehide', () => {
        if (connection?.pending) sync();
      });
    }

    const statusLine = () => `<p class="account-message" role="status">${esc(message)}</p>`;
    const disabled = () => busy ? 'disabled' : '';
    const button = (action, title, style = 'button outline') =>
      `<button type="button" class="${style}" data-account-action="${action}" ${disabled()}>${title}</button>`;
    const nameInput = name => `<label>Имя <input name="displayName" type="text" autocomplete="nickname" maxlength="60" value="${esc(name)}" required></label>`;
    const stats = data => [
      ['Уровень английского', data.level || '—', data.level ? '' : 'После теста'],
      ['Ответы в тесте', data.testAnswered, 'из 28'],
      ['Пройдено уроков', data.lessons],
      ['Дни домашки', data.homeworkDays],
      ['Выучено слов', data.words],
      ['Рекорд печати', data.typingBest, 'сл/мин'],
    ];

    function emailSettings() {
      if (user.emailVerified) return '';
      return `<details id="account-email-settings" class="account-email-settings" ${emailSettingsOpen ? 'open' : ''}>
        <summary>Подтверждение почты</summary>
        <p class="subtle">Почту можно подтвердить в любое время. Письмо придёт от <strong>noreply@<wbr>${esc(config.authDomain)}</strong>.</p>
        <div class="actions">${button('resend', 'Отправить письмо', 'button small outline')}${button('verify', 'Почта подтверждена', 'button small outline')}</div>
        ${alternateEmail === null
          ? `<div class="actions">${button('alternate-email', 'Использовать другую почту', 'text-link')}</div>`
          : `<form id="alternate-email-form" class="account-form alternate-email-form">
              <p class="subtle">Аккаунт перейдёт на новый адрес после подтверждения по ссылке.</p>
              <label>Новая электронная почта <input name="alternateEmail" type="email" autocomplete="email" value="${esc(alternateEmail)}" required></label>
              <div class="split-controls"><button class="button outline" ${disabled()}>Подтвердить новый адрес</button>${button('cancel-email', 'Отмена', 'text-link')}</div>
            </form>`}
      </details>`;
    }

    function rememberEmailSettings(details) {
      if (details.id === 'account-email-settings' && details.isConnected) emailSettingsOpen = details.open;
    }

    function profile() {
      const now = read();
      const displayName = connection.name ?? user.displayName ?? 'Мой профиль';
      const selected = avatarKey(profileDraft?.avatar ?? connection.avatar);
      const canImport = same(now, fresh()) && !same(readGuest(), fresh());
      return page('Мой аккаунт', '', `<section class="panel account-profile" aria-label="Настройки профиля">
        <div class="account-identity">
          <div data-avatar-preview>${avatar(selected, 'account-avatar-large')}</div>
          <div class="account-identity-text"><h2>${esc(displayName)}</h2><p class="subtle">${esc(user.email)}</p></div>
          ${button('logout', 'Выйти', 'button small outline account-logout')}
        </div>
        <form id="account-form" class="account-form" data-mode="profile">
          ${nameInput(profileDraft?.name ?? displayName)}
          <fieldset class="avatar-picker">
            <legend>Аватар</legend>
            <div class="avatar-options">${Object.entries(avatars).map(([key, [, label]]) =>
              `<label class="avatar-option"><input type="radio" name="avatar" value="${key}" ${key === selected ? 'checked' : ''} aria-label="${label}">${avatar(key)}</label>`).join('')}</div>
          </fieldset>
          <div class="account-save"><button class="button small" ${disabled()}>Сохранить профиль</button></div>
        </form>
        ${emailSettings()}
        ${statusLine()}
      </section>
      <section class="panel account-progress">
        <div class="account-progress-head"><h2>Мой прогресс</h2><p class="account-sync-note" aria-live="polite">${esc(footer())}</p></div>
        <dl class="progress-stats">${stats(summary(now)).map(([title, value, detail]) => `<div><dt>${title}</dt><dd><strong>${esc(value)}</strong>${detail ? ` <span>${esc(detail)}</span>` : ''}</dd></div>`).join('')}</dl>
        ${connection.failed ? `<div class="actions">${button('sync', 'Повторить синхронизацию')}</div>` : ''}
        ${canImport ? `<div class="actions">${button('import', 'Перенести прогресс с этого браузера в аккаунт')}</div>` : ''}
      </section>
      ${owner ? '<p class="actions"><a class="text-link" href="#students">Ученики и их прогресс</a></p>' : ''}`);
    }

    function account() {
      view = 'account';
      if (status === 'loading' || opening) return page('Аккаунт', '', '<div class="panel" role="status">Подключаемся…</div>');
      if (status === 'local') {
        return page('Аккаунт', '', `<div class="panel"><p>Эта копия In Bloom открыта из файла. Для регистрации и входа открой сайт.</p>
          <div class="actions"><a class="button" href="https://anyan736.github.io/in-bloom/#account">Открыть аккаунт на сайте</a></div></div>`);
      }
      if (status !== 'ready') return page('Аккаунт', '', `<div class="panel"><p>${temporarilyUnavailable}</p></div>`);
      if (connection) return profile();
      const titles = { login: 'Вход', register: 'Регистрация', reset: 'Восстановление пароля' };
      const title = titles[mode];
      return page(title, mode === 'register' ? 'Сохраняй прогресс и продолжай занятия на другом устройстве.' : '',
        `<div class="panel"><form id="account-form" data-mode="${mode}" class="account-form">
          ${mode === 'register' ? nameInput('') : ''}
          <label>Электронная почта <input name="email" type="email" autocomplete="email" value="${esc(email)}" required></label>
          ${mode === 'reset' ? '' : `<label>Пароль <input type="password" name="password" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" ${mode === 'register' ? 'minlength="8"' : ''} required></label>`}
          <div class="actions"><button class="button" ${disabled()}>${{ login: 'Войти', register: 'Создать аккаунт', reset: 'Отправить письмо' }[mode]}</button></div>
          ${statusLine()}</form>
          <div class="split-controls">${Object.entries(titles).filter(([key]) => key !== mode).map(([key, label]) =>
            button(key, key === 'reset' ? 'Забыли пароль?' : label, 'text-link')).join('')}</div>
        </div>`);
    }

    function students() {
      view = 'students';
      if (!owner) {
        return page('Ученики', '', `<div class="panel"><p>${opening || status === 'loading' ? 'Проверяем доступ…' : 'Этот раздел доступен владельцу сайта.'}</p></div>`,
          { previous: ['account', 'К аккаунту'] });
      }
      if (!learners && !busy && !message) queueMicrotask(loadStudents);
      return page('Ученики и их прогресс', '', `<div class="panel">
        ${learners?.length ? `<div class="students-table"><table><thead><tr><th scope="col">Имя</th><th scope="col">Уровень</th><th scope="col">Тест</th><th scope="col">Уроки</th><th scope="col">Дни домашки</th><th scope="col">Слова</th><th scope="col">Печать, сл/мин</th></tr></thead>
          <tbody>${learners.map(item => `<tr><th scope="row">${esc(item.name)}</th><td>${esc(item.level || '—')}</td><td>${esc(item.testAnswered)} из 28</td><td>${esc(item.lessons)}</td><td>${esc(item.homeworkDays)}</td><td>${esc(item.words)}</td><td>${esc(item.typingBest)}</td></tr>`).join('')}</tbody></table></div>`
          : `<p>${learners ? 'Пока нет учеников с подтверждённой почтой.' : busy ? 'Загружаем список…' : ''}</p>`}
        ${statusLine()}
        <div class="split-controls">${nextPage ? button('more', 'Показать ещё') : ''}${button('refresh', 'Обновить')}</div>
        </div>`, { wide: true, previous: ['account', 'К аккаунту'] });
    }

    async function loadStudents(append = false) {
      if (!owner || busy) return;
      const uid = user.uid;
      await act(async () => {
        const result = await client.list(append ? nextPage : null);
        if (user?.uid !== uid || !owner) return;
        learners = append ? [...learners, ...result.items] : result.items;
        nextPage = result.after;
      });
    }

    async function act(action) {
      if (busy) return;
      busy = true;
      message = '';
      updateView();
      try { await action(); }
      catch (error) { message = errors[error.code] ?? temporarilyUnavailable; }
      finally { busy = false; updateView(); }
    }

    async function verificationMessage(accountUser) {
      try {
        await client.resend(accountUser);
        return 'Запрос на письмо принят. Проверь входящие и папку «Спам».';
      } catch (error) {
        return error.code === 'auth/too-many-requests'
          ? 'Слишком много запросов на письмо. Попробуй отправить ещё раз чуть позже.'
          : 'Не удалось отправить письмо. Попробуй ещё раз.';
      }
    }

    function submit(form, data) {
      if (form.id === 'alternate-email-form') {
        if (!user || user.emailVerified || busy) return true;
        const accountUser = user;
        const newEmail = String(data.get('alternateEmail') ?? '').trim();
        alternateEmail = newEmail;
        act(async () => {
          if (newEmail.toLowerCase() === accountUser.email?.toLowerCase()) {
            message = 'Укажи другой адрес или запроси новое письмо на текущий.';
            return;
          }
          await client.verifyNewEmail(accountUser, newEmail);
          message = `Если адрес ${newEmail} доступен, на него придёт письмо. Перейди по ссылке и войди с новым адресом и прежним паролем.`;
        });
        return true;
      }
      if (form.id !== 'account-form') return false;
      const name = String(data.get('displayName') ?? '').trim();
      const password = data.get('password');
      email = String(data.get('email') ?? email).trim();
      const formMode = form.dataset.mode;
      if (['register', 'profile'].includes(formMode) && !name) {
        message = 'Впиши имя, которое будет отображаться на сайте.';
        updateView();
        return true;
      }
      act(async () => {
        if (formMode === 'login') await client.login(email, password);
        if (formMode === 'register') {
          registration = { email, name };
          try {
            await client.register(email, password, name);
          } catch (error) {
            if (error.code !== 'auth/email-already-in-use') throw error;
            mode = 'login';
            message = 'Аккаунт с этой почтой уже есть. Войди с тем же паролем.';
          } finally {
            registration = undefined;
          }
        }
        if (formMode === 'reset') {
          try { await client.reset(email); }
          catch (error) { if (error.code !== 'auth/user-not-found') throw error; }
          message = 'Если для этого адреса есть аккаунт, мы отправили письмо для сброса пароля.';
        }
        if (formMode === 'profile' && connection) {
          if (connection.writing) await connection.writing;
          const saved = await sync(connection, { name, avatar: avatarKey(data.get('avatar')) });
          if (saved) profileDraft = undefined;
          message = saved ? 'Профиль сохранён.' : temporarilyUnavailable;
        }
      });
      return true;
    }

    function input(field) {
      if (field.form?.dataset.mode !== 'profile' || !connection) return;
      profileDraft ??= { name: connection.name, avatar: connection.avatar };
      if (field.name === 'displayName') profileDraft.name = field.value;
      if (field.name === 'avatar') {
        profileDraft.avatar = avatarKey(field.value);
        field.form.closest('.account-profile').querySelector('[data-avatar-preview]').innerHTML =
          avatar(profileDraft.avatar, 'account-avatar-large');
      }
    }

    function badge() {
      if (!user) return '<span class="account-badge-name">Войти</span>';
      return `${avatar(connection?.avatar, 'account-avatar-badge')}<span class="account-badge-name">${esc(connection?.name ?? 'Аккаунт')}</span>`;
    }

    function click(action) {
      if (busy) return;
      if (action === 'alternate-email' || action === 'cancel-email') {
        alternateEmail = action === 'alternate-email' ? '' : null;
        message = '';
        updateView(true);
        return;
      }
      if (['login', 'register', 'reset'].includes(action)) {
        mode = action;
        message = '';
        updateView(true);
        return;
      }
      if (action === 'more' || action === 'refresh') {
        loadStudents(action === 'more');
        return;
      }
      act(async () => {
        if (action === 'resend' && user) {
          message = await verificationMessage(user);
        }
        if (action === 'verify' && user) {
          const accountUser = user;
          if (await client.verify(accountUser) && user === accountUser) {
            await identity(accountUser);
            message = 'Почта подтверждена.';
          } else message = 'Почта ещё не подтверждена. Перейди по ссылке из письма.';
        }
        if (action === 'sync') await sync();
        if (action === 'import' && connection && same(read(), fresh())) {
          changeState(readGuest(), true);
          save();
          await sync();
        }
        if (action === 'logout' && user) {
          const session = connection;
          if (session) {
            if (session.writing) await session.writing;
            if (!await sync(session)) {
              message = 'Сначала синхронизируй последние изменения, чтобы они сохранились в аккаунте.';
              return;
            }
          }
          await client.logout();
          if (session) {
            try { localStorage.removeItem(cacheKey(session.uid)); }
            catch { /* Storage may be blocked. */ }
          }
          mode = 'login';
          email = '';
        }
      });
    }

    return { init, save, footer, account, students, click, submit, input, badge, rememberEmailSettings,
      enabled: Boolean(config), opening: () => opening };
  }

  globalThis.BloomAccounts = { create };
})();
