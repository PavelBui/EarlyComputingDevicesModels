/* Hollerith tabulator page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Hollerith tabulating machine — Models of Early Computing Devices',
    'dev.title': 'Hollerith tabulating machine',
    'dev.subtitle': 'Punched cards and electric counting, Herman Hollerith, US census of 1890',
    'hint.manual': 'Data are holes: each card is one person, with one hole in every field. When the press closes, the pins that find a hole dip into mercury and close a circuit, and that dial moves by one. Try it by hand: punch your own card with the pantograph, read the next card with the button under the press, choose the sorting field and the AND counter, zero the dials.',
    'section.controls': 'Tabulator', 'section.deck': 'Card deck', 'section.punch': 'Pantograph punch',
    'section.result': 'Counters and check', 'section.log': 'Operation log',
    'btn.run': 'Tabulate the deck', 'btn.read': 'Read next card', 'btn.reset': 'Reset counters',
    'btn.newDeck': 'New random population', 'btn.addRandom': 'Add a random card',
    'btn.punch': 'Punch the card into the deck', 'btn.punchClear': 'Clear',
    'btn.remove': 'Remove this card from the deck',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one action per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'ctl.sort': 'Sorting box opens a lid by', 'ctl.and': 'Combination counter (AND relay)', 'ctl.andWord': 'AND',
    'ctl.andHint': 'Hollerith could wire relays so that a counter moves only when two circuits are closed at the same time, for example “married” and “age 30–44”: a logical AND of two holes. Changing the wiring resets the counters.',
    'deck.size': 'People', 'deck.info': '{n} cards (seed {s}); in the hopper: {h}.',
    'deck.empty': 'The deck is empty.', 'deck.next': 'next', 'deck.read': 'read',
    'punch.hint': 'Click one position in every field, as the clerk did with the pantograph punch, then punch the card.',
    'err.punch': 'Choose one position in every field: each field of a card has exactly one hole.',
    'res.read': 'Cards read since the reset', 'res.counter': 'Counter', 'res.dial': 'Dial', 'res.direct': 'Direct count',
    'res.and': '{a} AND {b}', 'res.inBox': 'Cards in it', 'res.box': 'Sorting box by {f}', 'res.compartment': 'Compartment',
    'status.match': '✓ All 17 dials and the sorting box agree with a direct count of the {n} cards read.',
    'status.mismatch': '✗ Some counters differ from a direct count of the cards (see the table).',
    'status.none': 'No cards read yet. Press “Tabulate the deck” or “Read next card”.',
    'status.stopped': 'Stopped. The counters still agree with the cards read so far: see the table.',
    'status.running': 'Tabulating…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',
    'log.empty': 'The log is empty. Press “Tabulate the deck”, or work the machine by hand.',
    'log.stopped': 'Stopped by the user; the card was taken out of the press.',
    'log.done': 'Done.',

    'ho.f.0': 'Sex', 'ho.f.1': 'Age group', 'ho.f.2': 'Marital status', 'ho.f.3': 'Region', 'ho.f.4': 'Literacy',
    'ho.fc.0': 'Sex', 'ho.fc.1': 'Age', 'ho.fc.2': 'Marital', 'ho.fc.3': 'Region', 'ho.fc.4': 'Literate',
    'ho.c.0': 'male', 'ho.c.1': 'female',
    'ho.c.2': 'age 0–14', 'ho.c.3': 'age 15–29', 'ho.c.4': 'age 30–44', 'ho.c.5': 'age 45–59', 'ho.c.6': 'age 60+',
    'ho.c.7': 'single', 'ho.c.8': 'married', 'ho.c.9': 'widowed',
    'ho.c.10': 'Northeast', 'ho.c.11': 'Midwest', 'ho.c.12': 'South', 'ho.c.13': 'West',
    'ho.c.14': 'literate', 'ho.c.15': 'illiterate',
    'ho.c.20': 'sex', 'ho.c.21': 'age group', 'ho.c.22': 'marital status', 'ho.c.23': 'region', 'ho.c.24': 'literacy',
    'ho.cs.0': 'Male', 'ho.cs.1': 'Female',
    'ho.cs.2': '0–14', 'ho.cs.3': '15–29', 'ho.cs.4': '30–44', 'ho.cs.5': '45–59', 'ho.cs.6': '60+',
    'ho.cs.7': 'Single', 'ho.cs.8': 'Married', 'ho.cs.9': 'Widowed',
    'ho.cs.10': 'Northeast', 'ho.cs.11': 'Midwest', 'ho.cs.12': 'South', 'ho.cs.13': 'West',
    'ho.cs.14': 'Literate', 'ho.cs.15': 'Illiterate',
    'ho.cp.0': 'M', 'ho.cp.1': 'F',
    'ho.cp.2': '0–14', 'ho.cp.3': '15–29', 'ho.cp.4': '30–44', 'ho.cp.5': '45–59', 'ho.cp.6': '60+',
    'ho.cp.7': 'Sgl', 'ho.cp.8': 'Mar', 'ho.cp.9': 'Wid',
    'ho.cp.10': 'NE', 'ho.cp.11': 'MW', 'ho.cp.12': 'S', 'ho.cp.13': 'W',
    'ho.cp.14': 'Yes', 'ho.cp.15': 'No',

    'ho.log.run': 'Tabulate the deck: {n} cards.',
    'ho.log.reset': 'Counters reset: all dials to zero, the sorting box emptied, all cards back in the hopper.',
    'ho.log.card': 'Card #{n}: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.feed': 'The operator takes the card from the hopper and lays it in the press.',
    'ho.log.press': 'The press closes. 5 pins pass through the holes into the mercury cups and close 5 circuits; the other 11 pins are stopped by the card.',
    'ho.log.dials': 'Each closed circuit pulls an electromagnet: the dials “{a}”, “{b}”, “{c}”, “{d}”, “{e}” move by one.',
    'ho.log.andYes': 'AND relay: the circuits “{x}” and “{y}” are both closed → the combination counter moves (now {v}).',
    'ho.log.andNo': 'AND relay: “{x}” and “{y}” are not both closed → the combination counter does not move.',
    'ho.log.sort': 'The bell rings: the card was read. The lid of the compartment “{cat}” opens and the card goes in.',
    'ho.log.hopperEmpty': 'The hopper is empty: every card has been read. Reset the counters to read the deck again.',
    'ho.log.done': 'Done: {n} cards read.',
    'ho.log.newDeck': 'New random population: {n} people (seed {s}). Counters reset.',
    'ho.log.add': 'A random card #{n} added to the deck: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.punch': 'Card #{n} punched with the pantograph and added to the deck: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.remove': 'Card #{n} removed from the deck.',
    'ho.log.sortField': 'The sorting box is now wired to the field “{x}”. The box was emptied.',
    'ho.log.andPair': 'The combination counter is rewired: “{x}” AND “{y}”. Counters reset.',

    'ho.svg.and': 'Combination', 'ho.svg.relay': 'AND relay', 'ho.svg.relaySub': 'both circuits',
    'ho.svg.dialTitle': 'Dial counter: {cat}', 'ho.svg.andTitle': 'Combination counter: {a} AND {b}',
    'ho.svg.bell': 'Bell', 'ho.svg.ding': 'ding!',
    'ho.svg.hopper': 'Cards to read', 'ho.svg.hopCount': '{n} in the hopper',
    'ho.svg.press': 'Press: spring pins above, mercury cups below the card',
    'ho.svg.read': '⬇ Read next card',
    'ho.svg.box': 'Sorting box: {f}',
    'ho.svg.cardTitle': 'U.S. CENSUS 1890 · CARD #{n}',

    'hist.title': 'The Hollerith tabulating machine',
    'hist.caption': 'A replica of Hollerith’s 1890 tabulator with the sorting box (Computer History Museum)',
    'hist.body':
      '<h3>The problem</h3>' +
      '<p>The United States counts its population every ten years. The census of 1880 was counted by hand, with tally sheets, and took about eight years to process. The country was growing fast, and the next census threatened to be out of date before it was finished.</p>' +
      '<h3>The inventor</h3>' +
      '<p>Herman Hollerith (1860–1929), the son of German immigrants, studied mining engineering at Columbia and worked for the Census Office on the 1880 census. He decided to store the data about each person as holes in a card and to count the holes with electricity. He later said the idea came partly from railway conductors who punched tickets to describe the passenger. His patents on punched-card tabulation were granted in 1889. (Punched cards themselves were older: Jacquard looms had used them since the early 1800s to control the pattern of the weave.)</p>' +
      '<h3>How it works</h3>' +
      '<ul>' +
      '<li>Each person is one card, the size of a dollar bill of that time. A clerk punched the holes with a pantograph punch: pointing at a position on a large template punched the matching hole in the card.</li>' +
      '<li>The operator put the card in the press and closed it. Spring-loaded pins came down; where there was a hole, a pin dipped into a small cup of mercury and closed an electric circuit; elsewhere the card stopped it.</li>' +
      '<li>Each circuit moved one dial counter by one. The dials had two hands, like a clock: one for units up to 100, one for hundreds.</li>' +
      '<li>A bell rang when the card had been read. The circuit also opened the lid of one compartment of the sorting box, and the operator dropped the card in, so the cards were sorted for the next count.</li>' +
      '<li>With relays, a counter could be made to move only for a combination of holes, for example “married” and “age 30–44”.</li>' +
      '</ul>' +
      '<h3>The 1890 census and after</h3>' +
      '<p>The 1890 census was tabulated with Hollerith’s machines. The first count of the population was announced within a matter of weeks, and the whole job was finished years faster than in 1880. Hollerith founded the Tabulating Machine Company in 1896. In 1911 it merged with other firms into the Computing-Tabulating-Recording Company (CTR), which was renamed International Business Machines (IBM) in 1924. Punched cards remained the main way to store and enter data into computers until the 1970s.</p>'
  },
  ru: {
    'dev.pageTitle': 'Табулятор Холлерита — модели ранних вычислительных устройств',
    'dev.title': 'Табулятор Холлерита',
    'dev.subtitle': 'Перфокарты и электрический подсчёт, Герман Холлерит, перепись населения США 1890 года',
    'hint.manual': 'Данные — это отверстия: каждая карта — один человек, в каждом поле одно отверстие. Когда пресс опускается, штырьки, попавшие в отверстия, погружаются в ртуть и замыкают цепь, и соответствующий счётчик прибавляет единицу. Попробуйте вручную: пробейте свою карту пантографом, прочитайте следующую карту кнопкой под прессом, выберите поле сортировки и счётчик «И», обнулите счётчики.',
    'section.controls': 'Табулятор', 'section.deck': 'Колода карт', 'section.punch': 'Пантограф-перфоратор',
    'section.result': 'Счётчики и проверка', 'section.log': 'Журнал операций',
    'btn.run': 'Обработать колоду', 'btn.read': 'Прочитать следующую карту', 'btn.reset': 'Обнулить счётчики',
    'btn.newDeck': 'Новое случайное население', 'btn.addRandom': 'Добавить случайную карту',
    'btn.punch': 'Пробить карту и добавить в колоду', 'btn.punchClear': 'Очистить',
    'btn.remove': 'Убрать эту карту из колоды',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'По шагам (одно действие за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'ctl.sort': 'Сортировочный ящик открывает крышку по полю', 'ctl.and': 'Счётчик сочетания (реле «И»)', 'ctl.andWord': 'И',
    'ctl.andHint': 'Холлерит мог соединить цепи через реле так, чтобы счётчик срабатывал, только когда две цепи замкнуты одновременно, например «в браке» и «возраст 30–44»: логическое И двух отверстий. При изменении схемы счётчики обнуляются.',
    'deck.size': 'Людей', 'deck.info': '{n} карт (зерно {s}); в приёмнике: {h}.',
    'deck.empty': 'Колода пуста.', 'deck.next': 'следующая', 'deck.read': 'прочитана',
    'punch.hint': 'Щёлкните по одной позиции в каждом поле, как делал служащий на пантографе, затем пробейте карту.',
    'err.punch': 'Выберите по одной позиции в каждом поле: в каждом поле карты ровно одно отверстие.',
    'res.read': 'Прочитано карт после обнуления', 'res.counter': 'Счётчик', 'res.dial': 'Циферблат', 'res.direct': 'Прямой подсчёт',
    'res.and': '{a} И {b}', 'res.inBox': 'Карт в нём', 'res.box': 'Сортировочный ящик: {f}', 'res.compartment': 'Отделение',
    'status.match': '✓ Все 17 счётчиков и сортировочный ящик совпадают с прямым подсчётом {n} прочитанных карт.',
    'status.mismatch': '✗ Некоторые счётчики расходятся с прямым подсчётом карт (см. таблицу).',
    'status.none': 'Карты ещё не читались. Нажмите «Обработать колоду» или «Прочитать следующую карту».',
    'status.stopped': 'Остановлено. Счётчики по-прежнему совпадают с уже прочитанными картами: см. таблицу.',
    'status.running': 'Идёт подсчёт…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',
    'log.empty': 'Журнал пуст. Нажмите «Обработать колоду» или поработайте с машиной вручную.',
    'log.stopped': 'Остановлено пользователем; карту вынули из пресса.',
    'log.done': 'Готово.',

    'ho.f.0': 'Пол', 'ho.f.1': 'Возраст', 'ho.f.2': 'Семейное положение', 'ho.f.3': 'Регион', 'ho.f.4': 'Грамотность',
    'ho.fc.0': 'Пол', 'ho.fc.1': 'Возраст', 'ho.fc.2': 'Брак', 'ho.fc.3': 'Регион', 'ho.fc.4': 'Грамотн.',
    'ho.c.0': 'мужчина', 'ho.c.1': 'женщина',
    'ho.c.2': 'возраст 0–14', 'ho.c.3': 'возраст 15–29', 'ho.c.4': 'возраст 30–44', 'ho.c.5': 'возраст 45–59', 'ho.c.6': 'возраст 60+',
    'ho.c.7': 'холост / не замужем', 'ho.c.8': 'в браке', 'ho.c.9': 'вдовец / вдова',
    'ho.c.10': 'Северо-Восток', 'ho.c.11': 'Средний Запад', 'ho.c.12': 'Юг', 'ho.c.13': 'Запад',
    'ho.c.14': 'грамотный', 'ho.c.15': 'неграмотный',
    'ho.c.20': 'пол', 'ho.c.21': 'возраст', 'ho.c.22': 'семейное положение', 'ho.c.23': 'регион', 'ho.c.24': 'грамотность',
    'ho.cs.0': 'Муж.', 'ho.cs.1': 'Жен.',
    'ho.cs.2': '0–14', 'ho.cs.3': '15–29', 'ho.cs.4': '30–44', 'ho.cs.5': '45–59', 'ho.cs.6': '60+',
    'ho.cs.7': 'Холост.', 'ho.cs.8': 'В браке', 'ho.cs.9': 'Вдовые',
    'ho.cs.10': 'Сев.-Вост.', 'ho.cs.11': 'Ср. Запад', 'ho.cs.12': 'Юг', 'ho.cs.13': 'Запад',
    'ho.cs.14': 'Грамотн.', 'ho.cs.15': 'Неграм.',
    'ho.cp.0': 'М', 'ho.cp.1': 'Ж',
    'ho.cp.2': '0–14', 'ho.cp.3': '15–29', 'ho.cp.4': '30–44', 'ho.cp.5': '45–59', 'ho.cp.6': '60+',
    'ho.cp.7': 'Хол', 'ho.cp.8': 'Бр', 'ho.cp.9': 'Вд',
    'ho.cp.10': 'СВ', 'ho.cp.11': 'СрЗ', 'ho.cp.12': 'Юг', 'ho.cp.13': 'Зап',
    'ho.cp.14': 'Да', 'ho.cp.15': 'Нет',

    'ho.log.run': 'Обрабатываем колоду: {n} карт.',
    'ho.log.reset': 'Счётчики обнулены: все стрелки на ноль, сортировочный ящик пуст, все карты снова в приёмнике.',
    'ho.log.card': 'Карта №{n}: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.feed': 'Оператор берёт карту из приёмника и кладёт её в пресс.',
    'ho.log.press': 'Пресс опускается. 5 штырьков проходят через отверстия в чашечки с ртутью и замыкают 5 цепей; остальные 11 штырьков упираются в карту.',
    'ho.log.dials': 'Каждая замкнутая цепь притягивает электромагнит: счётчики «{a}», «{b}», «{c}», «{d}», «{e}» прибавляют по единице.',
    'ho.log.andYes': 'Реле «И»: цепи «{x}» и «{y}» обе замкнуты → счётчик сочетания прибавляет единицу (теперь {v}).',
    'ho.log.andNo': 'Реле «И»: цепи «{x}» и «{y}» замкнуты не обе → счётчик сочетания не движется.',
    'ho.log.sort': 'Звенит звонок: карта прочитана. Открывается крышка отделения «{cat}», и карта ложится туда.',
    'ho.log.hopperEmpty': 'Приёмник пуст: все карты прочитаны. Обнулите счётчики, чтобы прочитать колоду снова.',
    'ho.log.done': 'Готово: прочитано карт — {n}.',
    'ho.log.newDeck': 'Новое случайное население: {n} человек (зерно {s}). Счётчики обнулены.',
    'ho.log.add': 'В колоду добавлена случайная карта №{n}: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.punch': 'Карта №{n} пробита пантографом и добавлена в колоду: {a}, {b}, {c}, {d}, {e}.',
    'ho.log.remove': 'Карта №{n} убрана из колоды.',
    'ho.log.sortField': 'Сортировочный ящик подключён к полю «{x}». Ящик опустошён.',
    'ho.log.andPair': 'Счётчик сочетания пересоединён: «{x}» И «{y}». Счётчики обнулены.',

    'ho.svg.and': 'Сочетание', 'ho.svg.relay': 'Реле «И»', 'ho.svg.relaySub': 'обе цепи',
    'ho.svg.dialTitle': 'Счётчик: {cat}', 'ho.svg.andTitle': 'Счётчик сочетания: {a} И {b}',
    'ho.svg.bell': 'Звонок', 'ho.svg.ding': 'дзинь!',
    'ho.svg.hopper': 'Карты для чтения', 'ho.svg.hopCount': 'в приёмнике: {n}',
    'ho.svg.press': 'Пресс: сверху штырьки на пружинах, под картой чашечки с ртутью',
    'ho.svg.read': '⬇ Прочитать карту',
    'ho.svg.box': 'Сортировочный ящик: {f}',
    'ho.svg.cardTitle': 'ПЕРЕПИСЬ США 1890 · КАРТА №{n}',

    'hist.title': 'Табулятор Холлерита',
    'hist.caption': 'Реплика табулятора Холлерита 1890 года с сортировочным ящиком (Музей истории компьютеров)',
    'hist.body':
      '<h3>Задача</h3>' +
      '<p>В США население переписывают каждые десять лет. Перепись 1880 года подсчитывали вручную, по листам с чёрточками, и обработка заняла около восьми лет. Страна быстро росла, и следующая перепись грозила устареть раньше, чем её успеют подсчитать.</p>' +
      '<h3>Изобретатель</h3>' +
      '<p>Герман Холлерит (1860–1929), сын немецких иммигрантов, учился горному делу в Колумбийском университете и работал в Бюро переписи на переписи 1880 года. Он решил хранить сведения о каждом человеке в виде отверстий в карте и считать отверстия с помощью электричества. Позже он рассказывал, что идею отчасти подсказали железнодорожные кондукторы, которые компостером пробивали в билете приметы пассажира. Патенты на подсчёт с помощью перфокарт он получил в 1889 году. (Сами перфокарты были известны раньше: в жаккардовых ткацких станках с начала XIX века они задавали узор ткани.)</p>' +
      '<h3>Как он устроен</h3>' +
      '<ul>' +
      '<li>Каждый человек — одна карта размером с долларовую купюру того времени. Отверстия пробивал служащий на пантографе-перфораторе: указкой показывал позицию на большом шаблоне, и в карте пробивалось соответствующее отверстие.</li>' +
      '<li>Оператор клал карту в пресс и опускал его. Сверху опускались подпружиненные штырьки; там, где было отверстие, штырёк погружался в чашечку с ртутью и замыкал электрическую цепь; в остальных местах его останавливала карта.</li>' +
      '<li>Каждая цепь поворачивала стрелку своего счётчика на одно деление. У циферблатов было две стрелки, как у часов: одна для единиц до 100, другая для сотен.</li>' +
      '<li>Когда карта прочитана, звенел звонок. Цепь также открывала крышку одного отделения сортировочного ящика, и оператор опускал туда карту — так карты сразу сортировались для следующего подсчёта.</li>' +
      '<li>С помощью реле можно было заставить счётчик срабатывать только на сочетание отверстий, например «в браке» и «возраст 30–44».</li>' +
      '</ul>' +
      '<h3>Перепись 1890 года и что было дальше</h3>' +
      '<p>Перепись 1890 года обработали на машинах Холлерита. Первую оценку численности населения объявили уже через несколько недель, а вся работа была закончена на годы быстрее, чем в 1880 году. В 1896 году Холлерит основал компанию Tabulating Machine Company. В 1911 году она вместе с другими фирмами вошла в Computing-Tabulating-Recording Company (CTR), которую в 1924 году переименовали в International Business Machines (IBM). Перфокарты оставались главным способом хранить данные и вводить их в компьютеры вплоть до 1970-х годов.</p>'
  }
});
