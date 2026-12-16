/* Jacquard loom page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Jacquard loom — Models of Early Computing Devices',
    'dev.title': 'Jacquard loom',
    'dev.subtitle': 'A chain of punched cards as a program, Joseph Marie Jacquard, Lyon, 1801–1804',
    'hint.manual': 'Each card is one row of the pattern, a row of bits: hole = 1 = lift this warp thread (indigo shows on top), no hole = 0 = the thread stays down (the gold weft shows on top). The loom does not calculate anything: it simply executes the stored cards one after another. Draw your own design on the squared paper or punch holes in the cards, then press “Weave”.',
    'section.controls': 'Loom', 'section.design': 'Design (squared paper)', 'section.result': 'Result and check',
    'section.deck': 'Card chain = the program', 'section.log': 'Operation log',
    'ctl.pattern': 'Pattern', 'ctl.width': 'Warp threads', 'ctl.repeat': 'Repeat the chain', 'ctl.times': '× {n}',
    'ctl.note': 'In step mode every click on “Next step” performs one part of the cycle: turn the prism, press the card, lift the griffe, throw the shuttle, beat with the reed, drop the hooks.',
    'btn.run': 'Weave', 'btn.one': 'Weave one card', 'btn.reset': 'Cut off the cloth',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'btn.edClear': 'Clear', 'btn.edInvert': 'Invert (swap 0 and 1)', 'btn.addCard': 'Add a blank card',
    'stepmode.label': 'Step by step (one part of the cycle per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'ed.hint': 'Click or drag to paint. Indigo = warp on top = a hole in the card. Row 1 at the bottom is card 1: the cloth grows upwards. The cards are punched automatically.',
    'ed.info': '{n} rows (cards) × {w} threads.',
    'res.design': 'Design (program)', 'res.cloth': 'Woven cloth',
    'res.cards': 'Cards in the chain', 'res.repeat': 'Chain repeated', 'res.picks': 'Rows in the program (weft picks)',
    'res.holesDeck': 'Holes punched in the chain', 'res.woven': 'Rows woven', 'res.holesRead': 'Holes read by the needles',
    'res.lifted': 'Warp threads lifted',
    'res.note': 'For comparison: the famous portrait of Jacquard woven in silk in 1839 needed about 24 000 cards.',
    'deck.binary': 'Binary view (0 / 1)', 'deck.info': '{n} cards, {h} holes; repeated × {r} = {tot} rows.',
    'deck.hint': 'Click a position on a card to punch a hole or plug it. ↑ ↓ move a card in the chain, ⧉ duplicates it, × removes it. Every change cuts off the woven cloth.',
    'deck.card': 'Card {k}', 'deck.holeOn': 'Thread {c}: hole (1). Click to plug it.', 'deck.holeOff': 'Thread {c}: no hole (0). Click to punch.',
    'deck.holes': 'holes: {h}', 'deck.up': 'Move the card up the chain (earlier)', 'deck.down': 'Move the card down the chain (later)',
    'deck.dup': 'Duplicate the card', 'deck.rm': 'Remove the card',
    'status.running': 'Weaving…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',
    'status.none': 'Nothing woven yet. Press “Weave” or “Weave one card”.',
    'status.mismatch': '✗ {b} rows of the cloth differ from the design.',
    'status.partial': '{n} of {tot} rows woven; every row so far matches its card.',
    'status.stopped': 'Stopped after {n} of {tot} rows; the woven rows match their cards.',
    'status.match': '✓ The cloth equals the design: all {n} rows match, {h} holes read = {h} warp threads lifted.',
    'log.empty': 'The log is empty. Choose a pattern and press “Weave”.',
    'log.stopped': 'Stopped by the user; the unfinished pick was pulled out.',

    'jq.pat.0': 'Plain weave (checkerboard)', 'jq.pat.1': 'Twill (diagonal)', 'jq.pat.2': 'Diamonds',
    'jq.pat.3': 'Stripes', 'jq.pat.4': 'Letter J', 'jq.pat.5': 'Heart', 'jq.pat.6': 'Flower',
    'jq.pat.7': 'Random', 'jq.pat.8': 'Own design',

    'jq.log.preset': 'Pattern “{pat}” loaded: {n} cards punched.',
    'jq.log.clothCut': 'The program changed: the woven cloth is cut off.',
    'jq.log.width': 'The loom is set up for {w} warp threads; the cards were punched again.',
    'jq.log.repeat': 'The chain is laced into a loop and repeated × {r}: {n} rows.',
    'jq.log.run': 'Weave: {n} cards × {r} = {tot} rows to go.',
    'jq.log.card': 'Card {k} (pass {p} of {r}): {bits} — {h} holes.',
    'jq.log.turn': 'The prism turns and brings card {k} to the needles.',
    'jq.log.press': 'The card is pressed against the needles. Needles that meet a hole and pass through: {h}; needles pushed back (they push their hooks off the knives): {b}.',
    'jq.log.lift': 'The griffe rises. Hooks still on the knives go up and pull their harness cords: {h}. Warp threads lifted: {list}. The shed opens.',
    'jq.log.throwLR': 'The shuttle flies through the shed from left to right and lays the weft.',
    'jq.log.throwRL': 'The shuttle flies through the shed from right to left and lays the weft.',
    'jq.log.beat': 'The reed beats the weft into the cloth: row {row} is woven ({up} warp on top, {down} weft on top).',
    'jq.log.release': 'The griffe goes down, the hooks drop, the shed closes; the prism moves back.',
    'jq.log.reset': 'The woven cloth is cut off; the chain starts again from card 1.',
    'jq.log.done': 'Done: {tot} rows woven.',
    'jq.log.full': 'The whole program is woven. Cut off the cloth or press “Weave” to start again.',
    'jq.log.paint': 'Design changed: card(s) {list} punched again.',
    'jq.log.clear': 'Design cleared: all holes plugged.',
    'jq.log.invert': 'Design inverted: every hole plugged, every blank punched.',
    'jq.log.punch': 'Card {k}: a hole punched for thread {c}.',
    'jq.log.plug': 'Card {k}: the hole for thread {c} plugged.',
    'jq.log.move': 'Card {k} moved to place {j} in the chain.',
    'jq.log.dup': 'Card {k} duplicated.',
    'jq.log.remove': 'Card {k} removed from the chain.',
    'jq.log.add': 'A blank card {k} added to the end of the chain.',

    'jq.svg.card': 'Punched card', 'jq.svg.needles': 'Needles', 'jq.svg.griffe': 'Griffe (knives)',
    'jq.svg.hooks': 'Hooks', 'jq.svg.board': 'Comber board', 'jq.svg.cords': 'Harness cords',
    'jq.svg.warp': 'Warp, shed', 'jq.svg.fell': 'Cloth',
    'jq.svg.side': 'Side view', 'jq.svg.prism': 'Prism', 'jq.svg.needleBox': 'Needles',
    'jq.svg.shed': 'shed open',
    'jq.svg.lg1': 'warp on top', 'jq.svg.lg0': 'weft on top', 'jq.svg.lgHole': 'hole = 1', 'jq.svg.lgNoHole': 'no hole = 0',
    'jq.svg.cloth': 'Woven cloth: {n} rows', 'jq.svg.rolled': '{n} rows rolled onto the cloth beam',
    'jq.svg.waiting': 'Cards waiting: {n}', 'jq.svg.used': 'Cards used: {n}',
    'jq.svg.info': 'Card {k} of {n} · pass {p} of {r} · row {row} of {tot}',
    'jq.svg.infoNext': 'Next: card {k} of {n} · pass {p} of {r}',
    'jq.svg.infoDone': 'The program is finished: {tot} rows woven',

    'hist.title': 'The Jacquard loom',
    'hist.caption': 'A Jacquard loom with its chain of punched cards, National Museum of Scotland',
    'hist.body':
      '<h3>The problem</h3>' +
      '<p>Patterned silk was woven on the draw loom. Besides the weaver, a “draw boy” had to pull the right bundles of cords by hand for every single pick of the weft: slow, tiring and error-prone work. The idea of storing the pattern outside the weaver’s memory appeared in Lyon, the centre of the French silk industry.</p>' +
      '<h3>Forerunners</h3>' +
      '<ul>' +
      '<li><b>Basile Bouchon</b>, 1725: a roll of perforated paper selected the cords to be pulled.</li>' +
      '<li><b>Jean-Baptiste Falcon</b>, 1728: replaced the paper by a chain of separate punched cards that was easy to change and repair.</li>' +
      '<li><b>Jacques de Vaucanson</b>, 1740s: built an automatic loom with the cards on a cylinder; it was not taken up by the industry.</li>' +
      '</ul>' +
      '<h3>Joseph Marie Jacquard</h3>' +
      '<p>Joseph Marie Jacquard (1752–1834), a weaver’s son from Lyon, showed an improved loom at an exhibition in Paris in 1801 and by 1804–1805 had combined the earlier ideas into a reliable mechanism mounted on top of an ordinary loom: a chain of cards on a turning prism, needles and hooks, and a griffe that lifts the selected warp threads. One weaver could now weave any pattern; to change it you changed the cards. In 1806 the invention was declared public property, and Jacquard received a pension and a royalty on each machine.</p>' +
      '<h3>Resistance and success</h3>' +
      '<p>Many silk weavers feared losing their work; looms were destroyed and Jacquard himself was threatened. But the machine spread quickly in France and then across Europe, and Jacquard heads are still used for complex fabrics today (now often with electronic control instead of cards). A famous show piece is a portrait of Jacquard woven in silk in 1839; it needed about 24 000 cards.</p>' +
      '<h3>From weaving to computing</h3>' +
      '<p>The loom does not calculate: it only executes stored instructions, one card after another. But that was exactly the new idea. Charles Babbage planned to use Jacquard’s cards to program his Analytical Engine (1830s), and he owned one of the woven portraits of Jacquard. Ada Lovelace wrote in 1843 that the engine “weaves algebraical patterns just as the Jacquard-loom weaves flowers and leaves”. Later Herman Hollerith used punched cards to store data for the 1890 US census, and punched cards stayed in use with computers until the 1970s.</p>'
  },
  ru: {
    'dev.pageTitle': 'Жаккардовый ткацкий станок — модели ранних вычислительных устройств',
    'dev.title': 'Жаккардовый ткацкий станок',
    'dev.subtitle': 'Цепь перфокарт как программа, Жозеф Мари Жаккар, Лион, 1801–1804',
    'hint.manual': 'Каждая карта — один ряд узора, строка битов: отверстие = 1 = поднять эту нить основы (сверху видна синяя основа), нет отверстия = 0 = нить остаётся внизу (сверху видна золотистая уточная нить). Станок ничего не вычисляет: он просто выполняет записанные карты одну за другой. Нарисуйте свой узор на клетчатой бумаге или пробейте отверстия в картах и нажмите «Ткать».',
    'section.controls': 'Станок', 'section.design': 'Узор (клетчатая бумага)', 'section.result': 'Результат и проверка',
    'section.deck': 'Цепь карт = программа', 'section.log': 'Журнал операций',
    'ctl.pattern': 'Узор', 'ctl.width': 'Нитей основы', 'ctl.repeat': 'Повторить цепь', 'ctl.times': '× {n}',
    'ctl.note': 'В пошаговом режиме каждое нажатие «Следующий шаг» выполняет одну часть цикла: поворот призмы, прижим карты, подъём ножей, бросок челнока, прибой бердом, опускание крючков.',
    'btn.run': 'Ткать', 'btn.one': 'Соткать одну карту', 'btn.reset': 'Срезать ткань',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'btn.edClear': 'Очистить', 'btn.edInvert': 'Инвертировать (0 ↔ 1)', 'btn.addCard': 'Добавить пустую карту',
    'stepmode.label': 'По шагам (одна часть цикла за нажатие)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'ed.hint': 'Щёлкайте или ведите мышью, чтобы рисовать. Синий = основа сверху = отверстие в карте. Нижний ряд 1 — это карта 1: ткань растёт вверх. Карты пробиваются автоматически.',
    'ed.info': 'Рядов (карт): {n} × нитей: {w}.',
    'res.design': 'Узор (программа)', 'res.cloth': 'Сотканная ткань',
    'res.cards': 'Карт в цепи', 'res.repeat': 'Повторов цепи', 'res.picks': 'Рядов в программе (прокидок утка)',
    'res.holesDeck': 'Отверстий в цепи', 'res.woven': 'Соткано рядов', 'res.holesRead': 'Отверстий прочитано иглами',
    'res.lifted': 'Поднято нитей основы',
    'res.note': 'Для сравнения: для знаменитого портрета Жаккара, вытканного из шёлка в 1839 году, понадобилось около 24 000 карт.',
    'deck.binary': 'Двоичный вид (0 / 1)', 'deck.info': 'Карт: {n}, отверстий: {h}; повтор × {r} = рядов: {tot}.',
    'deck.hint': 'Щёлкните по позиции на карте, чтобы пробить отверстие или заклеить его. ↑ ↓ перемещают карту в цепи, ⧉ копирует её, × удаляет. Любое изменение срезает сотканную ткань.',
    'deck.card': 'Карта {k}', 'deck.holeOn': 'Нить {c}: отверстие (1). Щёлкните, чтобы заклеить.', 'deck.holeOff': 'Нить {c}: нет отверстия (0). Щёлкните, чтобы пробить.',
    'deck.holes': 'отверстий: {h}', 'deck.up': 'Переместить карту выше в цепи (раньше)', 'deck.down': 'Переместить карту ниже в цепи (позже)',
    'deck.dup': 'Копировать карту', 'deck.rm': 'Удалить карту',
    'status.running': 'Ткём…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',
    'status.none': 'Ещё ничего не соткано. Нажмите «Ткать» или «Соткать одну карту».',
    'status.mismatch': '✗ Рядов ткани, не совпадающих с узором: {b}.',
    'status.partial': 'Соткано рядов: {n} из {tot}; пока каждый ряд совпадает со своей картой.',
    'status.stopped': 'Остановлено после {n} из {tot} рядов; сотканные ряды совпадают со своими картами.',
    'status.match': '✓ Ткань совпадает с узором: совпали все ряды ({n}); прочитано отверстий {h} = поднято нитей основы {h}.',
    'log.empty': 'Журнал пуст. Выберите узор и нажмите «Ткать».',
    'log.stopped': 'Остановлено пользователем; недотканная прокидка вынута.',

    'jq.pat.0': 'Полотняное переплетение (шахматка)', 'jq.pat.1': 'Саржа (диагональ)', 'jq.pat.2': 'Ромбы',
    'jq.pat.3': 'Полосы', 'jq.pat.4': 'Буква J', 'jq.pat.5': 'Сердце', 'jq.pat.6': 'Цветок',
    'jq.pat.7': 'Случайный', 'jq.pat.8': 'Свой узор',

    'jq.log.preset': 'Загружен узор «{pat}»: пробито карт — {n}.',
    'jq.log.clothCut': 'Программа изменилась: сотканная ткань срезана.',
    'jq.log.width': 'Станок заправлен на {w} нитей основы; карты пробиты заново.',
    'jq.log.repeat': 'Цепь замкнута в петлю и повторяется × {r}: рядов — {n}.',
    'jq.log.run': 'Ткём: карт в цепи — {n}, повтор × {r}; осталось рядов: {tot}.',
    'jq.log.card': 'Карта {k} (проход {p} из {r}): {bits} — отверстий: {h}.',
    'jq.log.turn': 'Призма поворачивается и подводит карту {k} к иглам.',
    'jq.log.press': 'Карта прижата к иглам. Игл, попавших в отверстие и прошедших насквозь: {h}; игл, отжатых назад (они сдвигают свои крючки с ножей): {b}.',
    'jq.log.lift': 'Ножи (грифф) поднимаются. Крючков, оставшихся на ножах и тянущих аркатные шнуры вверх: {h}. Подняты нити основы: {list}. Зев открыт.',
    'jq.log.throwLR': 'Челнок пролетает через зев слева направо и прокладывает уток.',
    'jq.log.throwRL': 'Челнок пролетает через зев справа налево и прокладывает уток.',
    'jq.log.beat': 'Бердо прибивает уток к ткани: соткан ряд {row} (основа сверху: {up}, уток сверху: {down}).',
    'jq.log.release': 'Ножи опускаются, крючки падают, зев закрывается; призма отходит назад.',
    'jq.log.reset': 'Сотканная ткань срезана; цепь снова начинается с карты 1.',
    'jq.log.done': 'Готово: соткано рядов — {tot}.',
    'jq.log.full': 'Вся программа уже соткана. Срежьте ткань или нажмите «Ткать», чтобы начать заново.',
    'jq.log.paint': 'Узор изменён: заново пробиты карты {list}.',
    'jq.log.clear': 'Узор очищен: все отверстия заклеены.',
    'jq.log.invert': 'Узор инвертирован: отверстия заклеены, пустые места пробиты.',
    'jq.log.punch': 'Карта {k}: пробито отверстие для нити {c}.',
    'jq.log.plug': 'Карта {k}: отверстие для нити {c} заклеено.',
    'jq.log.move': 'Карта {k} перемещена на место {j} в цепи.',
    'jq.log.dup': 'Карта {k} скопирована.',
    'jq.log.remove': 'Карта {k} удалена из цепи.',
    'jq.log.add': 'В конец цепи добавлена пустая карта {k}.',

    'jq.svg.card': 'Перфокарта', 'jq.svg.needles': 'Иглы', 'jq.svg.griffe': 'Ножи (грифф)',
    'jq.svg.hooks': 'Крючки', 'jq.svg.board': 'Рамная доска', 'jq.svg.cords': 'Аркатные шнуры',
    'jq.svg.warp': 'Основа, зев', 'jq.svg.fell': 'Ткань',
    'jq.svg.side': 'Вид сбоку', 'jq.svg.prism': 'Призма', 'jq.svg.needleBox': 'Иглы',
    'jq.svg.shed': 'зев открыт',
    'jq.svg.lg1': 'основа сверху', 'jq.svg.lg0': 'уток сверху', 'jq.svg.lgHole': 'отверстие = 1', 'jq.svg.lgNoHole': 'нет отверстия = 0',
    'jq.svg.cloth': 'Сотканная ткань: рядов {n}', 'jq.svg.rolled': 'намотано на товарный валик рядов: {n}',
    'jq.svg.waiting': 'Карт впереди: {n}', 'jq.svg.used': 'Карт пройдено: {n}',
    'jq.svg.info': 'Карта {k} из {n} · проход {p} из {r} · ряд {row} из {tot}',
    'jq.svg.infoNext': 'Следующая: карта {k} из {n} · проход {p} из {r}',
    'jq.svg.infoDone': 'Программа выполнена: соткано рядов {tot}',

    'hist.title': 'Жаккардовый ткацкий станок',
    'hist.caption': 'Жаккардовый ткацкий станок с цепью перфокарт, Национальный музей Шотландии',
    'hist.body':
      '<h3>Задача</h3>' +
      '<p>Узорный шёлк ткали на ручном станке с тягами. Кроме ткача, работал помощник, который для каждой прокидки утка вручную вытягивал нужные пучки шнуров: медленная, утомительная и чреватая ошибками работа. Идея хранить узор не в памяти ткача, а вне его появилась в Лионе — центре французского шёлкового производства.</p>' +
      '<h3>Предшественники</h3>' +
      '<ul>' +
      '<li><b>Базиль Бушон</b>, 1725: рулон перфорированной бумаги выбирал шнуры, которые нужно тянуть.</li>' +
      '<li><b>Жан-Батист Фалькон</b>, 1728: заменил бумагу цепью отдельных перфокарт, которую легко менять и чинить.</li>' +
      '<li><b>Жак де Вокансон</b>, 1740-е годы: построил автоматический станок с картами на цилиндре; в производстве он не прижился.</li>' +
      '</ul>' +
      '<h3>Жозеф Мари Жаккар</h3>' +
      '<p>Жозеф Мари Жаккар (1752–1834), сын лионского ткача, показал усовершенствованный станок на выставке в Париже в 1801 году, а к 1804–1805 годам соединил прежние идеи в надёжный механизм, который ставился сверху на обычный станок: цепь карт на поворотной призме, иглы и крючки и ножи (грифф), поднимающие выбранные нити основы. Теперь один ткач мог ткать любой узор, а чтобы сменить узор, достаточно было сменить карты. В 1806 году изобретение объявили общественным достоянием, а Жаккар получил пенсию и отчисления с каждой машины.</p>' +
      '<h3>Сопротивление и успех</h3>' +
      '<p>Многие ткачи шёлка боялись остаться без работы; станки ломали, угрожали и самому Жаккару. Но машина быстро распространилась во Франции, а затем по всей Европе, и жаккардовые машины до сих пор применяют для сложных тканей (теперь часто с электронным управлением вместо карт). Знаменитый образец — портрет Жаккара, вытканный из шёлка в 1839 году; для него понадобилось около 24 000 карт.</p>' +
      '<h3>От ткачества к вычислениям</h3>' +
      '<p>Станок не вычисляет: он лишь выполняет записанные команды, карту за картой. Но именно это и было новой идеей. Чарльз Бэббидж собирался программировать свою Аналитическую машину (1830-е годы) жаккардовыми картами, и у него был один из вытканных портретов Жаккара. Ада Лавлейс писала в 1843 году, что машина ткёт алгебраические узоры так же, как жаккардовый станок ткёт цветы и листья. Позже Герман Холлерит хранил на перфокартах данные переписи населения США 1890 года, а перфокарты использовались в компьютерах вплоть до 1970-х годов.</p>'
  }
});
