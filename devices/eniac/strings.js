/* ENIAC page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'ENIAC — Models of Early Computing Devices',
    'dev.title': 'ENIAC',
    'dev.subtitle': 'Electronic, decimal, programmed with cables and switches — Moore School, Philadelphia, 1943–1945',
    'hint.manual': 'Program lines 1–8 run along the machine. Click a jack (small circle), then a numbered program line, to plug a cable; click a jack twice to pull its cable out. Or use the plugboard table below. Press the red START button to run. Each lamp column of an accumulator is one decimal digit: a ring of 10 neon lamps; the red dot above it lights when the digit passes 9 → 0 (carry).',
    'section.controls': 'Program', 'section.result': 'Result', 'section.log': 'Operation log',
    'section.board': 'Plugboard: program cables and switches',
    'btn.run': 'Start ▶', 'btn.wire': 'Wire automatically', 'btn.unplug': 'Pull all cables', 'btn.example': 'Example values',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next addition time ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one addition time per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'res.cards': 'Printed cards', 'res.expected': 'Expected (JS check)', 'res.time': 'Time on the real ENIAC (simulated)',
    'status.running': 'Pulses are running…', 'status.waiting': 'Waiting: press “Next addition time”.', 'status.paused': 'Paused.',
    'status.wiring': 'Plugging the cables…', 'status.stopped': 'The run was stopped.',
    'status.error': '✗ The machine stopped: {m}',
    'log.empty': 'The log is empty. Choose a program and press “Start”.',
    'log.stopped': 'Stopped by the user.',

    'en.tab.traj': 'Trajectory',
    'en.prog.add': 'The numbers a and b come from a punched card (constants K1 and K2). Five program steps run one after another: the constant transmitter sends a to A1 and b to A2, A1 and then A2 transmit into A3, and the card punch prints A3. The output pulse of each step starts the next one.',
    'en.prog.mul': 'Multiplication by repeated addition with the repeat switch: b is loaded into A2, then A2 transmits (A) and A3 receives (α) with both repeat switches set to a. One program step lasts a addition times and adds b a times. (The real ENIAC also had a separate high-speed multiplier.)',
    'en.prog.sq': 'Table of squares by the method of differences, as in Babbage’s Difference Engine: A1 holds x², A2 the difference 2x + 1, and the constant 2 is the second difference. Loop: A1 += A2, A2 += 2, print A1. The master programmer counts the passes and leaves the loop after n.',
    'en.prog.sum': 'Sum 1 + 2 + … + n with a loop: A1 counts 1, 2, 3, … (it receives the constant 1), and A1 is added to A2 each time. Stage S1 of the master programmer repeats the loop n times; then stage S2 sends the pulse to the card punch.',
    'en.prog.traj': 'In the spirit of the firing tables: a shell is fired straight up. Each time step: height y += speed v, then v −= g (A3 transmits g with a minus: S). The card punch prints the height after every step. ENIAC computed real trajectories step by step in a similar way, with much more physics (air drag, two dimensions).',
    'en.pname.add': 'A1 + A2', 'en.pname.mul': 'a × b', 'en.pname.sq': 'squares by differences', 'en.pname.sum': '1 + 2 + … + n', 'en.pname.traj': 'trajectory',
    'en.in.a': 'a', 'en.in.b': 'b', 'en.in.r': 'a (repeat switch, 1–9)', 'en.in.n': 'n (1–99)',
    'en.in.v0': 'Initial upward speed v₀', 'en.in.g': 'Gravity g (speed lost per step)',
    'en.in.a.short': 'a', 'en.in.b.short': 'b', 'en.in.r.short': 'a', 'en.in.n.short': 'n', 'en.in.v0.short': 'v₀', 'en.in.g.short': 'g',
    'err.format': 'Input {n} must be a whole number (this model works with whole numbers of up to 10 digits).',
    'err.range10': 'Input {n} must have at most 10 digits: from −9 999 999 999 to 9 999 999 999.',
    'err.rangeR': 'Input {n} must be from {min} to {max}.',
    'err.noStart': 'no cable in the Start output of the Initiating unit, so the start pulse goes nowhere. Plug it into a program line.',
    'err.tooLong': 'more than {n} addition times: the program seems to loop forever. Check the master programmer and the cables that lead back.',
    'err.mpLoop': 'the master programmer feeds its pulses back into itself with no work in between: an endless loop of cables.',
    'err.pcBusy': '{u} got a new program pulse while it was still busy.',
    'err.twoTx': '{u} and {u2} transmit on the digit tray at the same time: their pulses would mix into a wrong number.',
    'err.accBusy': '{a} was asked to do two things in the same addition time ({u} and {u2}).',

    'en.hint.sel': 'Selected: {j}. Now click a program line 1–8 to plug the cable in (Esc cancels).',
    'en.hint.selPlugged': 'Selected: {j} (on line {l}). Click another program line to move the cable, or click the jack again to pull it out.',

    'en.board.unit': 'Unit', 'en.board.ctl': 'Control', 'en.board.in': 'Input line', 'en.board.sw': 'Switch',
    'en.board.rep': 'Repeat', 'en.board.out': 'Output line', 'en.board.startCtl': 'Start', 'en.board.stage': 'Stage S{s}', 'en.board.count': 'count',
    'en.op.0': '0 — off', 'en.op.a': 'α — receive', 'en.op.A': 'A — transmit (+)', 'en.op.S': 'S — transmit with minus (−)',
    'en.op.K1': 'send K1', 'en.op.K2': 'send K2', 'en.op.print': 'print {a}',
    'en.plan.title': 'Setup sheet',
    'en.plan.hint': 'What the programmers drew before plugging. Each line: the output that sends a program pulse → the program controls it starts [switch setting]. ✓ = plugged and set correctly.',
    'en.plan.line': 'Line {l}: {from} → {to}',
    'en.plan.nobody': 'nothing (end of the program)',
    'en.diff.head': 'Differences from the setup sheet:',
    'en.diff.plugWrong': 'Cable {j}: should be on line {want}, now on line {now}.',
    'en.diff.plugMissing': 'Missing cable: {j} → line {want}.',
    'en.diff.extra': 'Extra cable: {j} on line {now} (not on the setup sheet).',
    'en.diff.sw': 'Switch of {u}: should be {want}, now {now}.',
    'en.diff.count': 'Counter of master programmer stage S1: should be {want}, now {now}.',
    'en.diff.more': '… and {n} more.',
    'en.diff.none': 'The board matches the setup sheet.',

    'en.log.start': 'Program “{p}” with {v}',
    'en.log.clear': 'Initiating unit: initial clear (all accumulators to 0), then the start pulse.',
    'en.log.at': 'Addition time {n} (t = {ms} ms)',
    'en.log.pulse': 'Line {L}: program pulse from {from} → {to}',
    'en.log.noListener': 'Line {L}: the pulse from {from} reaches no unit, so nothing more happens.',
    'en.log.mp': 'Master programmer, stage S{s}: pulse {c} of {max} → line {L}',
    'en.log.mpAdv': 'The stage counter is full: the stepper moves on to stage S{s}.',
    'en.log.mpNoOut': 'The output of stage S{s} has no cable: the pulse is lost.',
    'en.log.pcOff': '{u} is set to 0: it only passes the program pulse on.',
    'en.log.tx': '{u} transmits its number (A): {v} on the digit tray',
    'en.log.txS': '{u} transmits with minus (S, the complement): {v} on the digit tray',
    'en.log.txK': '{u} sends constant {k} = {v} on the digit tray',
    'en.log.rx': '{u} receives (α): {a} + ({x}) = {r}',
    'en.log.rxNothing': '{u} receives, but nothing is on the digit tray: it adds 0.',
    'en.log.overflow': '{u}: the true sum {v} does not fit in 10 digits. Overflow: the sign flips.',
    'en.log.print': 'Card {n}: the card punch prints {a} = {v}',
    'en.log.end': 'Finished after {n} addition times = {ms} ms of ENIAC time.',
    'en.log.wire': 'Plugging the cables for “{p}”…',
    'en.log.wired': 'Done: {n} cables plugged, switches set.',
    'en.log.wireStopped': 'Plugging stopped.',
    'en.log.unplugAll': 'All program cables pulled out.',
    'en.log.trunc': 'The log is too long: further steps of this run are not listed.',

    'en.st.ok': '✓ The printed cards agree with the JS calculation. Each of the {n} additions in the accumulators was also checked against JS.',
    'en.st.overflow': '⚠ Overflow: the true result needs more than 10 digits. Like on the real ENIAC, the accumulator wrapped around and its sign flipped; the cards agree with JS arithmetic that wraps the same way.',
    'en.st.mismatch': '✗ The printed cards differ from the JS calculation: the board is not set up as the setup sheet says.',
    'en.st.noCards': '✗ Nothing was printed: no program pulse reached the card punch.',
    'en.st.nothing': '✗ No addition time was used: the start pulse reached no working unit.',
    'en.st.bad': '✗ Internal error: an accumulator result differs from JS.',
    'en.res.timeVal': '{n} addition times × 0.2 ms = {ms} ms',
    'en.res.cmp': 'The relay Z3 (about 0.8 s per addition) would need about {z} for the same additions.',
    'en.res.cards': 'The card punch: {k} cards at about 100 cards a minute ≈ {s}, far slower than the electronics.',
    'en.res.sec': '{s} s', 'en.res.min': '{m} min',

    'en.svg.init': 'Initiating unit', 'en.svg.start': 'START', 'en.svg.initNote': '+ initial clear',
    'en.svg.startAria': 'Start: initial clear and start pulse',
    'en.svg.cyc': 'Cycling unit', 'en.svg.freq': '100 000 pulses a second', 'en.svg.cycNote': '1 addition time = 20 pulses',
    'en.svg.pulse': 'pulse {p} of 20', 'en.svg.pulseIdle': 'pulse —',
    'en.svg.at': 'addition time {n}', 'en.svg.time': 't = {ms} ms',
    'en.svg.mp': 'Master programmer', 'en.svg.mpStage': 'stepper at stage S{s}', 'en.svg.mpNote': 'counts pulses, then steps on',
    'en.svg.ct': 'Constant transmitter', 'en.svg.ctSub': 'numbers read from a punched card',
    'en.svg.pr': 'Card punch (output)', 'en.svg.cards': 'cards: {n}', 'en.svg.noCards': 'no cards yet',
    'en.svg.tray1': 'program', 'en.svg.tray2': 'lines', 'en.svg.digitTray': 'digit tray',
    'en.svg.jin': 'in', 'en.svg.jout': 'out',
    'en.svg.acc': 'Accumulator A{n}',
    'en.svg.compl': 'M = minus: stored as complement to 10¹⁰',
    'en.svg.pc': 'PC{n}', 'en.svg.prints': 'prints {a}',
    'en.svg.onLine': 'on line {l}', 'en.svg.free': 'not plugged',
    'en.svg.tag.rx': 'receives α', 'en.svg.tag.tx': 'transmits A', 'en.svg.tag.txs': 'transmits S', 'en.svg.tag.idle': 'passes pulse',
    'en.u.start': 'Start (Initiating unit)', 'en.u.mp': 'Master programmer', 'en.u.mpStage': 'Master programmer S{s}',
    'en.u.ct': 'Constant transmitter PC{n}', 'en.u.accpc': 'A{a} PC{n}', 'en.u.pr': 'Card punch',
    'en.u.in': 'input', 'en.u.out': 'output',

    'hist.title': 'ENIAC, the first large electronic computer',
    'hist.caption': 'Glen Beck and Betty Snyder programming ENIAC (U.S. Army photo)',
    'hist.body':
      '<h3>Who built it and why</h3>' +
      '<p>ENIAC (Electronic Numerical Integrator and Computer) was designed by <b>John Mauchly</b> and <b>J. Presper Eckert</b> at the Moore School of Electrical Engineering, University of Pennsylvania, in Philadelphia. It was paid for by the US Army: its Ballistic Research Laboratory needed <b>firing tables</b> for artillery, and one trajectory took a person with a desk calculator many hours. Work began in 1943; the machine was running at the end of 1945 and was announced to the public in February 1946.</p>' +
      '<h3>The machine</h3>' +
      '<ul>' +
      '<li>About 17 500 vacuum tubes, a weight of about 27 tonnes and a power use of about 150 kW. Its panels stood along the walls of a large room.</li>' +
      '<li>Fully <b>electronic</b>: the cycling unit sent pulses at 100 kHz; an addition took one “addition time” of 20 pulses = 200 µs, so ENIAC could do about <b>5 000 additions per second</b>, more than a thousand times faster than the relay machines of its time.</li>' +
      '<li><b>Decimal</b>, not binary: 20 accumulators, each holding a 10-digit number with a sign. Each digit was a <b>ring counter</b> of 10 flip-flops, and a neon lamp showed which one was on.</li>' +
      '<li>Other units: a high-speed multiplier, a divider and square-rooter, three function tables (tables of values set on switches), a constant transmitter fed by an IBM card reader and an IBM card punch for the results. The master programmer made loops possible.</li>' +
      '</ul>' +
      '<h3>Programming with cables</h3>' +
      '<p>ENIAC had <b>no memory for the program</b>. A problem was “set up”: cables that carry program pulses were plugged between the units, and hundreds of switches were turned on the panels. Planning and setting up a new problem could take days. The first programmers were six women: <b>Kathleen McNulty, Jean Jennings, Betty Snyder, Marlyn Wescoff, Frances Bilas and Ruth Lichterman</b>. They learned the machine from its diagrams and worked out how to plan, set up and debug problems on it.</p>' +
      '<h3>Toward the stored program</h3>' +
      '<p>Setting up by hand was ENIAC’s main weakness. While it was still being built, Eckert, Mauchly and John von Neumann discussed a machine that keeps its program in memory, like the numbers; von Neumann described it in the “First Draft of a Report on the EDVAC” (1945). Stored-program computers such as <a href="../edsac/index.html" data-keep-lang>EDSAC</a> (Cambridge, 1949) followed. From 1948 ENIAC itself was converted to run a fixed set of orders whose program was set in its function tables: it ran slower, but a new problem could be set up much faster.</p>' +
      '<p>ENIAC was moved to the Aberdeen Proving Ground (Maryland) in 1947 and worked until 1955. Some of its panels are kept in museums.</p>' +
      '<h3>About this model</h3>' +
      '<p>The model shows 4 of the 20 accumulators with 3 program controls each (the real ones had more), one digit tray and 8 program lines, a constant transmitter with two constants, a master programmer with one three-stage stepper, and a card punch. Simplifications: a digit is sent as that many pulses in pulse times 1–10 of the 20 pulse times of an addition time, and carries are added at pulse time 11; the master programmer passes a pulse on at once; the card punch is shown as taking one addition time (the real one was far slower). Numbers are whole numbers; a negative number is kept as a complement with the sign M, as on ENIAC. The table of squares uses the method of differences of <a href="../difference-engine/index.html" data-keep-lang>Babbage’s Difference Engine</a>.</p>'
  },
  ru: {
    'dev.pageTitle': 'ENIAC — модели ранних вычислительных устройств',
    'dev.title': 'ENIAC',
    'dev.subtitle': 'Электронная десятичная машина, программа набирается кабелями и переключателями — школа Мура, Филадельфия, 1943–1945',
    'hint.manual': 'Вдоль машины идут программные линии 1–8. Щёлкните по гнезду (кружок), а затем по линии с номером, чтобы вставить кабель; повторный щелчок по выбранному гнезду вынимает кабель. Можно пользоваться и таблицей коммутации ниже. Красная кнопка ПУСК запускает машину. Каждый столбец ламп аккумулятора — одна десятичная цифра: кольцо из 10 неоновых ламп; красная точка над ним загорается при переходе 9 → 0 (перенос).',
    'section.controls': 'Программа', 'section.result': 'Результат', 'section.log': 'Журнал операций',
    'section.board': 'Коммутационная панель: программные кабели и переключатели',
    'btn.run': 'Пуск ▶', 'btn.wire': 'Скоммутировать автоматически', 'btn.unplug': 'Вынуть все кабели', 'btn.example': 'Пример',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий такт сложения ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'По шагам (один такт сложения за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'res.cards': 'Отперфорированные карты', 'res.expected': 'Ожидается (проверка на JS)', 'res.time': 'Время на настоящем ENIAC (расчётное)',
    'status.running': 'Идут импульсы…', 'status.waiting': 'Ожидание: нажмите «Следующий такт сложения».', 'status.paused': 'Пауза.',
    'status.wiring': 'Вставляем кабели…', 'status.stopped': 'Выполнение остановлено.',
    'status.error': '✗ Машина остановилась: {m}',
    'log.empty': 'Журнал пуст. Выберите программу и нажмите «Пуск».',
    'log.stopped': 'Остановлено пользователем.',

    'en.tab.traj': 'Траек\u00adтория',
    'en.prog.add': 'Числа a и b приходят с перфокарты (константы K1 и K2). Пять программных шагов выполняются друг за другом: передатчик констант посылает a в A1 и b в A2, затем A1 и A2 по очереди передают свои числа в A3, а перфоратор пробивает A3 на карте. Выходной импульс каждого шага запускает следующий.',
    'en.prog.mul': 'Умножение повторным сложением с помощью переключателя повторений: b загружается в A2, затем A2 передаёт (A), а A3 принимает (α), оба переключателя повторений стоят на a. Один программный шаг длится a тактов сложения и прибавляет b a раз. (У настоящего ENIAC был ещё отдельный быстрый умножитель.)',
    'en.prog.sq': 'Таблица квадратов методом разностей, как в разностной машине Бэббиджа: A1 хранит x², A2 — разность 2x + 1, константа 2 — вторая разность. Цикл: A1 += A2, A2 += 2, печать A1. Главный программатор считает проходы и выходит из цикла после n.',
    'en.prog.sum': 'Сумма 1 + 2 + … + n в цикле: A1 считает 1, 2, 3, … (принимает константу 1), и каждый раз A1 прибавляется к A2. Ступень S1 главного программатора повторяет цикл n раз, затем ступень S2 посылает импульс на перфоратор.',
    'en.prog.traj': 'В духе таблиц стрельбы: снаряд выпущен вертикально вверх. На каждом шаге по времени: высота y += скорость v, затем v −= g (A3 передаёт g со знаком минус: S). Перфоратор пробивает высоту после каждого шага. Настоящие траектории ENIAC считал так же шаг за шагом, но с гораздо более сложной физикой (сопротивление воздуха, два измерения).',
    'en.pname.add': 'A1 + A2', 'en.pname.mul': 'a × b', 'en.pname.sq': 'квадраты методом разностей', 'en.pname.sum': '1 + 2 + … + n', 'en.pname.traj': 'траектория',
    'en.in.a': 'a', 'en.in.b': 'b', 'en.in.r': 'a (переключатель повторений, 1–9)', 'en.in.n': 'n (1–99)',
    'en.in.v0': 'Начальная скорость вверх v₀', 'en.in.g': 'Тяжесть g (потеря скорости за шаг)',
    'en.in.a.short': 'a', 'en.in.b.short': 'b', 'en.in.r.short': 'a', 'en.in.n.short': 'n', 'en.in.v0.short': 'v₀', 'en.in.g.short': 'g',
    'err.format': 'Значение {n} должно быть целым числом (модель работает с целыми числами до 10 цифр).',
    'err.range10': 'Значение {n} должно содержать не более 10 цифр: от −9 999 999 999 до 9 999 999 999.',
    'err.rangeR': 'Значение {n} должно быть от {min} до {max}.',
    'err.noStart': 'в выход «Пуск» пускового блока не вставлен кабель, и стартовый импульс никуда не идёт. Подключите его к программной линии.',
    'err.tooLong': 'больше {n} тактов сложения: похоже, программа зациклилась. Проверьте главный программатор и кабели, ведущие назад.',
    'err.mpLoop': 'главный программатор возвращает импульсы сам себе без какой-либо работы между ними: бесконечная петля из кабелей.',
    'err.pcBusy': '{u} получил новый программный импульс, пока был ещё занят.',
    'err.twoTx': '{u} и {u2} одновременно передают числа по шине чисел: их импульсы смешались бы в неверное число.',
    'err.accBusy': '{a} должен был сделать два дела в одном такте сложения ({u} и {u2}).',

    'en.hint.sel': 'Выбрано: {j}. Теперь щёлкните по программной линии 1–8, чтобы вставить кабель (Esc — отмена).',
    'en.hint.selPlugged': 'Выбрано: {j} (на линии {l}). Щёлкните по другой линии, чтобы переставить кабель, или ещё раз по гнезду, чтобы вынуть его.',

    'en.board.unit': 'Блок', 'en.board.ctl': 'Управление', 'en.board.in': 'Линия входа', 'en.board.sw': 'Переключатель',
    'en.board.rep': 'Повтор', 'en.board.out': 'Линия выхода', 'en.board.startCtl': 'Пуск', 'en.board.stage': 'Ступень S{s}', 'en.board.count': 'счёт',
    'en.op.0': '0 — выкл.', 'en.op.a': 'α — принять', 'en.op.A': 'A — передать (+)', 'en.op.S': 'S — передать с минусом (−)',
    'en.op.K1': 'послать K1', 'en.op.K2': 'послать K2', 'en.op.print': 'печать {a}',
    'en.plan.title': 'Схема настройки',
    'en.plan.hint': 'То, что программистки рисовали перед коммутацией. Каждая строка: выход, который посылает программный импульс → программные управления, которые он запускает [положение переключателя]. ✓ = кабель вставлен и переключатель установлен верно.',
    'en.plan.line': 'Линия {l}: {from} → {to}',
    'en.plan.nobody': 'никуда (конец программы)',
    'en.diff.head': 'Отличия от схемы настройки:',
    'en.diff.plugWrong': 'Кабель {j}: должен быть на линии {want}, сейчас на линии {now}.',
    'en.diff.plugMissing': 'Нет кабеля: {j} → линия {want}.',
    'en.diff.extra': 'Лишний кабель: {j} на линии {now} (его нет в схеме).',
    'en.diff.sw': 'Переключатель {u}: должно быть {want}, сейчас {now}.',
    'en.diff.count': 'Счётчик ступени S1 главного программатора: должно быть {want}, сейчас {now}.',
    'en.diff.more': '… и ещё {n}.',
    'en.diff.none': 'Панель совпадает со схемой настройки.',

    'en.log.start': 'Программа «{p}» с {v}',
    'en.log.clear': 'Пусковой блок: общий сброс (все аккумуляторы в 0), затем стартовый импульс.',
    'en.log.at': 'Такт сложения {n} (t = {ms} мс)',
    'en.log.pulse': 'Линия {L}: программный импульс от {from} → {to}',
    'en.log.noListener': 'Линия {L}: импульс от {from} не доходит ни до одного блока, и больше ничего не происходит.',
    'en.log.mp': 'Главный программатор, ступень S{s}: импульс {c} из {max} → линия {L}',
    'en.log.mpAdv': 'Счётчик ступени заполнен: шаговый переключатель переходит на ступень S{s}.',
    'en.log.mpNoOut': 'К выходу ступени S{s} не подключён кабель: импульс потерян.',
    'en.log.pcOff': '{u} стоит на 0: он только передаёт программный импульс дальше.',
    'en.log.tx': '{u} передаёт своё число (A): {v} на шине чисел',
    'en.log.txS': '{u} передаёт с минусом (S, дополнение): {v} на шине чисел',
    'en.log.txK': '{u} посылает константу {k} = {v} на шину чисел',
    'en.log.rx': '{u} принимает (α): {a} + ({x}) = {r}',
    'en.log.rxNothing': '{u} принимает, но на шине чисел ничего нет: прибавляется 0.',
    'en.log.overflow': '{u}: истинная сумма {v} не помещается в 10 цифр. Переполнение: знак меняется.',
    'en.log.print': 'Карта {n}: перфоратор пробивает {a} = {v}',
    'en.log.end': 'Готово. Тактов сложения: {n} = {ms} мс времени ENIAC.',
    'en.log.wire': 'Вставляем кабели для программы «{p}»…',
    'en.log.wired': 'Готово: вставлено кабелей: {n}, переключатели установлены.',
    'en.log.wireStopped': 'Коммутация остановлена.',
    'en.log.unplugAll': 'Все программные кабели вынуты.',
    'en.log.trunc': 'Журнал слишком длинный: дальнейшие шаги этого запуска не записываются.',

    'en.st.ok': '✓ Отперфорированные карты совпадают с вычислением на JS. Все сложения в аккумуляторах (всего: {n}) тоже проверены на JS.',
    'en.st.overflow': '⚠ Переполнение: для точного результата нужно больше 10 цифр. Как и на настоящем ENIAC, аккумулятор «перешёл через край», и его знак поменялся; карты совпадают с JS-арифметикой, которая переполняется так же.',
    'en.st.mismatch': '✗ Карты не совпадают с вычислением на JS: панель настроена не так, как в схеме настройки.',
    'en.st.noCards': '✗ Ничего не напечатано: ни один программный импульс не дошёл до перфоратора.',
    'en.st.nothing': '✗ Не прошло ни одного такта сложения: стартовый импульс не дошёл ни до одного работающего блока.',
    'en.st.bad': '✗ Внутренняя ошибка: результат аккумулятора не совпал с JS.',
    'en.res.timeVal': 'тактов сложения: {n} × 0,2 мс = {ms} мс',
    'en.res.cmp': 'Релейной Z3 (около 0,8 с на сложение) понадобилось бы около {z} на те же сложения.',
    'en.res.cards': 'Перфоратор (карт: {k}) при скорости около 100 карт в минуту потратил бы ≈ {s}, гораздо больше, чем электроника.',
    'en.res.sec': '{s} с', 'en.res.min': '{m} мин',

    'en.svg.init': 'Пусковой блок', 'en.svg.start': 'ПУСК', 'en.svg.initNote': '+ общий сброс',
    'en.svg.startAria': 'Пуск: общий сброс и стартовый импульс',
    'en.svg.cyc': 'Тактовый блок', 'en.svg.freq': '100 000 импульсов в секунду', 'en.svg.cycNote': 'такт сложения = 20 имп.',
    'en.svg.pulse': 'импульс {p} из 20', 'en.svg.pulseIdle': 'импульс —',
    'en.svg.at': 'такт сложения {n}', 'en.svg.time': 't = {ms} мс',
    'en.svg.mp': 'Главный программатор', 'en.svg.mpStage': 'шаговый переключатель: S{s}', 'en.svg.mpNote': 'считает импульсы и переходит дальше',
    'en.svg.ct': 'Передатчик констант', 'en.svg.ctSub': 'числа считаны с перфокарты',
    'en.svg.pr': 'Перфоратор карт (вывод)', 'en.svg.cards': 'карт: {n}', 'en.svg.noCards': 'карт пока нет',
    'en.svg.tray1': 'линии', 'en.svg.tray2': 'программ', 'en.svg.digitTray': 'шина чисел',
    'en.svg.jin': 'вх', 'en.svg.jout': 'вых',
    'en.svg.acc': 'Аккумулятор A{n}',
    'en.svg.compl': 'M = минус: дополнение до 10¹⁰',
    'en.svg.pc': 'ПУ{n}', 'en.svg.prints': 'печать {a}',
    'en.svg.onLine': 'на линии {l}', 'en.svg.free': 'не подключено',
    'en.svg.tag.rx': 'принимает α', 'en.svg.tag.tx': 'передаёт A', 'en.svg.tag.txs': 'передаёт S', 'en.svg.tag.idle': 'передаёт импульс',
    'en.u.start': 'Пуск (пусковой блок)', 'en.u.mp': 'Главный программатор', 'en.u.mpStage': 'Главный программатор S{s}',
    'en.u.ct': 'Передатчик констант ПУ{n}', 'en.u.accpc': 'A{a} ПУ{n}', 'en.u.pr': 'Перфоратор',
    'en.u.in': 'вход', 'en.u.out': 'выход',

    'hist.title': 'ENIAC — первая большая электронная вычислительная машина',
    'hist.caption': 'Глен Бек и Бетти Снайдер программируют ENIAC (фото армии США)',
    'hist.body':
      '<h3>Кто и зачем её построил</h3>' +
      '<p>ENIAC (Electronic Numerical Integrator and Computer — «электронный числовой интегратор и вычислитель») спроектировали <b>Джон Мокли</b> и <b>Джон Преспер Эккерт</b> в Школе электротехники Мура Пенсильванского университета (Филадельфия). Работу оплатила армия США: её Лаборатории баллистических исследований были нужны <b>таблицы стрельбы</b> для артиллерии, а расчёт одной траектории на настольном арифмометре занимал у человека много часов. Работа началась в 1943 году; в конце 1945 года машина уже работала, а в феврале 1946 года о ней объявили публично.</p>' +
      '<h3>Машина</h3>' +
      '<ul>' +
      '<li>Около 17 500 электронных ламп, масса около 27 тонн, потребляемая мощность около 150 кВт. Её панели стояли вдоль стен большого зала.</li>' +
      '<li>Полностью <b>электронная</b>: тактовый блок выдавал импульсы с частотой 100 кГц; сложение занимало один «такт сложения» из 20 импульсов = 200 мкс, то есть ENIAC выполнял около <b>5000 сложений в секунду</b> — более чем в тысячу раз быстрее релейных машин того времени.</li>' +
      '<li><b>Десятичная</b>, а не двоичная: 20 аккумуляторов, каждый хранит 10-значное число со знаком. Каждая цифра — <b>кольцевой счётчик</b> из 10 триггеров, а неоновая лампа показывает, какой из них включён.</li>' +
      '<li>Другие блоки: быстрый умножитель, блок деления и извлечения квадратного корня, три функциональные таблицы (таблицы значений, набираемые переключателями), передатчик констант со считывателем перфокарт IBM и перфоратор карт IBM для вывода результатов. Главный программатор позволял делать циклы.</li>' +
      '</ul>' +
      '<h3>Программирование кабелями</h3>' +
      '<p>У ENIAC <b>не было памяти для программы</b>. Задачу «набирали»: между блоками вставляли кабели, по которым идут программные импульсы, и поворачивали сотни переключателей на панелях. Подготовка и набор новой задачи могли занимать дни. Первыми программистами были шесть женщин: <b>Кэтлин Макналти, Джин Дженнингс, Бетти Снайдер, Марлин Уэскофф, Фрэнсис Билас и Рут Лихтерман</b>. Они изучали машину по её схемам и сами придумали, как планировать, набирать и отлаживать на ней задачи.</p>' +
      '<h3>К хранимой программе</h3>' +
      '<p>Ручной набор программы был главной слабостью ENIAC. Ещё во время его постройки Эккерт, Мокли и Джон фон Нейман обсуждали машину, которая хранит программу в памяти, как и числа; фон Нейман описал её в «Первом проекте отчёта о EDVAC» (1945). За этим последовали машины с хранимой программой, например <a href="../edsac/index.html" data-keep-lang>EDSAC</a> (Кембридж, 1949). С 1948 года и сам ENIAC переделали так, что он выполнял постоянный набор команд, а программа задавалась в функциональных таблицах: он стал работать медленнее, зато новую задачу можно было набрать гораздо быстрее.</p>' +
      '<p>В 1947 году ENIAC перевезли на Абердинский испытательный полигон (Мэриленд), где он работал до 1955 года. Некоторые его панели хранятся в музеях.</p>' +
      '<h3>Об этой модели</h3>' +
      '<p>В модели показаны 4 из 20 аккумуляторов с тремя программными управлениями (ПУ) у каждого (у настоящих их было больше), одна шина чисел и 8 программных линий, передатчик констант с двумя константами, главный программатор с одним трёхступенчатым шаговым переключателем и перфоратор. Упрощения: цифра передаётся таким же числом импульсов в импульсах 1–10 из 20 импульсов такта сложения, переносы добавляются в импульсе 11; главный программатор передаёт импульс дальше сразу; перфоратор показан занимающим один такт сложения (настоящий был намного медленнее). Числа целые; отрицательное число хранится как дополнение со знаком M, как на ENIAC. Таблица квадратов строится методом разностей <a href="../difference-engine/index.html" data-keep-lang>разностной машины Бэббиджа</a>.</p>'
  }
});
