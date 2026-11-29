(() => {
  const { same, mergeProgress } = globalThis.BloomProgressSync;
  const copy = value => JSON.parse(JSON.stringify(value));
  const temporarilyUnavailable = 'Не удалось связаться с сервером. Попробуй ещё раз.';
  const errors = {
    'auth/invalid-credential': 'Проверь электронную почту и пароль.',
    'auth/invalid-email': 'Проверь адрес электронной почты.',
    'auth/email-already-in-use': 'Для этой почты уже есть аккаунт. Попробуй войти или восстановить пароль.',
    'auth/weak-password': 'Выбери пароль длиной не меньше 8 символов.',
    'auth/too-many-requests': 'Слишком много попыток. Попробуй чуть позже.',
    'auth/unauthorized-domain': 'Вход по этому адресу сайта пока недоступен.',
    'auth/network-request-failed': temporarilyUnavailable,
  };

  function create({ fresh, normalize, summary, read, readGuest, changeState, updateView, page, esc }) {
    const config = globalThis.BloomFirebaseConfig;
    let status = config ? 'loading' : 'disabled';
    let client;
    let user;
    let connection;
    let email = '';
    let mode = 'login';
    let message = '';
    let busy = false;
    let opening = false;
    let owner = false;
    let learners;
    let nextPage;
    let view = 'account';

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

    function sync(session = connection, newName) {
      if (!session || session !== connection) return Promise.resolve(false);
      clearTimeout(session.timer);
      if (session.writing) return session.writing;
      if (!session.pending && newName === undefined) return Promise.resolve(true);
      const base = session.base;
      const draft = copy(read());
      const reset = session.reset;
      session.failed = false;
      session.writing = client.save(
        session.uid,
        remote => mergeProgress(base, draft, remote ? normalize(remote) : fresh(), Boolean(reset)),
        summary,
        user.displayName?.trim().slice(0, 60) || 'Ученик',
        newName,
      ).then(saved => {
        if (session !== connection) return false;
        const current = read();
        const normalized = normalize(saved.progress);
        const laterReset = reset !== session.reset;
        const next = mergeProgress(draft, current, normalized, laterReset);
        session.base = copy(normalized);
        session.name = saved.name;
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
      if (connection) clearTimeout(connection.timer);
      if (user?.uid !== nextUser?.uid && connection) changeState(readGuest(), true);
      connection = null;
      user = nextUser;
      status = 'ready';
      if (nextUser?.email) email = nextUser.email;
      owner = false;
      learners = undefined;
      nextPage = null;
      opening = Boolean(nextUser?.emailVerified);
      updateView(true);
      if (!opening) return;

      const cached = getCache(nextUser.uid);
      const [snapshot, permission] = await Promise.allSettled([
        client.snapshot(nextUser.uid),
        client.owner(nextUser.uid),
      ]);
      if (user !== nextUser) return;
      const server = snapshot.status === 'fulfilled' ? snapshot.value : null;
      const base = normalize(server?.progress ?? cached?.base);
      const draft = cached ? mergeProgress(normalize(cached.base), normalize(cached.draft), base, cached.reset) : base;
      connection = { uid: nextUser.uid, base: copy(base), name: server?.name ?? nextUser.displayName, reset: cached?.reset ? 1 : 0,
        failed: !server, pending: !server?.name || !same(draft, base) };
      owner = permission.status === 'fulfilled' && permission.value;
      opening = false;
      changeState(draft, true);
      updateView(true);
      if (connection.pending) sync(connection);
      if (view === 'students' && owner) loadStudents();
    }

    async function init() {
      if (!config) return;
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
      ['Уровень английского', data.level || 'Тест не завершён'],
      ['Ответы в тесте', `${data.testAnswered} из 28`],
      ['Пройдено уроков', data.lessons],
      ['Выполнено дней домашки', data.homeworkDays],
      ['Выучено слов', data.words],
      ['Рекорд печати', `${data.typingBest} сл/мин`],
    ];

    function account() {
      view = 'account';
      if (status === 'loading' || opening) return page('Аккаунт', '', '<div class="panel" role="status">Подключаемся…</div>');
      if (status !== 'ready') return page('Аккаунт', '', `<div class="panel"><p>${temporarilyUnavailable}</p></div>`);
      if (connection) {
        const now = read();
        const canImport = same(now, fresh()) && !same(readGuest(), fresh());
        return page('Мой аккаунт', '', `<section class="panel"><form id="account-form" class="account-form" data-mode="name">
          ${nameInput(connection.name ?? '')}<p class="subtle">${esc(user.email)}</p>
          <div class="actions"><button class="button small" ${disabled()}>Сохранить имя</button>${button('logout', 'Выйти', 'button small outline')}</div>
          ${statusLine()}</form></section>
          <section class="panel"><h2>Мой прогресс</h2><dl class="progress-stats">${stats(summary(now)).map(([title, value]) => `<div><dt>${title}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
          <p class="subtle">${esc(footer())}</p>
          ${connection.failed ? `<div class="actions">${button('sync', 'Повторить синхронизацию')}</div>` : ''}
          ${canImport ? `<div class="actions">${button('import', 'Перенести прогресс с этого браузера в аккаунт')}</div>` : ''}
          </section>
          ${owner ? '<p class="actions"><a class="text-link" href="#students">Ученики и их прогресс</a></p>' : ''}`);
      }
      if (user) {
        return page('Подтверди почту', `Открой письмо для ${esc(user.email)} и перейди по ссылке, чтобы включить сохранение в аккаунте.`,
          `<div class="panel"><div class="split-controls">${button('verify', 'Почта подтверждена', 'button')}${button('resend', 'Отправить письмо ещё раз')}${button('logout', 'Выйти', 'text-link')}</div>${statusLine()}</div>`);
      }
      const titles = { login: 'Вход', register: 'Регистрация', reset: 'Восстановление пароля' };
      const title = titles[mode];
      return page(title, mode === 'register' ? 'Сохраняй прогресс и продолжай занятия на другом устройстве.' : '',
        `<div class="panel"><form id="account-form" data-mode="${mode}" class="account-form">
          ${mode === 'register' ? nameInput('') : ''}
          <label>Электронная почта <input name="email" type="email" autocomplete="email" value="${esc(email)}" required></label>
          ${mode === 'reset' ? '' : `<label>Пароль <input type="password" name="password" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" ${mode === 'register' ? 'minlength="8"' : ''} required></label>`}
          ${mode === 'register' ? '<p class="subtle">Владелец сайта увидит твоё имя и сводку прогресса в закрытом списке учеников.</p>' : ''}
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

    function submit(form, data) {
      if (form.id !== 'account-form') return false;
      const name = String(data.get('displayName') ?? '').trim();
      const password = data.get('password');
      email = String(data.get('email') ?? email).trim();
      const formMode = form.dataset.mode;
      if (['register', 'name'].includes(formMode) && !name) {
        message = 'Впиши имя, которое будет отображаться на сайте.';
        updateView();
        return true;
      }
      act(async () => {
        if (formMode === 'login') await client.login(email, password);
        if (formMode === 'register') {
          await client.register(email, password, name);
          message = 'Письмо отправлено. Проверь входящие и папку «Спам».';
        }
        if (formMode === 'reset') {
          try { await client.reset(email); }
          catch (error) { if (error.code !== 'auth/user-not-found') throw error; }
          message = 'Если для этого адреса есть аккаунт, мы отправили письмо для сброса пароля.';
        }
        if (formMode === 'name' && connection) {
          if (connection.writing) await connection.writing;
          message = await sync(connection, name) ? 'Имя сохранено.' : temporarilyUnavailable;
        }
      });
      return true;
    }

    function click(action) {
      if (busy) return;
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
          await client.resend(user);
          message = 'Письмо отправлено.';
        }
        if (action === 'verify' && user) {
          const accountUser = user;
          if (await client.verify(accountUser) && user === accountUser) await identity(accountUser);
          else message = 'Почта ещё не подтверждена. Перейди по ссылке из письма.';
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

    return { init, save, footer, account, students, click, submit, enabled: Boolean(config),
      opening: () => opening, label: () => user ? connection?.name || 'Аккаунт' : 'Войти' };
  }

  globalThis.BloomAccounts = { create };
})();
