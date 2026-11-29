(() => {
  const { goals, courses, starterWords } = globalThis.BloomContent;
  const { normalize, matches } = globalThis.BloomLearning;
  const amounts = [5, 10, 15, 20];
  const pairs = text => text.trim().split('\n').map(line => line.trim().split(' | '));
  const interests = {
    books: { label: 'Книги и кино', words: pairs(`
      story | история, сюжет
      main character | главный герой
      chapter | глава
      ending | концовка
      subtitle | субтитр
      director | режиссёр
      soundtrack | саундтрек
      episode | серия
      plot twist | неожиданный поворот сюжета
      bookshop | книжный магазин
      review | рецензия
      setting | место и время действия
      opening scene | вступительная сцена
      moving | трогательный
      adaptation | экранизация
      cliffhanger | интригующий финал
      reread | перечитывать
      narrator | рассказчик
      sequel | продолжение
      documentary | документальный фильм`) },
    music: { label: 'Музыка', words: pairs(`
      song | песня
      singer | певец, певица
      band | музыкальная группа
      playlist | плейлист
      guitar | гитара
      lyrics | слова песни
      beat | ритм
      melody | мелодия
      rehearsal | репетиция
      concert | концерт
      stage | сцена
      chorus | припев
      genre | жанр
      album | альбом
      release | выпускать
      acoustic | акустический
      live performance | живое выступление
      cover version | кавер-версия
      catchy | запоминающийся
      tune | мотив`) },
    food: { label: 'Готовка и еда', words: pairs(`
      recipe | рецепт
      pan | сковорода
      meal | приём пищи
      ingredient | ингредиент
      breakfast | завтрак
      snack | перекус
      chop | нарезать
      stir | перемешивать
      bake | запекать
      boil | кипятить
      serving | порция
      takeaway | еда навынос
      side dish | гарнир
      crispy | хрустящий
      sour | кислый
      ripe | спелый
      leftovers | остатки еды
      mild | неострый
      season to taste | приправить по вкусу
      simmer | варить на медленном огне`) },
    sport: { label: 'Спорт и прогулки', words: pairs(`
      walk | прогулка
      team | команда
      match | матч
      goal | гол
      trail | тропа
      route | маршрут
      coach | тренер
      fitness | физическая форма
      warm up | разминаться
      stretch | растягиваться
      pace | темп
      workout | тренировка
      lap | круг дистанции
      race | гонка
      uphill | в гору
      gear | снаряжение
      stamina | выносливость
      score | счёт игры
      finish line | финишная черта
      personal best | личный рекорд`) },
    games: { label: 'Игры и технологии', words: pairs(`
      game | игра
      screen | экран
      button | кнопка
      settings | настройки
      level | уровень
      teammate | товарищ по команде
      controls | управление
      puzzle | головоломка
      challenge | испытание
      save progress | сохранить прогресс
      update | обновление
      device | устройство
      shortcut | сочетание клавиш
      feature | функция
      interface | интерфейс
      bug | ошибка в программе
      achievement | достижение
      strategy | стратегия
      turn-based | пошаговый
      walkthrough | руководство по прохождению`) },
    art: { label: 'Творчество и фото', words: pairs(`
      photo | фотография
      sketch | эскиз
      pencil | карандаш
      paint | краска
      brush | кисть
      shade | оттенок
      paper | бумага
      camera | камера
      portrait | портрет
      background | фон
      light source | источник света
      frame | кадр
      lens | объектив
      angle | ракурс
      pattern | узор
      composition | композиция
      exhibition | выставка
      handmade | сделанный вручную
      focal point | центр внимания
      depth of field | глубина резкости`) },
  };

  const goalWords = {
    talk: pairs(`
      neighbour | сосед
      friend | друг
      spare time | свободное время
      free this evening | свободен сегодня вечером
      chat | поболтать
      introduce | представить
      get to know | познакомиться поближе
      have in common | иметь общее
      hang out | проводить время вместе
      catch up | обменяться новостями
      text back | ответить сообщением
      keep in touch | оставаться на связи
      make plans | строить планы
      get together | собраться вместе
      invite | пригласить
      let me know | дай мне знать
      take turns | делать по очереди
      ask around | поспрашивать
      clarify | уточнить
      small talk | непринуждённый разговор`),
    travel: pairs(`
      airport | аэропорт
      luggage | багаж
      platform | платформа
      coach station | автовокзал
      delay | задержка
      boarding pass | посадочный талон
      departure | отправление
      arrival | прибытие
      return ticket | билет туда и обратно
      aisle seat | место у прохода
      reception | стойка регистрации
      single room | одноместный номер
      key card | карта-ключ
      room rate | цена номера
      luggage storage | камера хранения
      exchange rate | обменный курс
      sightseeing | осмотр достопримечательностей
      directions | указания как пройти
      transfer | пересадка
      travel insurance | туристическая страховка`),
    work: pairs(`
      colleague | коллега
      meeting | рабочая встреча
      task | задача
      schedule | расписание
      draft | черновик
      deadline | крайний срок
      agenda | повестка встречи
      send an update | сообщить о ходе работы
      meeting notes | заметки со встречи
      feedback | обратная связь
      attach a file | прикрепить файл
      clarify a point | уточнить момент
      hand over | передать задачу
      follow-up meeting | повторная встреча
      workload | рабочая нагрузка
      estimate | оценить приблизительно
      raise a concern | высказать опасение
      proposal | предложение
      align on priorities | согласовать приоритеты
      action item | задача по итогам встречи`),
    self: pairs(`
      habit | привычка
      routine | распорядок
      break | перерыв
      notebook entry | запись в блокноте
      summary | краткое изложение
      caption | подпись к изображению
      look up | найти в словаре
      take notes | делать заметки
      read aloud | читать вслух
      recap | кратко повторить
      cue | подсказка
      look forward to | ждать с нетерпением
      come across | случайно встретить
      worth trying | стоит попробовать
      start from scratch | начать с нуля
      keep track of | следить за ходом чего-либо
      mind map | интеллект-карта
      learning curve | кривая обучения
      gain confidence | обрести уверенность
      immersion | погружение в языковую среду`),
  };
  const everyday = pairs(`
    morning | утро
    dinner | ужин
    window | окно
    kitchen | кухня
    market | рынок
    street | улица
    corner | угол
    everyone | все
    soon | скоро
    once | однажды
    twice | дважды
    together | вместе
    answer | ответ
    question | вопрос
    surprise | сюрприз
    convenient | удобный
    nearby | поблизости
    ask for help | попросить о помощи
    be on time | прийти вовремя
    arrive early | прийти рано
    pay in advance | заплатить заранее
    miss a call | пропустить звонок
    make an effort | приложить усилие
    open to suggestions | открыт к предложениям
    take a break | сделать перерыв
    make up your mind | принять решение
    work out | получиться
    in case | на случай если
    make time for | находить время для
    keep in mind | иметь в виду
    by the way | кстати
    put off | отложить на потом
    turn out | оказаться
    take into account | принять во внимание
    follow through | довести до конца
    tend to | иметь склонность
    take for granted | воспринимать как должное
    to some extent | в некоторой степени
    weigh up | взвесить варианты
    straightforward | простой и понятный
    a rough idea | приблизительное представление
    back up a claim | подкрепить утверждение
    take issue with | не соглашаться с чем-либо
    rule out | исключить возможность
    shed light on | пролить свет на
    draw a distinction | провести различие
    put into perspective | посмотреть в более широком контексте
    account for | объяснять причину
    raise a possibility | допустить возможность
    get across | донести мысль`);

  const hobbyWords = [['get started', 'начать'], ['spend time on', 'уделять время чему-либо'], ['improve at', 'совершенствоваться в чём-либо'], ['share your work', 'поделиться своей работой'], ['try something new', 'попробовать что-то новое'], ['take up a hobby', 'найти себе увлечение']];
  const situationalVocabulary = [
    [/собесед|interview/i, [['work experience','опыт работы'], ['job opening','вакансия'], ['area of expertise','область специализации']]],
    [/переписк|письм|email/i, [['email thread','цепочка писем'], ['reply all','ответить всем'], ['subject line','тема письма']]],
    [/отел|hotel|номер/i, [['under my name','на моё имя'], ['late checkout','поздний выезд'], ['room available','свободный номер']]],
    [/кафе|ресторан|café|restaurant/i, [['order to go','заказать с собой'], ['table for two','столик на двоих'], ['still water','вода без газа']]],
    [/созвон|совещан|meeting|звон/i, [['join a call','подключиться к звонку'], ['share your screen','показать свой экран'], ['bring up a topic','затронуть тему']]],
  ];

  function inferInterests(text) {
    const patterns = {
      books: /книг|кино|фильм|сериал|чтени|читать|book|movie|film|watch/i,
      music: /музык|песн|гитар|концерт|music|song|guitar/i,
      food: /готов|рецепт|кулинар|еда|выпеч|cook|recipe|food/i,
      sport: /спорт|бег|йог|прогул|плав|трениров|sport|hiking|running/i,
      games: /игр|технолог|программ|game|gaming|tech/i,
      art: /рисова|творч|фото|живопис|рукодел|art|photo|draw/i,
    };
    return Object.entries(patterns).filter(([, pattern]) => pattern.test(text)).map(([key]) => key);
  }

  function prepareProfile(profile = {}, priorGoal = null) {
    const { name = '', situations = '', hobby = '' } = profile ?? {};
    const selected = (profile?.goals ?? (priorGoal ? [priorGoal] : [])).filter(key => Object.hasOwn(goals, key));
    const topics = (profile?.interests ?? []).filter(key => Object.hasOwn(interests, key));
    return { goals: [...new Set(selected)], interests: [...new Set(topics)], name, situations, hobby,
      amount: amounts.includes(Number(profile?.amount)) ? Number(profile.amount) : 5 };
  }

  function enrichLesson(lesson, profile, index) {
    const selected = [...new Set([...profile.interests, ...inferInterests(`${profile.hobby} ${profile.situations}`)])];
    const interest = selected.length ? interests[selected[index % selected.length]] : null;
    const special = index % 3 === 0 ? situationalVocabulary.find(([pattern]) => pattern.test(profile.situations)) : null;
    const themedWords = interest ? interest.words.slice((index % 5) * 3, (index % 5) * 3 + 3) : profile.hobby ? hobbyWords.slice(index % 3, index % 3 + 3) : [];
    const words = [...new Map([...(special?.[1] ?? []), ...lesson.words, ...themedWords].map(word => [word[0], word])).values()];
    return { ...lesson, words, interest: interest?.label, typingText: lesson.context?.[2] ?? lesson.sample };
  }

  function wordBatches(lesson, profile, tier, index) {
    const selected = [...new Set([...profile.interests, ...inferInterests(`${profile.hobby} ${profile.situations}`)])];
    const lists = [...profile.goals.map(key => goalWords[key]), ...selected.map(key => interests[key].words)];
    const pivot = (index * 4 + tier * 2) % 20;
    const rotated = lists.map(list => list.slice(pivot).concat(list.slice(0, pivot)));
    const mixed = Array.from({length: 20}, (_, number) => rotated.map(list => list[number]).filter(Boolean)).flat();
    const byLevel = courses.slice(0, Math.max(1, tier + 1)).flatMap(course => course.words);
    const easy = everyday.slice(0, 24);
    const stretch = everyday.slice(24);
    const base = tier < 2 ? [...easy, ...byLevel, ...stretch] : [...stretch, ...byLevel, ...easy];
    const words = [...new Map([...lesson.words, ...mixed, ...base, ...starterWords].map(word => [word[0], word])).values()];
    const days = [[], [], []];
    // Each day gets its own list, including when a learner selects the minimum five words.
    for (let i = 0; i < 60; i++) days[i % 3].push(words[i]);
    return days;
  }

  function createHomework(lesson, profile, tier, index) {
    return { day: 0, days: wordBatches(lesson, profile, tier, index).map(words => ({
      words, limit: profile.amount, marks: {}, quiz: {}, fields: [], checked: null,
      typing: { value: '', attempts: 0, accurate: 0, started: null, elapsed: 0, done: false },
    })) };
  }

  function dayStatus(day) {
    const words = day.words.slice(0, day.limit);
    const marked = words.every(([word]) => ['known', 'repeat'].includes(day.marks[word]));
    const quiz = words.every(([word]) => typeof day.quiz[word]?.correct === 'boolean');
    const topic = Boolean(day.checked?.length && day.checked.every(Boolean));
    return { marked, quiz, topic, typing: day.typing.done, done: marked && quiz && topic && day.typing.done };
  }

  function dictionarySearch(words, query, letter = '') {
    const simplify = text => normalize(text).replace(/ё/g, 'е');
    const search = simplify(query);
    return words.filter(([word, definition]) => (!letter || simplify(word).startsWith(letter)) &&
      (!search || simplify(word).includes(search) || simplify(definition).includes(search)))
      .sort(([a], [b]) => a.localeCompare(b, 'en'));
  }

  function checkAnswer(input, accepted) {
    return matches(input, accepted) || globalThis.BloomWriting.assess(input, accepted).correct;
  }

  globalThis.BloomJourney = { interests, amounts, prepareProfile, enrichLesson, createHomework, dayStatus, dictionarySearch, checkAnswer };
})();
