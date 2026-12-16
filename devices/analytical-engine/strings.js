/* Analytical Engine page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Analytical Engine — Models of Early Computing Devices',
    'dev.title': 'Babbage’s Analytical Engine',
    'dev.subtitle': 'A general-purpose computer on paper: Store, Mill and punched cards. Charles Babbage, designed 1834–1871, never completed',
    'hint.manual': 'Cards: <code>N Vn ← k</code> put a number into column Vn · <code>L Vn</code> load Vn into the mill (first to axis A, then to B) · <code>L′ Vn</code> load and zero Vn · <code>+ − × ÷</code> operate · <code>S Vn</code> store the result · <code>R Vn</code> store the remainder of ÷ · <code>P Vn</code> print · <code>B k</code> / <code>F k</code> go back / forward k cards if the run-up lever is set (the last result was negative) · <code>H</code> stop. Click a Store column to change its number (also while waiting in step mode).',
    'section.controls': 'Program', 'section.result': 'Result', 'section.log': 'Operation log',
    'section.store': 'Change a Store column by hand', 'section.cards': 'Program cards',
    'section.language': 'The card language of this model',
    'btn.run': 'Run the cards', 'btn.example': 'Example', 'btn.clear': 'Clear the engine', 'btn.setCol': 'Set',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next card ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one card per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'ae.setcol.hint': 'Choose a column (or click it in the picture) and type a whole number of up to 10 digits.',
    'res.prog': 'Program', 'res.printed': 'Printed by the engine', 'res.expected': 'Calculator check',
    'res.lever': 'Run-up lever', 'res.leverSet': 'set (negative)', 'res.leverOff': 'not set',
    'res.count': 'Cards read',
    'res.exp.overflow': 'more than 10 digits: overflow', 'res.exp.div0': 'division by zero is impossible',
    'status.match': '✓ The printed result agrees with the calculator.',
    'status.mismatch': '✗ The printed result differs from the calculator.',
    'status.edited': 'A Store column was changed by hand during the run, so the result may differ from the calculator.',
    'status.stopped': 'The run was stopped.',
    'status.running': 'Reading the cards…', 'status.waiting': 'Waiting: press “Next card”.', 'status.paused': 'Paused.',
    'status.agree.overflow': '✓ The calculator agrees: the answer needs more than 10 digits.',
    'status.agree.div0': '✓ The calculator agrees: division by zero is impossible.',
    'ae.stop.overflow': 'The engine stopped: a result needed more than 10 digits (overflow).',
    'ae.stop.div0': 'The engine stopped: division by zero.',
    'ae.stop.full': 'The engine stopped: both ingress axes were already full.',
    'ae.stop.need2': 'The engine stopped: the mill needs two numbers.',
    'ae.stop.loop': 'The engine stopped: too many cards read.',
    'err.int': 'Enter whole numbers from 0 to 9 999 999 999 (up to 10 digits).',
    'err.intNeg': 'Enter whole numbers of up to 10 digits (a minus sign is allowed).',
    'err.range': 'Enter a whole number from {lo} to {hi}.',
    'err.col': 'Enter a whole number of up to 10 digits (a minus sign is allowed).',
    'log.empty': 'The log is empty. Choose a program and press “Run the cards”.',
    'log.stopped': 'Stopped by the user.',
    'log.done': 'End of the cards.',

    'ae.prog.sumMul': 'Sum × number', 'ae.prog.squares': 'Sum of squares', 'ae.prog.divmod': 'Division',
    'ae.prog.fact': 'Factorial (loop)', 'ae.prog.gcd': 'Euclid’s GCD', 'ae.prog.table': 'Table of squares',
    'ae.desc.sumMul': 'Three number cards put a, b, c into the Store. The mill adds a + b, stores the sum in V4, then multiplies it by c.',
    'ae.desc.squares': 'The same column can be loaded twice: V1 × V1 gives a². L′ cards read V3 and V4 and set them back to zero, as in Babbage’s design.',
    'ae.desc.divmod': 'The ÷ card gives two results: the quotient on the egress axis E and the remainder on the second egress E′. Try b = 0.',
    'ae.desc.fact': 'A loop: multiply p by n, subtract 1 from n, and while 0 − n is negative (n > 0) the B card backs the chains to the start of the loop. 14! does not fit into 10 digits.',
    'ae.desc.gcd': 'Euclid’s algorithm with division: replace a by a mod b and b by b mod a, until one of them becomes 0. F cards jump to the printing card, the B card repeats the loop.',
    'ae.desc.table': 'Like the Difference Engine: each new square is made only by additions. k² + Δ gives the next square, Δ + 2 gives the next difference. n lines are printed.',
    'ae.in.sumMul.a': 'a', 'ae.in.sumMul.b': 'b', 'ae.in.sumMul.c': 'c',
    'ae.in.squares.a': 'a', 'ae.in.squares.b': 'b',
    'ae.in.divmod.a': 'a (dividend)', 'ae.in.divmod.b': 'b (divisor)',
    'ae.in.fact.n': 'n (0–99)',
    'ae.in.gcd.a': 'a', 'ae.in.gcd.b': 'b',
    'ae.in.table.n': 'how many squares, n (1–40)',
    'ae.title.sumMul': '({a} + {b}) × {c}', 'ae.title.squares': '{a}² + {b}²', 'ae.title.divmod': '{a} ÷ {b}: quotient and remainder',
    'ae.title.fact': '{n}!', 'ae.title.gcd': 'gcd({a}, {b})', 'ae.title.table': 'Squares 1², 2², …, {n}²',

    'ae.mean.N': 'put {x} into {v}',
    'ae.mean.L': 'load {v} into the mill',
    'ae.mean.Lz': 'load {v} into the mill and zero it',
    'ae.mean.S': 'store the result in {v}',
    'ae.mean.R': 'store the remainder in {v}',
    'ae.mean.P': 'print {v}',
    'ae.mean.op.+': 'add A + B', 'ae.mean.op.-': 'subtract A − B', 'ae.mean.op.*': 'multiply A × B',
    'ae.mean.op./': 'divide A ÷ B (quotient and remainder)',
    'ae.mean.B': 'if the lever is set: back {k} cards, to #{to}',
    'ae.mean.F': 'if the lever is set: skip {k} cards, to #{to}',
    'ae.mean.H': 'stop the engine',

    'ae.log.N': '#{n} Number card: {x} goes into column {v}.',
    'ae.log.L': '#{n} L {v}: {x} goes from the Store to ingress axis {ax}.',
    'ae.log.Lz': '#{n} L′ {v}: {x} goes to ingress axis {ax}; column {v} is set to zero.',
    'ae.log.op': '#{n} Operation card {s}: {a} {s} {b} = {e} on the egress axis.',
    'ae.log.div': '#{n} Operation card ÷: {a} ÷ {b} = {q}, remainder {r} (egress axes E and E′).',
    'ae.log.leverSet': 'The result is negative: the run-up lever is set.',
    'ae.log.S': '#{n} S {v}: the result {x} goes from the egress axis to {v}.',
    'ae.log.R': '#{n} R {v}: the remainder {x} goes to {v}.',
    'ae.log.P': '#{n} P {v}: the printer prints {x}.',
    'ae.log.Bgo': '#{n} B {k}: the lever is set, so the chains go back {k} cards, to card #{to}.',
    'ae.log.Bno': '#{n} B {k}: the lever is not set, go on.',
    'ae.log.Fgo': '#{n} F {k}: the lever is set, so {k} cards are skipped, to card #{to}.',
    'ae.log.Fno': '#{n} F {k}: the lever is not set, go on.',
    'ae.log.H': '#{n} H: the engine stops.',
    'ae.log.edit': 'Column {v} set by hand to {x}.',
    'ae.log.clear': 'The engine is cleared: all columns, the mill axes and the printer.',
    'ae.err.overflow': '#{n} Overflow: the result needs more than 10 digits. The engine stops.',
    'ae.err.div0': '#{n} Division by zero. The engine stops.',
    'ae.err.full': '#{n} Both ingress axes are already full. The engine stops.',
    'ae.err.need2': '#{n} The mill needs two numbers on the ingress axes. The engine stops.',
    'ae.err.loop': 'More than {max} cards read: the program seems to run forever. The engine stops.',

    'ae.svg.store': 'STORE', 'ae.svg.mill': 'MILL', 'ae.svg.printer': 'PRINTER',
    'ae.svg.ingress': 'ingress', 'ae.svg.egress': 'egress',
    'ae.svg.operation': 'operation', 'ae.svg.lever': 'run-up lever',
    'ae.svg.leverSet': 'SET', 'ae.svg.leverOff': 'not set',
    'ae.svg.reader': 'card reader',
    'ae.svg.chainOp': 'Operation cards', 'ae.svg.chainVar': 'Variable cards', 'ae.svg.chainNum': 'Number cards',
    'ae.svg.pick': 'Column {v}: click to change its number',
    'ae.svg.end': 'end of the program',

    'ae.lang.body':
      '<table><thead><tr><th>Card</th><th>Chain</th><th>What it does</th></tr></thead><tbody>' +
      '<tr><td><code>N Vn ← k</code></td><td>number</td><td>Puts the constant k into Store column Vn.</td></tr>' +
      '<tr><td><code>L Vn</code></td><td>variable</td><td>Loads the number of Vn into the mill: the first L after an operation goes to ingress axis A, the second to axis B. Vn keeps its number.</td></tr>' +
      '<tr><td><code>L′ Vn</code></td><td>variable</td><td>The same, but column Vn is set to zero after reading (Babbage’s design normally cleared a column when it was read).</td></tr>' +
      '<tr><td><code>+ − × ÷</code></td><td>operation</td><td>The mill works on A and B and puts the result on the egress axis E; ÷ gives the quotient on E and the remainder on E′. A and B are cleared. The run-up lever is set if the result is negative, otherwise it is released.</td></tr>' +
      '<tr><td><code>S Vn</code> / <code>R Vn</code></td><td>variable</td><td>Stores E (the result) / E′ (the remainder) in column Vn.</td></tr>' +
      '<tr><td><code>P Vn</code></td><td>variable</td><td>Prints the number of Vn.</td></tr>' +
      '<tr><td><code>B k</code> / <code>F k</code></td><td>operation</td><td>Only if the run-up lever is set: back the cards by k (the next card is k cards before this one) / skip the next k cards. This makes loops and conditions.</td></tr>' +
      '<tr><td><code>H</code></td><td>operation</td><td>Stops the engine.</td></tr>' +
      '</tbody></table>' +
      '<p>Numbers are whole, with a sign and up to 10 digits (Babbage planned 40 digits). A result that does not fit stops the engine. In Babbage’s real design the run-up lever also reacted to an overflow, and the card language was richer: this is a simplified teaching version.</p>',

    'hist.title': 'Babbage’s Analytical Engine',
    'hist.caption': 'Trial model of a part of the Analytical Engine, built by Babbage (Science Museum, London)',
    'hist.body':
      '<h3>From the Difference Engine to a universal machine</h3>' +
      '<p>Charles Babbage (1791–1871), an English mathematician, first designed the Difference Engine, a machine that calculated mathematical tables only by additions. From 1834 he worked on a much more ambitious idea, the Analytical Engine: a machine that could carry out any sequence of arithmetic operations given to it from outside. He went on improving the design until his death in 1871, but the engine was never built.</p>' +
      '<h3>Store, Mill and cards</h3>' +
      '<ul>' +
      '<li>The <b>Store</b> held numbers on columns of figure wheels: this is the memory. In the later plans it was to hold 1,000 numbers of 40 decimal digits.</li>' +
      '<li>The <b>Mill</b> did the arithmetic: this is the processor. Numbers came into it from the Store and the results went back.</li>' +
      '<li>The program was given on <b>punched cards</b>, an idea borrowed from the Jacquard loom, where chains of cards controlled the pattern woven. Operation cards said what to do, variable cards said which columns of the Store to use, number cards brought constants.</li>' +
      '<li>The engine could make decisions: depending on a result (for example, whether it became negative) it could move the cards back or forward. This gives <b>loops and conditional jumps</b>, the key features of a general-purpose computer.</li>' +
      '</ul>' +
      '<h3>Ada Lovelace</h3>' +
      '<p>In 1840 Babbage explained the engine in Turin. The Italian engineer Luigi Menabrea described it in an article in French (1842). In 1843 Ada Lovelace translated the article into English and added her own Notes, longer than the article itself. Note G gives a detailed plan for computing Bernoulli numbers on the engine; it is often called the first published computer program. Lovelace also saw that the engine could work not only with numbers but with any symbols, for example to compose music.</p>' +
      '<h3>What was built</h3>' +
      '<p>At Babbage’s death only a small trial model of a part of the Mill and the printing mechanism existed; it is now in the Science Museum in London. His son Henry Prevost Babbage later built a part of the Mill (about 1910). A hundred years after Babbage, Howard Aiken, who designed the Harvard Mark I (1944), studied Babbage’s work and saw him as a forerunner.</p>'
  },
  ru: {
    'dev.pageTitle': 'Аналитическая машина — модели ранних вычислительных устройств',
    'dev.title': 'Аналитическая машина Бэббиджа',
    'dev.subtitle': 'Универсальный компьютер на бумаге: склад, мельница и перфокарты. Чарльз Бэббидж, проект 1834–1871, не достроена',
    'hint.manual': 'Карты: <code>N Vn ← k</code> записать число в столбец Vn · <code>L Vn</code> подать Vn в мельницу (сначала на ось A, затем на B) · <code>L′ Vn</code> подать и обнулить Vn · <code>+ − × ÷</code> действие · <code>S Vn</code> записать результат · <code>R Vn</code> записать остаток деления · <code>P Vn</code> напечатать · <code>B k</code> / <code>F k</code> вернуться / перескочить на k карт, если поднят рычаг переноса (последний результат отрицательный) · <code>H</code> стоп. Щёлкните по столбцу склада, чтобы изменить его число (и во время ожидания в пошаговом режиме).',
    'section.controls': 'Программа', 'section.result': 'Результат', 'section.log': 'Журнал операций',
    'section.store': 'Изменить столбец склада вручную', 'section.cards': 'Карты программы',
    'section.language': 'Язык карт в этой модели',
    'btn.run': 'Пустить карты', 'btn.example': 'Пример', 'btn.clear': 'Обнулить машину', 'btn.setCol': 'Записать',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующая карта ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'По шагам (одна карта за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'ae.setcol.hint': 'Выберите столбец (или щёлкните по нему на рисунке) и введите целое число до 10 цифр.',
    'res.prog': 'Программа', 'res.printed': 'Напечатала машина', 'res.expected': 'Проверка калькулятором',
    'res.lever': 'Рычаг переноса', 'res.leverSet': 'поднят (минус)', 'res.leverOff': 'не поднят',
    'res.count': 'Прочитано карт',
    'res.exp.overflow': 'больше 10 цифр: переполнение', 'res.exp.div0': 'делить на ноль нельзя',
    'status.match': '✓ Напечатанный результат совпал с калькулятором.',
    'status.mismatch': '✗ Напечатанный результат отличается от калькулятора.',
    'status.edited': 'Во время работы столбец склада меняли вручную, поэтому результат может отличаться от калькулятора.',
    'status.stopped': 'Работа остановлена.',
    'status.running': 'Читаю карты…', 'status.waiting': 'Ожидание: нажмите «Следующая карта».', 'status.paused': 'Пауза.',
    'status.agree.overflow': '✓ Калькулятор согласен: в ответе больше 10 цифр.',
    'status.agree.div0': '✓ Калькулятор согласен: делить на ноль нельзя.',
    'ae.stop.overflow': 'Машина остановилась: результату не хватило 10 разрядов (переполнение).',
    'ae.stop.div0': 'Машина остановилась: деление на ноль.',
    'ae.stop.full': 'Машина остановилась: обе входные оси уже заняты.',
    'ae.stop.need2': 'Машина остановилась: мельнице нужны два числа.',
    'ae.stop.loop': 'Машина остановилась: прочитано слишком много карт.',
    'err.int': 'Введите целые числа от 0 до 9 999 999 999 (до 10 цифр).',
    'err.intNeg': 'Введите целые числа до 10 цифр (можно со знаком минус).',
    'err.range': 'Введите целое число от {lo} до {hi}.',
    'err.col': 'Введите целое число до 10 цифр (можно со знаком минус).',
    'log.empty': 'Журнал пуст. Выберите программу и нажмите «Пустить карты».',
    'log.stopped': 'Остановлено пользователем.',
    'log.done': 'Карты закончились.',

    'ae.prog.sumMul': 'Сумма × число', 'ae.prog.squares': 'Сумма квадратов', 'ae.prog.divmod': 'Деление',
    'ae.prog.fact': 'Факториал (цикл)', 'ae.prog.gcd': 'НОД Евклида', 'ae.prog.table': 'Таблица квадратов',
    'ae.desc.sumMul': 'Три карты чисел записывают a, b, c в склад. Мельница складывает a + b, записывает сумму в V4, затем умножает её на c.',
    'ae.desc.squares': 'Один столбец можно подать дважды: V1 × V1 даёт a². Карты L′ читают V3 и V4 и снова обнуляют их, как в проекте Бэббиджа.',
    'ae.desc.divmod': 'Карта ÷ даёт два результата: частное на выходной оси E и остаток на второй выходной оси E′. Попробуйте b = 0.',
    'ae.desc.fact': 'Цикл: умножаем p на n, вычитаем из n единицу, и пока 0 − n отрицательно (n > 0), карта B возвращает цепи к началу цикла. 14! не помещается в 10 разрядов.',
    'ae.desc.gcd': 'Алгоритм Евклида с делением: заменяем a на остаток a mod b, а b — на b mod a, пока одно из чисел не станет 0. Карты F переходят к печати, карта B повторяет цикл.',
    'ae.desc.table': 'Как в разностной машине: каждый новый квадрат получается только сложениями. k² + Δ даёт следующий квадрат, Δ + 2 — следующую разность. Печатается n строк.',
    'ae.in.sumMul.a': 'a', 'ae.in.sumMul.b': 'b', 'ae.in.sumMul.c': 'c',
    'ae.in.squares.a': 'a', 'ae.in.squares.b': 'b',
    'ae.in.divmod.a': 'a (делимое)', 'ae.in.divmod.b': 'b (делитель)',
    'ae.in.fact.n': 'n (0–99)',
    'ae.in.gcd.a': 'a', 'ae.in.gcd.b': 'b',
    'ae.in.table.n': 'сколько квадратов, n (1–40)',
    'ae.title.sumMul': '({a} + {b}) × {c}', 'ae.title.squares': '{a}² + {b}²', 'ae.title.divmod': '{a} ÷ {b}: частное и остаток',
    'ae.title.fact': '{n}!', 'ae.title.gcd': 'НОД({a}, {b})', 'ae.title.table': 'Квадраты 1², 2², …, {n}²',

    'ae.mean.N': 'записать {x} в {v}',
    'ae.mean.L': 'подать {v} в мельницу',
    'ae.mean.Lz': 'подать {v} в мельницу и обнулить',
    'ae.mean.S': 'записать результат в {v}',
    'ae.mean.R': 'записать остаток в {v}',
    'ae.mean.P': 'напечатать {v}',
    'ae.mean.op.+': 'сложить A + B', 'ae.mean.op.-': 'вычесть A − B', 'ae.mean.op.*': 'умножить A × B',
    'ae.mean.op./': 'разделить A ÷ B (частное и остаток)',
    'ae.mean.B': 'если рычаг поднят: назад на {k} карт, к №{to}',
    'ae.mean.F': 'если рычаг поднят: пропустить {k} карт, к №{to}',
    'ae.mean.H': 'остановить машину',

    'ae.log.N': '№{n} Карта числа: {x} записывается в столбец {v}.',
    'ae.log.L': '№{n} L {v}: {x} идёт со склада на входную ось {ax}.',
    'ae.log.Lz': '№{n} L′ {v}: {x} идёт на входную ось {ax}; столбец {v} обнуляется.',
    'ae.log.op': '№{n} Карта действия {s}: {a} {s} {b} = {e} на выходной оси.',
    'ae.log.div': '№{n} Карта действия ÷: {a} ÷ {b} = {q}, остаток {r} (выходные оси E и E′).',
    'ae.log.leverSet': 'Результат отрицательный: рычаг переноса поднят.',
    'ae.log.S': '№{n} S {v}: результат {x} идёт с выходной оси в {v}.',
    'ae.log.R': '№{n} R {v}: остаток {x} идёт в {v}.',
    'ae.log.P': '№{n} P {v}: печатается {x}.',
    'ae.log.Bgo': '№{n} B {k}: рычаг поднят, цепи карт возвращаются на {k} карт назад, к карте №{to}.',
    'ae.log.Bno': '№{n} B {k}: рычаг не поднят, идём дальше.',
    'ae.log.Fgo': '№{n} F {k}: рычаг поднят, {k} карт пропускаются, переход к карте №{to}.',
    'ae.log.Fno': '№{n} F {k}: рычаг не поднят, идём дальше.',
    'ae.log.H': '№{n} H: машина останавливается.',
    'ae.log.edit': 'Столбец {v} вручную установлен в {x}.',
    'ae.log.clear': 'Машина обнулена: все столбцы, оси мельницы и печать.',
    'ae.err.overflow': '№{n} Переполнение: результату нужно больше 10 разрядов. Машина останавливается.',
    'ae.err.div0': '№{n} Деление на ноль. Машина останавливается.',
    'ae.err.full': '№{n} Обе входные оси уже заняты. Машина останавливается.',
    'ae.err.need2': '№{n} Мельнице нужны два числа на входных осях. Машина останавливается.',
    'ae.err.loop': 'Прочитано больше {max} карт: похоже, программа не кончается. Машина останавливается.',

    'ae.svg.store': 'СКЛАД', 'ae.svg.mill': 'МЕЛЬНИЦА', 'ae.svg.printer': 'ПЕЧАТЬ',
    'ae.svg.ingress': 'вход', 'ae.svg.egress': 'выход',
    'ae.svg.operation': 'действие', 'ae.svg.lever': 'рычаг переноса',
    'ae.svg.leverSet': 'ПОДНЯТ', 'ae.svg.leverOff': 'не поднят',
    'ae.svg.reader': 'читающее устройство',
    'ae.svg.chainOp': 'Карты действий', 'ae.svg.chainVar': 'Карты переменных', 'ae.svg.chainNum': 'Карты чисел',
    'ae.svg.pick': 'Столбец {v}: щёлкните, чтобы изменить число',
    'ae.svg.end': 'конец программы',

    'ae.lang.body':
      '<table><thead><tr><th>Карта</th><th>Цепь</th><th>Что делает</th></tr></thead><tbody>' +
      '<tr><td><code>N Vn ← k</code></td><td>чисел</td><td>Записывает постоянную k в столбец склада Vn.</td></tr>' +
      '<tr><td><code>L Vn</code></td><td>переменных</td><td>Подаёт число из Vn в мельницу: первая карта L после действия — на входную ось A, вторая — на ось B. Число в Vn сохраняется.</td></tr>' +
      '<tr><td><code>L′ Vn</code></td><td>переменных</td><td>То же, но после чтения столбец Vn обнуляется (в проекте Бэббиджа столбец при чтении обычно обнулялся).</td></tr>' +
      '<tr><td><code>+ − × ÷</code></td><td>действий</td><td>Мельница работает с A и B и выдаёт результат на выходную ось E; ÷ даёт частное на E и остаток на E′. A и B очищаются. Рычаг переноса поднимается, если результат отрицательный, иначе опускается.</td></tr>' +
      '<tr><td><code>S Vn</code> / <code>R Vn</code></td><td>переменных</td><td>Записывает E (результат) / E′ (остаток) в столбец Vn.</td></tr>' +
      '<tr><td><code>P Vn</code></td><td>переменных</td><td>Печатает число из Vn.</td></tr>' +
      '<tr><td><code>B k</code> / <code>F k</code></td><td>действий</td><td>Только если рычаг переноса поднят: вернуть карты на k назад (следующей будет карта на k раньше этой) / пропустить следующие k карт. Так получаются циклы и условия.</td></tr>' +
      '<tr><td><code>H</code></td><td>действий</td><td>Останавливает машину.</td></tr>' +
      '</tbody></table>' +
      '<p>Числа целые, со знаком, до 10 цифр (Бэббидж планировал 40 цифр). Если результат не помещается, машина останавливается. В настоящем проекте Бэббиджа рычаг переноса срабатывал и при переполнении, а язык карт был богаче: здесь упрощённая учебная версия.</p>',

    'hist.title': 'Аналитическая машина Бэббиджа',
    'hist.caption': 'Пробная модель части Аналитической машины, построенная Бэббиджем (Музей науки, Лондон)',
    'hist.body':
      '<h3>От разностной машины к универсальной</h3>' +
      '<p>Английский математик Чарльз Бэббидж (1791–1871) сначала спроектировал разностную машину, которая вычисляла математические таблицы одними сложениями. С 1834 года он работал над гораздо более смелой идеей — Аналитической машиной, способной выполнять любую последовательность арифметических действий, заданную извне. Он улучшал проект до своей смерти в 1871 году, но машина так и не была построена.</p>' +
      '<h3>Склад, мельница и карты</h3>' +
      '<ul>' +
      '<li><b>Склад</b> (store) хранил числа на столбцах цифровых колёс — это память. По поздним планам в нём должно было помещаться 1000 чисел по 40 десятичных разрядов.</li>' +
      '<li><b>Мельница</b> (mill) выполняла арифметику — это процессор. Числа поступали в неё со склада, а результаты возвращались обратно.</li>' +
      '<li>Программа задавалась <b>перфокартами</b> — идея взята у ткацкого станка Жаккара, где цепи карт управляли узором ткани. Карты действий говорили, что делать, карты переменных — какие столбцы склада использовать, карты чисел вводили постоянные.</li>' +
      '<li>Машина могла принимать решения: в зависимости от результата (например, стал ли он отрицательным) она могла вернуть карты назад или перескочить вперёд. Так получаются <b>циклы и условные переходы</b> — главные черты универсального компьютера.</li>' +
      '</ul>' +
      '<h3>Ада Лавлейс</h3>' +
      '<p>В 1840 году Бэббидж рассказал о машине в Турине. Итальянский инженер Луиджи Менабреа описал её в статье на французском языке (1842). В 1843 году Ада Лавлейс перевела статью на английский и добавила свои Примечания, которые оказались длиннее самой статьи. В Примечании G подробно расписано вычисление чисел Бернулли на машине; его часто называют первой опубликованной компьютерной программой. Лавлейс также поняла, что машина может работать не только с числами, но и с любыми символами — например, сочинять музыку.</p>' +
      '<h3>Что было построено</h3>' +
      '<p>После смерти Бэббиджа осталась лишь небольшая пробная модель части мельницы и печатающего механизма; сейчас она в Музее науки в Лондоне. Его сын Генри Прево Бэббидж позже построил часть мельницы (около 1910 года). Через сто лет после Бэббиджа Говард Эйкен, создатель Harvard Mark I (1944), изучал работы Бэббиджа и считал его своим предшественником.</p>'
  }
});
