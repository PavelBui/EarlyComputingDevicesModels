/* Turing machine page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Turing machine — Models of Early Computing Devices',
    'dev.title': 'Turing machine',
    'dev.subtitle': 'Alan Turing’s “automatic machine” (a-machine), 1936: a thought experiment that defines what can be computed',
    'hint.manual': 'Try it by hand: click a tape cell to change its symbol, move the head with ◀ ▶, press “Step” to make one step of the program. The table of rules can be edited below.',
    'section.controls': 'Program', 'section.table': 'Transition table', 'section.result': 'Machine state and result', 'section.log': 'Operation log',

    'tu.prog.inc': 'Binary +1', 'tu.prog.add': 'Unary addition', 'tu.prog.parity': 'Parity', 'tu.prog.copy': 'Copy', 'tu.prog.bb': 'Busy beaver',
    'tu.hint.inc': 'Adds 1 to a binary number. q0 runs right to the end of the number. q1 goes back to the left: every 1 becomes 0 (the carry moves on) until a 0 or a blank becomes 1. q2 returns the head to the start and halts.',
    'tu.hint.add': 'A number n is written as n ones, so 111+11 means 3 + 2. q0 runs right and replaces “+” with 1, q1 runs to the end, q2 erases the last 1, q3 returns to the start. Result: 11111 = 5.',
    'tu.hint.parity': 'Is the number of 1s even or odd? The machine needs no counter: the state itself is the memory. q0 means “even so far”, q1 “odd so far”; every 1 switches the state. At the end it writes E (even) or O (odd) and halts.',
    'tu.hint.copy': 'Copies a unary number: 111 → 111□111. q0 marks the next 1 with X; q1 and q2 run right and add a 1 at the end of the copy; q3 and q4 come back to the X. When q0 meets the gap, all ones are copied and q5 turns the X’s back into 1s.',
    'tu.hint.bb': 'Busy beaver (T. Radó, 1962): which halting machine with 3 states and symbols □ (= 0) and 1 leaves the most 1s on a blank tape? The maximum is six (Lin and Radó, 1965). This machine writes them in 14 steps.',
    'tu.in.inc': 'Input: a binary number (0 and 1, up to 32 digits; empty = 0)',
    'tu.in.add': 'Input: two unary numbers, e.g. 111+11 (up to 20 ones each)',
    'tu.in.parity': 'Input: a binary string (0 and 1, up to 32; may be empty)',
    'tu.in.copy': 'Input: a unary number (only 1s, up to 12; may be empty)',
    'tu.in.bb': 'Input: normally an empty (blank) tape; _ = blank, 1',

    'btn.run': 'Run', 'btn.step': 'Step', 'btn.reset': 'Reset tape', 'btn.example': 'Example input',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'btn.edit': 'Edit table', 'btn.restore': 'Restore built-in table', 'btn.apply': 'Apply', 'btn.cancel': 'Cancel',
    'btn.addState': '+ State', 'btn.delState': '− Last state',
    'stepmode.label': 'Step by step (one machine step per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',

    'res.state': 'State', 'res.steps': 'Steps', 'res.read': 'Under the head',
    'res.tape': 'Tape (written part)', 'res.expected': 'Expected result (computed in JavaScript)',
    'res.empty': '(blank tape)',
    'res.exp.inc': '{t}  ({a} + 1 = {b})',
    'res.exp.add': '{t}  ({a} + {b} = {c})',
    'res.exp.parity': '{t}  (number of 1s: {k}, {w})',
    'res.even': 'even', 'res.odd': 'odd',
    'res.exp.copy': '{t}  ({n} copied)',
    'res.exp.bb': '{t}: 6 ones after {s} steps',
    'res.exp.bbNone': '— (the busy beaver is checked on a blank tape only)',
    'res.exp.edited': '— (the table was edited: no built-in check)',

    'status.match': '✓ HALT (steps: {n}). The tape matches the expected result.',
    'status.mismatch': '✗ HALT, but the tape differs from the expected result.',
    'status.haltManual': 'HALT. The tape or the head was changed by hand, so there is no check.',
    'status.haltNoCheck': 'HALT. There is no built-in check for this table or input.',
    'status.stuck': 'The machine is stuck: there is no rule for state {q} and symbol {s}.',
    'status.limit': '⚠ {n} steps and still no HALT. The machine may never halt. No program can decide this for every machine (the halting problem).',
    'status.stopped': 'The run was stopped.',
    'status.ready': 'Ready: press “Run”, or “Step” for one step.',
    'status.midway': 'The machine has not halted yet: press “Step” or “Run”.',
    'status.running': 'Running…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',

    'err.input.inc': 'Enter a binary number: only 0 and 1, up to 32 digits.',
    'err.input.add': 'Enter two groups of ones separated by “+”, e.g. 111+11 (up to 20 ones each).',
    'err.input.parity': 'Enter only 0 and 1, up to 32 symbols.',
    'err.input.copy': 'Enter only 1s, up to 12.',
    'err.input.bb': 'Use only _ (blank) and 1, up to 20 symbols.',
    'err.name.empty': 'State {i}: the name is empty.',
    'err.name.bad': 'State “{q}”: a name has 1–6 characters, no spaces, and cannot be HALT.',
    'err.name.dup': 'The name “{q}” is used twice.',
    'err.partial': 'State {q}, symbol {s}: choose all three (write, move, next state) or leave all three as —.',

    'log.empty': 'The log is empty. Press “Run” or “Step”, or work the tape by hand.',
    'log.stopped': 'Stopped by the user.',
    'tu.log.title.inc': 'Binary +1, input {i}',
    'tu.log.title.add': 'Unary addition, input {i}',
    'tu.log.title.parity': 'Parity, input {i}',
    'tu.log.title.copy': 'Copy, input {i}',
    'tu.log.title.bb': 'Busy beaver, input {i}',
    'tu.log.editedRun': 'The table was edited by hand.',
    'tu.log.step': 'Step {n}: state {q}, reads {r} → writes {w}, moves {m}, new state {q2}.',
    'tu.log.stepHalt': 'Step {n}: state {q}, reads {r} → writes {w}, moves {m}, HALT.',
    'tu.move.0': 'left', 'tu.move.1': 'right',
    'tu.log.more': 'Further steps are not logged (the first {n} are shown).',
    'tu.log.halt': 'HALT. Steps: {n}. Tape: {t}.',
    'tu.log.stuck': 'No rule for state {q} and symbol {s}: the machine stops.',
    'tu.log.limit': 'Step limit ({n}) reached: the run was stopped. The machine may never halt.',
    'tu.log.reset': 'Tape reset: input {i}, head on cell 0, state {q}.',
    'tu.log.cell': 'Cell {p} set to {s} by hand.',
    'tu.log.move': 'Head moved by hand to cell {p}.',
    'tu.log.applied': 'New transition table applied ({k} states). Tape reset.',
    'tu.log.noHalt': 'Warning: no rule leads to HALT, so this machine can never halt.',
    'tu.log.restored': 'Built-in table restored.',
    'tu.log.halted': 'The machine has already halted. Press “Reset tape” to start again.',

    'tu.halt': 'HALT',
    'tu.th.state': 'State', 'tu.th.read': 'reads {s}',
    'tu.start': 'start',
    'tu.legend': 'Each cell: symbol to write, move (L = left, R = right), next state. The first state is the start state. — = no rule (the machine would stop). □ = blank.',

    'tu.svg.head': 'READ / WRITE HEAD',
    'tu.svg.tape': 'Tape: endless in both directions',
    'tu.svg.steps': 'steps',
    'tu.svg.halt': 'HALT',
    'tu.svg.read': 'reads {s}',
    'tu.svg.pos': 'Head over cell {p}',
    'tu.svg.left': 'Move the head one cell left',
    'tu.svg.right': 'Move the head one cell right',

    'hist.title': 'Alan Turing and his machine',
    'hist.caption': 'A physical model of a Turing machine built by Mike Davey',
    'hist.body':
      '<h3>A machine on paper</h3>' +
      '<p>Alan Mathison Turing (1912–1954) was a British mathematician. In 1936 he wrote the paper “On Computable Numbers, with an Application to the Entscheidungsproblem” (published 1936–37). In it he described an “automatic machine”, or <b>a-machine</b>; the American logician Alonzo Church soon called it a “Turing machine”.</p>' +
      '<p>It was a <b>thought experiment</b>, not a device that was built. Turing imagined an idealised human “computer” (in 1936 this word meant a person who calculates) working with pencil and paper. The paper becomes a tape of squares, each holding one symbol; the person’s “state of mind” becomes one of a finite number of states. In every step the machine reads one square, writes a symbol, moves one square left or right and changes its state, exactly as the transition table says. Nothing more is needed.</p>' +
      '<p>Physical models, like the one by Mike Davey in the picture, are <b>modern illustrations</b>. Turing never built his machine, and nobody needed to: it is a mathematical definition.</p>' +
      '<h3>Big ideas from one paper</h3>' +
      '<ul>' +
      '<li><b>The universal machine.</b> Turing showed that one machine can imitate any other machine if the table of that machine is written on its tape. This is the idea of the stored program: a single computer runs any program it is given.</li>' +
      '<li><b>Limits of computation.</b> He proved that no machine can decide, for every machine, whether it will ever do a certain thing (in his paper: ever print a given symbol). Today this is stated as: the <b>halting problem</b> is undecidable. From this he showed that Hilbert’s Entscheidungsproblem has no solution; Church reached the same answer independently in 1936.</li>' +
      '<li><b>The Church–Turing thesis.</b> Everything that can be computed by a step-by-step method can be computed by a Turing machine. It is a thesis, not a theorem, but every model of computation found since then has turned out to be equivalent or weaker.</li>' +
      '</ul>' +
      '<h3>Later life</h3>' +
      '<p>During the Second World War Turing worked at Bletchley Park on breaking the German Enigma cipher; he designed the electromechanical Bombe, which built on the Polish “bomba”. After the war he designed the ACE computer at the National Physical Laboratory (1945–46) and then worked at the University of Manchester, where he wrote programs for the Manchester computers. In 1950 he proposed the “imitation game”, now called the Turing test.</p>' +
      '<p>Since 1966 the Association for Computing Machinery (ACM) has given the <b>Turing Award</b>, often called the Nobel Prize of computing.</p>'
  },
  ru: {
    'dev.pageTitle': 'Машина Тьюринга — модели ранних вычислительных устройств',
    'dev.title': 'Машина Тьюринга',
    'dev.subtitle': '«Автоматическая машина» (a-machine) Алана Тьюринга, 1936: мысленный эксперимент, определяющий, что вообще можно вычислить',
    'hint.manual': 'Попробуйте вручную: щёлкните по клетке ленты, чтобы сменить символ, двигайте головку кнопками ◀ ▶, нажмите «Шаг», чтобы выполнить один шаг программы. Таблицу правил можно редактировать ниже.',
    'section.controls': 'Программа', 'section.table': 'Таблица переходов', 'section.result': 'Состояние машины и результат', 'section.log': 'Журнал операций',

    'tu.prog.inc': 'Двоичное +1', 'tu.prog.add': 'Унарное сложение', 'tu.prog.parity': 'Чётность', 'tu.prog.copy': 'Копирование', 'tu.prog.bb': 'Усердный бобёр',
    'tu.hint.inc': 'Прибавляет 1 к двоичному числу. q0 бежит вправо до конца числа. q1 идёт обратно влево: каждая 1 становится 0 (перенос идёт дальше), пока 0 или пустая клетка не станет 1. q2 возвращает головку к началу и останавливает машину.',
    'tu.hint.add': 'Число n записано n единицами, поэтому 111+11 означает 3 + 2. q0 бежит вправо и заменяет «+» на 1, q1 доходит до конца, q2 стирает последнюю 1, q3 возвращается к началу. Результат: 11111 = 5.',
    'tu.hint.parity': 'Чётно или нечётно число единиц? Счётчик не нужен: память — это само состояние. q0 значит «пока чётно», q1 — «пока нечётно»; каждая 1 переключает состояние. В конце машина пишет E (чётно) или O (нечётно) и останавливается.',
    'tu.hint.copy': 'Копирует унарное число: 111 → 111□111. q0 помечает очередную 1 знаком X; q1 и q2 бегут вправо и дописывают 1 в конец копии; q3 и q4 возвращаются к X. Когда q0 встречает промежуток, все единицы скопированы, и q5 превращает X обратно в 1.',
    'tu.hint.bb': 'Усердный бобёр (Т. Радо, 1962): какая останавливающаяся машина с 3 состояниями и символами □ (= 0) и 1 оставит на пустой ленте больше всего единиц? Максимум — шесть (Лин и Радо, 1965). Эта машина пишет их за 14 шагов.',
    'tu.in.inc': 'Вход: двоичное число (0 и 1, до 32 цифр; пусто = 0)',
    'tu.in.add': 'Вход: два унарных числа, например 111+11 (до 20 единиц каждое)',
    'tu.in.parity': 'Вход: двоичная строка (0 и 1, до 32; может быть пустой)',
    'tu.in.copy': 'Вход: унарное число (только 1, до 12; может быть пустым)',
    'tu.in.bb': 'Вход: обычно пустая лента; _ = пусто, 1',

    'btn.run': 'Запуск', 'btn.step': 'Шаг', 'btn.reset': 'Сбросить ленту', 'btn.example': 'Пример входа',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'btn.edit': 'Редактировать таблицу', 'btn.restore': 'Вернуть исходную таблицу', 'btn.apply': 'Применить', 'btn.cancel': 'Отмена',
    'btn.addState': '+ Состояние', 'btn.delState': '− Последнее состояние',
    'stepmode.label': 'По шагам (один шаг машины за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',

    'res.state': 'Состояние', 'res.steps': 'Шагов', 'res.read': 'Под головкой',
    'res.tape': 'Лента (записанная часть)', 'res.expected': 'Ожидаемый результат (вычислен на JavaScript)',
    'res.empty': '(пустая лента)',
    'res.exp.inc': '{t}  ({a} + 1 = {b})',
    'res.exp.add': '{t}  ({a} + {b} = {c})',
    'res.exp.parity': '{t}  (единиц: {k}, {w})',
    'res.even': 'чётно', 'res.odd': 'нечётно',
    'res.exp.copy': '{t}  ({n} скопировано)',
    'res.exp.bb': '{t}: 6 единиц за {s} шагов',
    'res.exp.bbNone': '— (усердного бобра проверяем только на пустой ленте)',
    'res.exp.edited': '— (таблица изменена: встроенной проверки нет)',

    'status.match': '✓ СТОП (шагов: {n}). Лента совпадает с ожидаемым результатом.',
    'status.mismatch': '✗ СТОП, но лента отличается от ожидаемого результата.',
    'status.haltManual': 'СТОП. Лента или головка менялись вручную, поэтому проверки нет.',
    'status.haltNoCheck': 'СТОП. Для этой таблицы или входа встроенной проверки нет.',
    'status.stuck': 'Машина застряла: нет правила для состояния {q} и символа {s}.',
    'status.limit': '⚠ {n} шагов, а остановки всё нет. Возможно, машина не остановится никогда. Никакая программа не может решить это для любой машины (проблема остановки).',
    'status.stopped': 'Работа остановлена.',
    'status.ready': 'Готово: нажмите «Запуск» или «Шаг» для одного шага.',
    'status.midway': 'Машина ещё не остановилась: нажмите «Шаг» или «Запуск».',
    'status.running': 'Работает…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',

    'err.input.inc': 'Введите двоичное число: только 0 и 1, до 32 цифр.',
    'err.input.add': 'Введите две группы единиц через «+», например 111+11 (до 20 единиц в каждой).',
    'err.input.parity': 'Введите только 0 и 1, до 32 символов.',
    'err.input.copy': 'Введите только единицы, до 12.',
    'err.input.bb': 'Используйте только _ (пусто) и 1, до 20 символов.',
    'err.name.empty': 'Состояние {i}: имя пустое.',
    'err.name.bad': 'Состояние «{q}»: имя — от 1 до 6 символов без пробелов, и оно не может быть HALT или СТОП.',
    'err.name.dup': 'Имя «{q}» встречается дважды.',
    'err.partial': 'Состояние {q}, символ {s}: выберите все три (запись, сдвиг, новое состояние) или оставьте все три как —.',

    'log.empty': 'Журнал пуст. Нажмите «Запуск» или «Шаг» или поработайте с лентой вручную.',
    'log.stopped': 'Остановлено пользователем.',
    'tu.log.title.inc': 'Двоичное +1, вход {i}',
    'tu.log.title.add': 'Унарное сложение, вход {i}',
    'tu.log.title.parity': 'Чётность, вход {i}',
    'tu.log.title.copy': 'Копирование, вход {i}',
    'tu.log.title.bb': 'Усердный бобёр, вход {i}',
    'tu.log.editedRun': 'Таблица изменена вручную.',
    'tu.log.step': 'Шаг {n}: состояние {q}, читает {r} → пишет {w}, сдвиг {m}, новое состояние {q2}.',
    'tu.log.stepHalt': 'Шаг {n}: состояние {q}, читает {r} → пишет {w}, сдвиг {m}, СТОП.',
    'tu.move.0': 'влево', 'tu.move.1': 'вправо',
    'tu.log.more': 'Дальнейшие шаги не записываются (показаны первые {n}).',
    'tu.log.halt': 'СТОП. Шагов: {n}. Лента: {t}.',
    'tu.log.stuck': 'Нет правила для состояния {q} и символа {s}: машина останавливается.',
    'tu.log.limit': 'Достигнут предел ({n} шагов): работа прервана. Возможно, машина не остановится никогда.',
    'tu.log.reset': 'Лента сброшена: вход {i}, головка на клетке 0, состояние {q}.',
    'tu.log.cell': 'В клетку {p} вручную записан символ {s}.',
    'tu.log.move': 'Головка вручную перемещена на клетку {p}.',
    'tu.log.applied': 'Применена новая таблица переходов (состояний: {k}). Лента сброшена.',
    'tu.log.noHalt': 'Внимание: ни одно правило не ведёт в СТОП, поэтому машина никогда не остановится.',
    'tu.log.restored': 'Исходная таблица восстановлена.',
    'tu.log.halted': 'Машина уже остановилась. Нажмите «Сбросить ленту», чтобы начать заново.',

    'tu.halt': 'СТОП',
    'tu.th.state': 'Состояние', 'tu.th.read': 'читает {s}',
    'tu.start': 'начало',
    'tu.legend': 'В клетке: какой символ записать, куда сдвинуться (L — влево, R — вправо), новое состояние. Первое состояние — начальное. — = правила нет (машина остановится). □ = пустая клетка.',

    'tu.svg.head': 'ЧТЕНИЕ / ЗАПИСЬ',
    'tu.svg.tape': 'Лента: бесконечна в обе стороны',
    'tu.svg.steps': 'шагов',
    'tu.svg.halt': 'СТОП',
    'tu.svg.read': 'читает {s}',
    'tu.svg.pos': 'Головка над клеткой {p}',
    'tu.svg.left': 'Сдвинуть головку на клетку влево',
    'tu.svg.right': 'Сдвинуть головку на клетку вправо',

    'hist.title': 'Алан Тьюринг и его машина',
    'hist.caption': 'Физическая модель машины Тьюринга, построенная Майком Дэйви',
    'hist.body':
      '<h3>Машина на бумаге</h3>' +
      '<p>Алан Мэтисон Тьюринг (1912–1954) — британский математик. В 1936 году он написал статью «О вычислимых числах в приложении к проблеме разрешения» (On Computable Numbers, with an Application to the Entscheidungsproblem; опубликована в 1936–37 годах). В ней он описал «автоматическую машину», или <b>a-machine</b>; вскоре американский логик Алонзо Чёрч назвал её «машиной Тьюринга».</p>' +
      '<p>Это был <b>мысленный эксперимент</b>, а не построенное устройство. Тьюринг представил идеального человека-вычислителя (в 1936 году словом computer называли человека, который считает) с карандашом и бумагой. Бумага превращается в ленту из клеток, в каждой по одному символу; «состояние ума» человека — в одно из конечного числа состояний. На каждом шаге машина читает одну клетку, пишет символ, сдвигается на одну клетку влево или вправо и меняет состояние — ровно так, как сказано в таблице переходов. Больше ничего не нужно.</p>' +
      '<p>Физические модели, как модель Майка Дэйви на снимке, — это <b>современные иллюстрации</b>. Тьюринг свою машину не строил, и это не требовалось: это математическое определение.</p>' +
      '<h3>Большие идеи одной статьи</h3>' +
      '<ul>' +
      '<li><b>Универсальная машина.</b> Тьюринг показал, что одна машина может изображать любую другую, если таблица той машины записана на её ленте. Это идея хранимой программы: один компьютер выполняет любую программу, которую ему дали.</li>' +
      '<li><b>Пределы вычислимого.</b> Он доказал, что никакая машина не может для любой машины решить, сделает ли та когда-нибудь определённое действие (в его статье — напечатает ли данный символ). Сегодня это формулируют так: <b>проблема остановки</b> алгоритмически неразрешима. Отсюда он вывел, что у проблемы разрешения (Entscheidungsproblem) Гильберта нет решения; Чёрч независимо пришёл к тому же ответу в 1936 году.</li>' +
      '<li><b>Тезис Чёрча — Тьюринга.</b> Всё, что можно вычислить пошаговым методом, можно вычислить на машине Тьюринга. Это тезис, а не теорема, но все модели вычислений, найденные с тех пор, оказались равносильными или слабее.</li>' +
      '</ul>' +
      '<h3>Дальнейшая жизнь</h3>' +
      '<p>Во время Второй мировой войны Тьюринг работал в Блетчли-парке над взломом немецкого шифра «Энигма»; он сконструировал электромеханическую «Бомбу» (Bombe), развив идею польской «бомбы». После войны он спроектировал компьютер ACE в Национальной физической лаборатории (1945–46), затем работал в Манчестерском университете, где писал программы для манчестерских компьютеров. В 1950 году он предложил «игру в имитацию», которую теперь называют тестом Тьюринга.</p>' +
      '<p>С 1966 года Ассоциация вычислительной техники (ACM) вручает <b>премию Тьюринга</b>, которую часто называют Нобелевской премией в информатике.</p>'
  }
});
