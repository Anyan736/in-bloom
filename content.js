(() => {
  const levelNames = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const skills = {
    grammar: { name: 'Грамматика', instruction: 'Выбери фразу, которая подходит по смыслу.', icon: 'checklist' },
    reading: { name: 'Чтение', instruction: 'Прочитай текст и ответь на вопрос.', icon: 'book' },
    listening: { name: 'Аудирование', instruction: 'Включи запись и ответь на вопрос. Можно переслушивать.', icon: 'audio' },
    writing: { name: 'Письмо', instruction: 'Напиши ответ по-английски. Регистр и знаки препинания не учитываются.', icon: 'keyboard' },
  };

  const grammar = [
    [
      ['Формы be', 'Hi, I ___ Mia. Nice to meet you!', 'am', 'is', 'are', 'be'],
      ['Настоящее время', 'My brother ___ coffee every morning.', 'drinks', 'drink', 'is drink', 'drinking'],
      ['Предлоги места', 'Your keys are ___ the table.', 'on', 'to', 'by of', 'at to'],
      ['Вопросы', '___ you live near here?', 'Do', 'Does', 'Are', 'Have'],
    ], [
      ['Прошедшее время', 'I ___ my umbrella at the café yesterday.', 'left', 'leave', 'have leave', 'am leaving'],
      ['Количество', 'How ___ water should we bring?', 'much', 'many', 'a lot', 'any'],
      ['Сравнения', 'This route is ___ than the one we took yesterday.', 'shorter', 'more short', 'shortest', 'as short'],
      ['Планы', 'We have our tickets. We ___ the museum tomorrow.', 'are visiting', 'visited', 'have visited', 'visit yesterday'],
    ], [
      ['Опыт и время', 'I’ve known Lena ___ we started school.', 'since', 'for', 'during', 'until'],
      ['Условия', 'If the rain stops, we ___ outside.', 'will eat', 'would eat yesterday', 'ate', 'eaten'],
      ['Вежливые вопросы', 'Do you know ___?', 'where the station is', 'where is the station', 'the station where is', 'where does the station be'],
      ['События в процессе', 'I ___ dinner when the doorbell rang.', 'was making', 'made already', 'make', 'have make'],
    ], [
      ['Нереальное прошлое', 'If we’d taken a map, we ___ lost.', 'wouldn’t have got', 'won’t get', 'wouldn’t get yesterday', 'didn’t got'],
      ['Догадки о прошлом', 'The lights were off and nobody answered. They ___ already left.', 'must have', 'must be', 'can have to', 'should be'],
      ['Привычка и адаптация', 'I’m slowly getting used to ___ on video calls.', 'speaking', 'speak', 'have spoken', 'be speaking'],
      ['Относительные предложения', 'The plan, ___ was announced on Monday, drew mixed reactions.', 'which', 'that', 'what', 'where'],
    ], [
      ['Инверсия', 'Rarely ___ such a thoughtful reply to a complaint.', 'have I received', 'I received', 'do I have received', 'I have receive'],
      ['Смешанные условия', 'If I’d accepted that role, I ___ abroad now.', 'would be living', 'would have lived then', 'will live', 'had lived'],
      ['Формальные рекомендации', 'The panel recommended that the draft ___ revised.', 'be', 'would be', 'had been', 'being'],
      ['Действия до другого события', '___ the figures twice, Nia finally sent the invoice.', 'Having checked', 'Having been checked', 'To be checked', 'Being check'],
    ], [
      ['Инверсия в условиях', '___ the design to prove unworkable, we could revert to the original.', 'Were', 'Unless', 'Had', 'Would'],
      ['Исключения и уступка', 'The sample is small. The findings are promising, ___ somewhat preliminary.', 'albeit', 'inasmuch', 'whereby', 'notwithstanding that'],
      ['Связность текста', 'The problem is less that the speaker was vague ___ the audience had no chance to ask questions.', 'than that', 'rather than it', 'as if', 'whereby'],
      ['Оттенки модальности', 'You ___ the tickets after all. The event was free.', 'needn’t have bought', 'mustn’t buy', 'can’t have to buy', 'weren’t buying'],
    ],
  ];

  const reading = [
    [
      ['Время и даты', 'Hi Ben! Lunch is at 12 today, not 1. See you at the café. — Eva', 'Когда обед?', 'В 12', 'В 1', 'В 2', 'Время не указано'],
      ['Простые объявления', 'Library closed on Monday. Open again on Tuesday at 9 a.m.', 'Когда библиотека снова откроется?', 'Во вторник утром', 'В понедельник утром', 'Во вторник вечером', 'В воскресенье'],
      ['Бытовые сообщения', 'I’m at the station. My bag is blue and I’m wearing a green jacket. — Tom', 'Какого цвета куртка Тома?', 'Зелёная', 'Синяя', 'Чёрная', 'Красная'],
      ['Инструкции', 'Put the milk in the fridge, please. The biscuits can stay on the table.', 'Что нужно убрать в холодильник?', 'Молоко', 'Печенье', 'Печенье и молоко', 'Стол'],
    ], [
      ['Изменения планов', 'We normally meet in Room 5, but the lights aren’t working. Today’s class will be in Room 8 instead. The time is the same.', 'Что изменилось?', 'Только кабинет', 'Только время', 'Время и кабинет', 'Занятие отменили'],
      ['Детали письма', 'Your order is ready. Please collect it before Saturday at 6 p.m. Bring the message on your phone. You can pay in the shop.', 'Что нужно взять с собой?', 'Сообщение на телефоне', 'Распечатку', 'Квитанцию об оплате', 'Паспорт'],
      ['Последовательность событий', 'Ella bought bread on her way home. After dinner she called her sister and then watched a film.', 'Что Элла сделала сразу после ужина?', 'Позвонила сестре', 'Купила хлеб', 'Сразу посмотрела фильм', 'Пошла за покупками'],
      ['Правила и ограничения', 'Bike hire is £7 for two hours. Return the bike by 5 p.m. Helmets are free but you must ask for one at the desk.', 'Как получить шлем?', 'Попросить на стойке', 'Оплатить отдельно', 'Принести свой', 'Забрать после пяти'],
    ], [
      ['Причина поступка', 'I used to get the bus, but it was often late. Since I started walking to work, I’ve been arriving earlier, even though I leave home at the same time.', 'Почему автор стал чаще ходить пешком?', 'Так проще приходить вовремя', 'Автобус стал стоить дороже', 'Работа переехала', 'Утром стало больше свободного времени'],
      ['Основная мысль', 'The course was advertised for beginners. In reality, the teacher expected us to know quite a lot already. I managed by asking a friend for help after class.', 'Что удивило автора?', 'Курс требовал знаний', 'Друг отказался помогать', 'Учитель редко давал задания', 'Курс оказался слишком лёгким'],
      ['Отношение автора', 'The apartment is small and a bit noisy, but I’d stay there again. It’s a five-minute walk from the beach, and the host lent us bikes for free.', 'Как автор оценивает жильё?', 'Плюсы перевешивают недостатки', 'Расположение испортило поездку', 'Слишком дорого для такого размера', 'Больше там не остановится'],
      ['Смысл в контексте', 'We were about to cancel the outdoor party when Jo offered us her garage. It wasn’t exactly elegant, but it saved the day.', 'Что значит saved the day?', 'Помогло избежать отмены', 'Сделало праздник короче', 'Дало повод перенести встречу', 'Сэкономило целый день'],
    ], [
      ['Аргумент и пример', 'Free repairs are meant to keep useful items out of landfill. At our workshop, however, the biggest change has been social: neighbours who never spoke now meet regularly to fix things together.', 'Какой неожиданный эффект выделяет автор?', 'Соседи стали чаще общаться', 'На свалку попадает меньше вещей', 'Мастерская стала платной', 'Вещи начали ломаться чаще'],
      ['Оговорки автора', 'The pilot reduced waiting times, although the improvement was less pronounced in smaller clinics. Expanding the programme would require understanding why those clinics benefited less.', 'Что нужно понять перед расширением?', 'Почему эффект в небольших клиниках слабее', 'Почему время ожидания выросло везде', 'Как запретить участие больших клиник', 'Почему программу уже закрыли'],
      ['Скрытое предположение', 'A team began posting meeting notes to help remote workers. The notes still say things like “the usual approach,” which makes sense only to those who attended previous discussions.', 'Какой недостаток отмечает автор?', 'В заметках подразумевается общий контекст', 'Заметки появляются слишком поздно', 'Удалённые сотрудники не видят заметок', 'Записки слишком подробно описывают решения'],
      ['Тон рецензии', 'The remake looks wonderful and moves twice as fast as the original. Unfortunately, in cutting the quieter scenes, it also removes the moments that made the characters worth caring about.', 'Какую претензию выражает автор?', 'Высокий темп ослабил персонажей', 'Фильм выглядит хуже оригинала', 'Фильм движется слишком медленно', 'Сюжет добавил лишних персонажей'],
    ], [
      ['Ограничения выводов', 'The survey found that volunteers reported higher well-being than non-volunteers. It would be tempting to credit volunteering, but people with more time and fewer worries are also more likely to sign up.', 'Что ставит под сомнение автор?', 'Что волонтёрство само вызывает улучшение', 'Что опрошенные были волонтёрами', 'Что время влияет на участие', 'Что группы ответили по-разному'],
      ['Подтекст', 'The consultant praised the company’s willingness to innovate. She went on to note that every proposal required sign-off from six departments, a process that had produced remarkably few surprises.', 'Что подразумевает автор?', 'Процедура сдерживает реальные изменения', 'Консультант не знает, кто принимает решения', 'Большое число согласований ускоряет проекты', 'Компания недавно отказалась от согласований'],
      ['Позиции сторон', 'Supporters call the new square democratic because anyone can enter. Critics reply that it has nowhere to sit without buying something. For them, access is a question of what people can do once inside.', 'Чем отличаются позиции?', 'Критики связывают доступ с возможностью пользоваться местом', 'Критики хотят закрыть площадь', 'Все считают, что достаточно свободного входа', 'Сторонники требуют покупать билет'],
      ['Роль примера', 'The menu describes every dish as “authentic.” It’s a peculiar claim for a cuisine shaped by migration and reinvention. The family recipe from 1920 already called for ingredients from three continents.', 'Зачем автор приводит рецепт 1920 года?', 'Чтобы показать давнюю смешанность традиции', 'Чтобы предложить строгий стандарт подлинности', 'Чтобы доказать, что миграция разрушила кухню', 'Чтобы обвинить семью в выдумке'],
    ], [
      ['Ирония и дистанция', 'The archive is impeccably complete, provided one is interested solely in decisions that left a paper trail. Everything negotiated in corridors has, quite efficiently, ceased to have happened.', 'На что указывает ирония?', 'Архив создаёт иллюзию полноты', 'Сотрудники уничтожили конкретные документы', 'Все переговоры вели письменно', 'Автор призывает закрыть архив'],
      ['Различение позиций', 'Critics treat brevity as evidence of transparency. Yet a short policy may simply relocate its ambiguities into the judgments of those who enforce it, where they are harder to contest.', 'Какова позиция автора?', 'Краткость может переносить двусмысленность в практику применения', 'Любая короткая политика прозрачна', 'Подробность всегда лишает сотрудников полномочий', 'Автора интересует только длина текста'],
      ['Смысл противопоставления', 'Local ownership is invoked as though it guaranteed accountability. In this case, the people living closest to the project were also least able to object without jeopardising their livelihoods.', 'Как пример уточняет исходный тезис?', 'Близость к проекту может ограничивать свободу возражать', 'Проектом управляли люди из другого региона', 'Работники чаще других поддерживали изменения', 'Подотчётность и собственность всегда совпадают'],
      ['Образность', 'The novelist is praised for drawing convincing borders between memory and invention. What her best work actually shows is how readily those borders negotiate with the people who draw them.', 'Что подчёркивает метафора?', 'Люди сами сдвигают границу между памятью и вымыслом', 'Писательница всегда отделяет подлинные события от выдумки', 'В лучших книгах границы никогда не меняются', 'Роман посвящён пограничным переговорам'],
    ],
  ];

  const listening = [
    [
      ['Числа на слух', 'Hello! Your ticket is for platform four. The train leaves at nine.', 'С какой платформы поезд?', 'С четвёртой', 'Со второй', 'С девятой', 'С пятой'],
      ['Заказ в кафе', 'Can I have a small hot chocolate, please? No cake for me today.', 'Что заказал говорящий?', 'Горячий шоколад', 'Чай', 'Торт', 'Холодный кофе'],
      ['Дни недели', 'The shop is open on Sunday, but it is closed on Monday.', 'В какой день магазин закрыт?', 'В понедельник', 'В воскресенье', 'Во вторник', 'В субботу'],
      ['Личные вещи', 'My phone is on the chair. The red bag is on the floor.', 'Где телефон?', 'На стуле', 'В сумке', 'На полу', 'На столе'],
    ], [
      ['Договорённости', 'Hi, I can’t meet at six because I have to work late. Can we meet at seven thirty, in front of the cinema?', 'На какое время переносят встречу?', 'На 19:30', 'На 18:00', 'На 17:30', 'На 21:00'],
      ['Инструкции в городе', 'Walk past the bank, then turn left at the traffic lights. The library is opposite the supermarket.', 'Что находится напротив библиотеки?', 'Супермаркет', 'Банк', 'Кафе', 'Аптека'],
      ['Транспорт', 'The last bus has already left. The station is only a ten-minute walk, and the next train is at eight.', 'На чём ещё можно уехать?', 'На поезде', 'На автобусе', 'На трамвае', 'На лодке'],
      ['Покупки', 'The blue coat used to be forty pounds, but it’s thirty today. The black one is still forty.', 'Сколько сегодня стоит синее пальто?', '30 фунтов', '40 фунтов', '13 фунтов', '14 фунтов'],
    ], [
      ['Самоисправление', 'Let’s order two pizzas. Actually, Mara said she’d bring one, so we only need to order one more.', 'Сколько пицц нужно заказать?', 'Одну', 'Две', 'Три', 'Ни одной'],
      ['Причина решения', 'I thought I’d cycle to work, but then I saw the forecast. It’s supposed to rain all afternoon, so I’ll take the bus instead.', 'Почему говорящий выбирает автобус?', 'Ожидается дождь', 'Велосипед сломался', 'Автобус бесплатный', 'Так быстрее в хорошую погоду'],
      ['Пересказ опыта', 'The guide was easy to follow, apart from the last step. I sent her a message, and she replied with a photo that cleared things up.', 'Что прояснило последний шаг?', 'Фотография', 'Повторное чтение', 'Телефонный звонок', 'Новое видео'],
      ['Выбор услуги', 'We picked the later flight even though it was a little more expensive. That way we can take the first train to the airport instead of paying for a taxi.', 'Почему выбрали более поздний рейс?', 'Можно добраться поездом', 'Сам рейс дешевле', 'Он прибывает раньше', 'На раннем рейсе кончились места'],
    ], [
      ['Уступки в речи', 'I wouldn’t call the session a failure. It raised some questions we hadn’t thought of. Still, we set out to agree on a timeline, and we left without one.', 'В чём основная претензия?', 'Не согласовали сроки', 'Не возникло новых вопросов', 'Занятие отменили', 'Обсудили только сроки'],
      ['Косвенный отказ', 'Friday would be ideal in theory. In practice, I’m presenting first thing Monday and I promised my team I’d send them a draft before the weekend.', 'Что говорящий даёт понять о пятнице?', 'Скорее всего, в пятницу занят', 'Пятница точно подходит', 'Выступление перенесли на пятницу', 'Черновик уже отправлен'],
      ['Тон объявления', 'Now, the refurbishment won’t be finished by Monday, but opening the front desk on schedule is still feasible if we keep the back rooms closed.', 'Какой план предлагает говорящий?', 'Открыть стойку, оставив часть комнат закрытыми', 'Перенести открытие целиком', 'Открыть только задние комнаты', 'К понедельнику закончить ремонт везде'],
      ['Вывод из диалога', 'I thought the recipe had far too much lemon. Then I served it with plain rice as suggested, and suddenly the sharpness made sense.', 'Как изменилось мнение о блюде?', 'С рисом кислота показалась уместной', 'С рисом стало ещё кислее', 'Рис не повлиял на вкус', 'Говорящий полностью убрал лимон'],
    ], [
      ['Осторожная позиция', 'I’m broadly in favour of collecting the data, provided residents can meaningfully opt out. A box buried in the settings may meet the letter of that requirement without meeting its purpose.', 'Что беспокоит говорящего?', 'Отказ может оказаться формальным и неудобным', 'Жителям запрещено давать согласие', 'Сама идея сбора данных неприемлема', 'Настройки слишком заметны'],
      ['Подразумеваемая оценка', 'It’s certainly a memorable presentation. Whether the audience could tell you what we’re asking them to approve is, I suspect, a separate question.', 'Что критикует говорящий?', 'Нечётко объяснили, какое решение требуется', 'Было трудно запомнить презентацию', 'Аудитория не имела права голосовать', 'Слайды показали дважды'],
      ['Оговорка эксперта', 'The results are consistent with our original theory, which is encouraging. Unfortunately, they’re also consistent with a simpler explanation that we haven’t ruled out.', 'Почему вывод пока предварительный?', 'Есть другое объяснение результатов', 'Результаты противоречат исходной теории', 'Гипотеза совсем не проверялась', 'Все участники вышли из исследования'],
      ['Смена позиции', 'At first I took the silence as a sign that everyone agreed. In the follow-up interviews it became clear that several people simply didn’t think raising an objection would make any difference.', 'Чем объяснилось молчание?', 'Люди не верили, что их возражение повлияет на решение', 'Все действительно были согласны', 'Интервью отменили', 'Возражения уже учли заранее'],
    ], [
      ['Ирония на слух', 'The revised timetable is a triumph of consistency. It now inconveniences commuters in every neighbourhood equally, which I suppose is one way to interpret fairness.', 'Как говорящий оценивает расписание?', 'Иронично критикует его за общие неудобства', 'Одобряет одинаковое время всех поездок', 'Считает, что расписание улучшилось везде', 'Хвалит участие жителей в обсуждении'],
      ['Риторический приём', 'When I call the exhibition accessible, I don’t mean it explains everything. I mean it gives you enough to begin, and trusts you to decide what questions are worth asking next.', 'Что автор называет доступностью?', 'Возможность начать и самостоятельно задавать вопросы', 'Готовые ответы на любые вопросы', 'Отсутствие любой информации', 'Одинаковый маршрут для всех'],
      ['Нюанс аргумента', 'There is no shortage of studies showing the benefits under ideal conditions. What’s scarce is evidence of whether those conditions can be maintained by anyone who isn’t part of the research team.', 'Какой пробел в исследованиях выделен?', 'Воспроизводимость условий за пределами исследовательской команды', 'Доказательство эффекта в идеальных условиях', 'Статистика состава исследовательских команд', 'Возможность сформулировать гипотезу'],
      ['Оценка и дистанция', 'The author presents the policy as an inevitable response to events. That interpretation depends on accepting the officials’ own accounts of which alternatives were seriously on the table.', 'В чём сомневается говорящий?', 'Что описанные чиновниками варианты исчерпывали реальные альтернативы', 'Что политика вообще существовала', 'Что автор читал документы', 'Что события произошли до принятия решения'],
    ],
  ];

  const writing = [
    [
      ['Формы be', 'Представься. Напиши «Меня зовут Анна».', ['My name is Anna', 'I am Anna', 'I’m Anna', 'My name’s Anna']],
      ['Настоящее время', 'Напиши другу «Я живу в Лондоне».', ['I live in London']],
      ['Вежливая просьба', 'Закажи чай словами «Чай, пожалуйста».', ['Tea please', 'A tea please', 'Some tea please', 'Can I have some tea please', 'Can I have a tea please', 'I would like some tea please', 'I’d like some tea please']],
      ['Вопросы', 'Спроси «Где моя сумка?»', ['Where is my bag', 'Where’s my bag']],
    ], [
      ['Прошедшее время', 'Напиши «Я потерял(а) ключи вчера».', ['I lost my keys yesterday', 'Yesterday I lost my keys']],
      ['Вопрос о цене', 'В магазине спроси «Сколько это стоит?»', ['How much is it', 'How much does it cost', 'How much is this', 'How much does this cost']],
      ['Сравнения', 'Закончи “This hotel is …” словами «дешевле того».', ['cheaper than that one', 'cheaper than that hotel', 'cheaper than that', 'less expensive than that one', 'less expensive than that hotel']],
      ['Планы', 'Закончи “We’re going to …” словами «встретиться в шесть».', ['meet at six', 'meet at 6', 'meet at six o’clock', 'meet at 6 o’clock', 'meet at six pm', 'meet at 6 pm', 'meet at 6 p.m.']],
    ], [
      ['Опыт и время', 'Закончи “I’ve lived here …” словами «с 2020 года».', ['since 2020', 'since the year 2020']],
      ['Условия', 'Закончи “If I have time, …” словами «я позвоню тебе».', ['I will call you', 'I’ll call you', 'I will ring you', 'I’ll ring you', 'I will phone you', 'I’ll phone you']],
      ['Вежливые вопросы', 'Закончи “Could you tell me …” словами «где находится станция?»', ['where the station is', 'where the train station is', 'where the railway station is', 'where the station is located']],
      ['События в процессе', 'Закончи “When you called, …” словами «я готовил(а) ужин».', ['I was cooking dinner', 'I was making dinner', 'I was preparing dinner']],
    ], [
      ['Нереальное прошлое', 'Закончи “If I’d seen your message, …” словами «я бы ответил(а)».', ['I would have replied', 'I’d have replied', 'I would have answered', 'I’d have answered', 'I would have responded', 'I’d have responded']],
      ['Догадки о прошлом', 'Закончи “It’s empty. They …” словами «должно быть, ушли».', ['must have left', 'must have gone', 'must have gone away']],
      ['Привычка и адаптация', 'Закончи “I’m getting used to …” словами «работать из дома».', ['working from home', 'working at home']],
      ['Относительные предложения', 'Вставь одно слово “The café, ___ opened last winter, is already very popular.”', ['which']],
    ], [
      ['Инверсия', 'Перепиши “I had never seen snow before that trip”, начав с “Never before that trip”.', ['Never before that trip had I seen snow']],
      ['Смешанные условия', 'Закончи “If I’d taken the job, …” словами «сейчас я бы жил(а) в Берлине».', ['I would be living in Berlin now', 'I’d be living in Berlin now', 'I would live in Berlin now', 'I’d live in Berlin now', 'I would now be living in Berlin', 'I’d now be living in Berlin', 'I would be living in Berlin right now', 'I’d be living in Berlin right now']],
      ['Формальные рекомендации', 'Вставь одно слово “We insist that the decision ___ recorded in the minutes.”', ['be', 'is']],
      ['Действия до другого события', 'Перепиши “After checking the dates, I booked the tickets”, начав с “Having”.', ['Having checked the dates, I booked the tickets']],
    ], [
      ['Инверсия в условиях', 'Перепиши “If the payment were delayed, we would call you”, начав с “Were”.', ['Were the payment delayed, we would call you', 'Were the payment to be delayed, we would call you', 'Were the payment delayed, we’d call you', 'Were the payment to be delayed, we’d call you']],
      ['Исключения и уступка', 'Вставь одно слово “The proposal is persuasive ___ incomplete.” Используй формальный эквивалент “although”.', ['albeit']],
      ['Связность текста', 'Вставь два слова “The issue is less that the data are scarce ___ ___ they are hard to verify.”', ['than that']],
      ['Оттенки модальности', 'Закончи “We …” словами «зря забронировали». Используй “needn’t”.', ['needn’t have booked', 'need not have booked', 'needn’t have made a booking', 'need not have made a booking']],
    ],
  ];

  const goals = {
    talk: {
      name: 'Общение', icon: 'message', description: 'Знакомства, переписка и повседневные разговоры.',
      situations: [
        ['Знакомимся', 'Начни короткий разговор и задай встречный вопрос.', 'Hi, I’m Maya. How do you know Alex?', [['nice to meet you', 'приятно познакомиться'], ['What about you?', 'А ты?']], ['Закончи “How do you know …” словами «мою сестру?»', 'my sister']],
        ['Договариваемся о встрече', 'Предложи время и проверь, удобно ли оно собеседнику.', 'Shall we meet at six? Let me know what works for you.', [['meet up', 'встретиться'], ['works for me', 'мне подходит']], ['Предложи «Давай встретимся в восемь?» Начни с “Shall we”.', 'Shall we meet at eight', 'Shall we meet up at eight', 'Shall we meet at 8', 'Shall we meet up at 8']],
        ['Поддерживаем диалог', 'Уточни непонятную деталь и свяжи её со своей мыслью.', 'Could you tell me a bit more? That reminds me of something.', [['tell me more', 'расскажи подробнее'], ['That reminds me', 'Это мне напоминает']], ['Закончи “That reminds me …” словами «о нашей поездке».', 'of our trip']],
      ],
    },
    travel: {
      name: 'Путешествия', icon: 'plane', description: 'Дорога, отель, кафе и вопросы в новом городе.',
      situations: [
        ['Добираемся до места', 'Уточни направление и узнай, где выйти.', 'Does this bus stop near the city centre?', [['one-way ticket', 'билет в одну сторону'], ['get off', 'выйти из транспорта']], ['Закончи “Does this bus stop …” словами «рядом с аэропортом?»', 'near the airport', 'close to the airport', 'by the airport']],
        ['Заселяемся в отель', 'Сообщи имя для бронирования и уточни время выезда.', 'I have a reservation. What time do I need to check out?', [['reservation', 'бронирование'], ['check out', 'выехать из отеля']], ['Закончи “I have a reservation …” словами «на две ночи».', 'for two nights', 'for 2 nights']],
        ['Заказываем в кафе', 'Уточни состав блюда и попроси счёт.', 'Does this contain nuts? Could we have the bill, please?', [['contain', 'содержать'], ['the bill', 'счёт в ресторане']], ['Закончи “Does this …” словами «содержать молоко?» Используй contain.', 'contain milk']],
      ],
    },
    work: {
      name: 'Работа', icon: 'case', description: 'Встречи, рабочие письма и задачи с коллегами.',
      situations: [
        ['Уточняем задачу', 'Повтори договорённость и проверь срок.', 'Just to confirm, is this due on Thursday or Friday?', [['due date', 'срок сдачи'], ['just to confirm', 'чтобы уточнить']], ['Спроси “Это нужно сдать в понедельник?” Начни с “Is this due”.', 'Is this due on Monday', 'Is this due Monday']],
        ['Пишем коллеге', 'Коротко напомни о задаче и предложи помощь.', 'I’m following up on the draft. Let me know if you need a hand.', [['follow up', 'уточнить статус'], ['give someone a hand', 'помочь кому-либо']], ['Закончи “I’m following up …” словами «по поводу встречи».', 'on the meeting', 'about the meeting']],
        ['Участвуем во встрече', 'Добавь идею и предложи следующий шаг.', 'Could I add one point? We could test the idea this week.', [['bring up a point', 'поднять вопрос'], ['next steps', 'следующие шаги']], ['Закончи “We could test the idea …” словами «на следующей неделе».', 'next week']],
      ],
    },
    self: {
      name: 'Для себя', icon: 'sparkle', description: 'Книги, видео и темы, которые тебе интересны.',
      situations: [
        ['Выбираем, что посмотреть', 'Расскажи, что тебе обычно нравится, и попроси рекомендацию.', 'I’m into short documentaries. What would you recommend?', [['be into', 'увлекаться чем-либо'], ['recommend', 'рекомендовать']], ['Закончи “I’m into …” словами «детективы». Используй mystery novels.', 'mystery novels']],
        ['Рассказываем о прочитанном', 'Выдели главную мысль и добавь своё впечатление.', 'The main point surprised me. I never thought about it that way.', [['main point', 'главная мысль'], ['point of view', 'точка зрения']], ['Перепиши “The main point surprised me”, заменив «главную мысль» на «концовку».', 'The ending surprised me', 'The end surprised me']],
        ['Планируем практику', 'Выбери небольшой шаг и определи время для него.', 'I’ll set aside ten minutes a day to read in English.', [['set aside time', 'выделить время'], ['stick to a plan', 'придерживаться плана']], ['Закончи “I’ll set aside ten minutes …” словами «чтобы писать по-английски».', 'to write in English']],
      ],
    },
  };

  const courses = [
    {
      grammar: ['Собираем простую фразу', 'Ставь подлежащее перед глаголом. С I используй am, с he/she — is, с you/we/they — are. Для обычного глагола в вопросе используй do/does, а для be перенеси сам глагол вперёд.', 'I am ready. Are you ready? Do you live here?', ['I ___ at home now.', 'am']],
      reading: ['Находим нужную деталь', 'Сначала прочитай вопрос. Если нужно узнать время, найди число, а затем проверь, к какому событию оно относится.', 'The café opens at eight. Lunch starts at twelve.', ['Во сколько здесь начинается обед? Напиши время по-английски.', 'twelve', '12', 'at twelve']],
      listening: ['Слышим ключевые слова', 'Перед прослушиванием реши, что надо узнать: место, время или предмет. Затем прослушай ещё раз и сверь одну деталь.', 'The meeting is on Tuesday. Please bring your notebook.', ['В какой день встреча? Напиши день по-английски.', 'Tuesday', 'on Tuesday']],
      writing: ['Пишем короткое сообщение', 'Начни с приветствия. Затем напиши простое предложение: кто, что делает, где. Вопрос с where начинай с вопросительного слова.', 'Hi! I live near the park. Where do you live?', ['Закончи “I live …” словами «рядом с парком».', 'near the park', 'close to the park']],
      words: [['ready', 'готовый'], ['near', 'рядом с'], ['notebook', 'блокнот']],
    }, {
      grammar: ['Говорим о вчера и завтра', 'Когда называешь закончившийся момент, используй Past Simple. У неправильных глаголов меняется форма, например go → went. Для плана можно использовать be going to.', 'I went to the library yesterday. I’m going to return the book tomorrow.', ['We ___ to the market yesterday. Используй go.', 'went']],
      reading: ['Замечаем смену планов', 'При чтении объявления ищи слова but, instead и today. Рядом с ними часто сообщают, что поменялось.', 'We usually meet upstairs, but today we’ll meet in the garden instead.', ['Где встреча сегодня? Ответь по-английски.', 'in the garden', 'the garden', 'garden']],
      listening: ['Проверяем время и место', 'Если слышишь два времени, поймай слова actually или instead. Они подскажут, какое время актуально.', 'We said five, but I’m running late. Shall we meet at half past six instead?', ['На какое время перенесли встречу? Напиши по-английски или цифрами.', 'half past six', '6:30', '18:30', 'six thirty']],
      writing: ['Объясняем, что произошло', 'Начни с события и добавь время. В вопросах о прошлом ставь did перед подлежащим и возвращай глагол к исходной форме.', 'I missed the bus yesterday. Did you get there on time?', ['Закончи “Did you …” словами «успеть на поезд?»', 'catch the train', 'get the train', 'make the train']],
      words: [['usually', 'обычно'], ['instead', 'вместо этого'], ['run late', 'опаздывать']],
    }, {
      grammar: ['Связываем прошлое и настоящее', 'Present Perfect показывает связь с настоящим. Используй since с начальным моментом и for с длительностью. Если момент завершён и назван, обычно подходит Past Simple.', 'I’ve lived here since 2021. I moved here in 2021.', ['I’ve worked here ___ three years.', 'for']],
      reading: ['Находим причину по контексту', 'Отдели событие от его причины. Проверь конструкции because, since и so, затем перескажи связь простыми словами.', 'Maya left work early because she had a train to catch.', ['Закончи “She left early to …” по смыслу текста.', 'catch a train', 'catch her train', 'catch the train']],
      listening: ['Следим за пересмотром решения', 'Сначала поймай исходный план. Когда слышишь actually или on second thought, жди уточнения и сравни его с первым планом.', 'I was going to drive. On second thought, let’s take the train. Parking is expensive near the venue.', ['На чём в итоге поедут? Ответь по-английски.', 'train', 'the train', 'by train']],
      writing: ['Уточняем без резкости', 'В косвенном вопросе сохраняй порядок утверждения после вводной фразы. Напиши where the shop is после Could you tell me, хотя прямой вопрос звучит Where is the shop?', 'Could you tell me where the shop is?', ['Закончи “Do you know …” словами «когда отправляется автобус?»', 'when the bus leaves', 'when the bus departs']],
      words: [['venue', 'место проведения'], ['on second thought', 'если подумать ещё раз'], ['catch a train', 'успеть на поезд']],
    }, {
      grammar: ['Обсуждаем, что могло быть иначе', 'Для другого исхода в прошлом поставь had + причастие в if-части, а would have + причастие в результате. Для сильной догадки о прошлом используй must have.', 'If we’d booked earlier, we would have paid less. They must have arrived by now.', ['If you’d called me, I ___ helped. Вставь два слова.', 'would have']],
      reading: ['Читаем оговорки автора', 'Сравни тезис с тем, что следует за although, however или still. Оговорка часто ограничивает вывод, сохраняя его основную часть.', 'The new timetable cut delays overall, although some weekend services became slower.', ['Какие рейсы стали медленнее? Напиши два слова по-английски.', 'weekend services']],
      listening: ['Улавливаем косвенный ответ', 'Если говорящий называет препятствие после позитивного начала, проверь, согласился ли он на самом деле. Отдели прямые слова от практического смысла.', 'I’d love to join you at noon. The thing is, my appointment starts at eleven and usually takes two hours.', ['Вставь can или can’t “The speaker ___ join at noon.”', 'can’t', 'cannot']],
      writing: ['Объясняем условие и результат', 'В коротком сообщении сначала обозначь обстоятельство, затем последствие. Для уже упущенной возможности используй would have и форму причастия.', 'If I’d checked the address, I would have arrived on time.', ['Закончи “If I’d seen the update, I …” словами «я бы остался/осталась дома».', 'would have stayed home', 'would have stayed at home']],
      words: [['overall', 'в целом'], ['appointment', 'запланированная встреча / приём'], ['the thing is', 'дело в том, что']],
    }, {
      grammar: ['Меняем порядок ради акцента', 'После отрицательного или ограничительного наречия в начале фразы поставь вспомогательный глагол перед подлежащим: Never have I…, Rarely do we…. В обычном порядке инверсия не нужна.', 'Rarely do we change the schedule at short notice.', ['Вставь вспомогательный глагол “Rarely ___ she arrive late.”', 'does']],
      reading: ['Отделяем вывод от доказательства', 'Проверь, достаточно ли примера для вывода автора. Если две причины подходят под данные, ищи, какие ещё сведения позволят различить их.', 'Sales rose after the redesign. Around the same time, the price dropped, so it is difficult to attribute the change to the new layout.', ['Какая вторая причина могла повлиять на продажи? Напиши “снижение цены” по-английски.', 'a price drop', 'price drop', 'the price drop', 'a drop in price', 'the drop in price', 'a price reduction']],
      listening: ['Слышим условие за согласием', 'После provided, as long as или on condition that ищи требование, от которого зависит решение. В пересказе обозначь оба элемента.', 'I’m happy to share the draft, provided we remove the client’s name before it goes out.', ['Что нужно удалить из черновика? Ответь по-английски.', 'the client’s name', 'client’s name', 'the client name']],
      writing: ['Пишем взвешенную рекомендацию', 'Начни с предложения, затем назови условие или ограничение. После recommend that в формальном регистре можно использовать базовую форму глагола.', 'We recommend that the team review the figures before publishing them.', ['Вставь глагол в формальной рекомендации “We recommend that she ___ the timing.” Используй review.', 'review']],
      words: [['at short notice', 'без долгого предупреждения'], ['provided', 'при условии что'], ['attribute to', 'объяснять чем-либо']],
    }, {
      grammar: ['Используем сжатые формальные конструкции', 'В формальном условии замени if + подлежащее + were на Were + подлежащее. После положительной оценки можно добавить короткую уступку с albeit.', 'Were demand to fall, we would postpone the launch. The offer is generous, albeit limited.', ['Вставь одно слово. “___ the plan to fail, we could try again.”', 'Were']],
      reading: ['Проверяем, что автор подразумевает', 'Сравни буквальное утверждение с оговоркой или гиперболой. Уточни, чей голос звучит и какую позицию автор предлагает пересмотреть.', 'The service is impressively quick, if one counts only the calls that are eventually answered.', ['Вставь fast или slow “The author hints the service can be ___.”', 'slow']],
      listening: ['Распознаём дистанцию и иронию', 'Поймай момент, когда похвала вступает в конфликт с приведённым примером. Проверь, направлена ирония на систему, чьё-то решение или самого говорящего.', 'The new form makes life easier for everyone, assuming everyone means the people who never have to fill it out.', ['Вставь users или designers “The speaker implies it makes things easier for ___.”', 'designers']],
      writing: ['Уточняем формулировку аргумента', 'Если важно выделить основную проблему среди двух, свяжи равные по форме придаточные с less that … than that … .', 'The difficulty is less that the task is costly than that its impact is unclear.', ['Вставь два слова “The problem is less that it takes time ___ ___ nobody owns it.”', 'than that']],
      words: [['albeit', 'хотя и'], ['eventually', 'в конце концов'], ['postpone', 'отложить']],
    },
  ];

  const starterWords = [['little by little', 'понемногу'], ['make progress', 'делать успехи'], ['give it a try', 'попробовать'], ['keep going', 'продолжать'], ['figure out', 'разобраться'], ['get the hang of it', 'наловчиться']];
  const notes = {
    'Формы be': 'С I используется am. В конструкции My name is… подлежащее name в единственном числе, поэтому нужен is.',
    'Настоящее время': 'Когда речь о привычке, используй Present Simple. В утверждениях с he, she или it к обычному глаголу добавляется -s. После I, you, we и they форма не меняется.',
    'Предлоги места': 'On означает «на поверхности». In описывает положение внутри, а at указывает на место в общем.',
    'Вопросы': 'В вопросе с be поставь глагол перед подлежащим. С обычным глаголом используй do/does перед подлежащим, а сам глагол оставь в исходной форме.',
    'Вежливая просьба': 'Добавь please к короткому заказу или начни с Can I have…? Оба варианта подходят для заказа в кафе.',
    'Прошедшее время': 'С yesterday нужен Past Simple. У неправильных глаголов форма меняется целиком: leave → left, lose → lost.',
    'Количество': 'How much используется с неисчисляемыми существительными, например water. How many подходит к предметам, которые можно посчитать поштучно.',
    'Вопрос о цене': 'Варианты How much is this? и How much does it cost? подходят для одного предмета. После does используй cost без окончания.',
    'Сравнения': 'Для коротких прилагательных обычно используется окончание -er, а затем than. Например: short → shorter than, cheap → cheaper than.',
    'Планы': 'После be going to используй глагол в исходной форме. Present Continuous тоже подходит, когда уже есть договорённость.',
    'Опыт и время': 'Since отвечает на вопрос «с какого момента?», а for — «как долго?». Для действия, которое продолжается до настоящего, обычно нужен Present Perfect.',
    'Условия': 'Если будущее событие реально возможно, после if используй Present Simple, а для результата подойдёт will + глагол.',
    'Вежливые вопросы': 'После Do you know…? и Could you tell me…? используется порядок утверждения: сначала подлежащее, затем глагол.',
    'События в процессе': 'Длительное действие, которое шло на фоне короткого события, выражается с помощью was/were + глагол с -ing.',
    'Нереальное прошлое': 'If + had + причастие описывает неслучившееся условие в прошлом, а would have + причастие показывает его возможный результат.',
    'Догадки о прошлом': 'Must have + причастие означает сильную догадку о том, что уже произошло. Рассказчик делает вывод по признакам.',
    'Привычка и адаптация': 'В get used to слово to — предлог. После него можно поставить существительное или глагол с -ing.',
    'Относительные предложения': 'Чтобы дать дополнительную информацию о предмете, используй which и выдели пояснение запятыми.',
    'Инверсия': 'Когда фраза начинается с never или rarely, следующий вспомогательный глагол ставится перед подлежащим.',
    'Смешанные условия': 'If + had + причастие относится к прошлому, а would be + -ing описывает нынешний результат того выбора.',
    'Формальные рекомендации': 'После recommend или insist в формальном стиле употребляется базовая форма глагола. Так получается “that the draft be revised”.',
    'Действия до другого события': 'Having + причастие связывает два действия одного лица и подчёркивает, что первое закончилось до второго.',
    'Инверсия в условиях': 'В формальном условии можно опустить if и поставить were перед подлежащим. Вариант Were the payment to be delayed тоже сохраняет смысл.',
    'Исключения и уступка': 'Albeit вводит краткую уступку и обычно стоит перед прилагательным или короткой фразой: “helpful, albeit slow”.',
    'Связность текста': 'После less that удобно повторить that в сравнительной части. Так обе части аргумента получают одинаковую форму.',
    'Оттенки модальности': 'Needn’t have + причастие означает, что действие произошло, хотя в нём не было необходимости.',
  };
  const typing = [
    'I like to start my day with a cup of tea.',
    'Can you tell me how to get to the train station?',
    'I wanted to call you earlier, but my phone ran out of battery.',
    'Even though the weather had improved, we decided to stay indoors and finish the book.',
    'The revised proposal addresses the main concern, provided the team has enough time to test it.',
    'The distinction matters insofar as it determines which assumptions the reader is expected to share.',
  ];

  const source = { grammar, reading, listening, writing };
  const bank = Object.fromEntries(Object.entries(source).map(([skill, groups]) => [skill, groups.flatMap((questions, tier) => questions.map((row, index) => {
    const id = `${skill}-${tier}-${index}`;
    const [topic, ...rest] = row;
    if (skill === 'writing') return { id, skill, tier, topic, prompt: rest[0], answers: rest[1] };
    if (skill === 'grammar') return { id, skill, tier, topic, prompt: rest[0], choices: rest.slice(1), answers: [rest[1]] };
    return { id, skill, tier, topic, passage: rest[0], prompt: rest[1], choices: rest.slice(2), answers: [rest[2]] };
  }))]));

  globalThis.BloomContent = { levelNames, skills, goals, courses, bank, starterWords, typing, notes };
})();
