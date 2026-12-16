/* EDSAC page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'EDSAC — Models of Early Computing Devices',
    'dev.title': 'EDSAC: the stored-program computer',
    'dev.subtitle': 'Cambridge, 1949: program and data in one memory, run by the fetch – decode – execute cycle (the von Neumann architecture)',
    'hint.manual': 'Orders and numbers live in the same store. Watch each order travel from the store to the order register (fetch), get its meaning (decode) and act (execute). Click any word of the store to change it: an order or a number.',
    'section.controls': 'Program', 'section.listing': 'Program listing (contents of the store)', 'section.result': 'Registers and result', 'section.log': 'Operation log',

    'ed.mode.label': 'Show the words of the store as:',
    'ed.mode.auto': 'orders and numbers', 'ed.mode.dec': 'numbers only', 'ed.mode.bin': 'binary (17 bits)',
    'ed.editedNote': 'The listing was edited by hand: the input fields are not used and there is no built-in check. “Restore listing” brings the built-in program back.',

    'btn.run': 'Load and run', 'btn.step': 'One order', 'btn.cont': 'Run from SCT',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'btn.load': 'Load into the store', 'btn.restore': 'Restore listing', 'btn.setWord': 'Write', 'btn.setSct': 'Set SCT',
    'stepmode.label': 'Step by step: fetch, decode, execute (one stage per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',

    'ed.prog.add': 'Add', 'ed.prog.mul': 'Multiply', 'ed.prog.sum': 'Sum (loop)', 'ed.prog.squares': 'Squares',
    'ed.prog.countdown': 'Countdown', 'ed.prog.max': 'Maximum (self-changing)',
    'ed.hint.add': 'The simplest program: A adds a word to the accumulator, T stores the accumulator and clears it, O prints, Z stops. Orders 0–4 and numbers 10–12 are in the same store.',
    'ed.hint.mul': 'H puts a into the multiplier register R, V multiplies b by R and adds the product to the accumulator. EDSAC had a hardware multiplier, which made it fast for scientific work.',
    'ed.hint.sum': 'A loop: add k to the sum, make k one smaller, and while k ≥ 1 jump back with E (jump if Acc ≥ 0). The counter k is just a number in the store.',
    'ed.hint.squares': 'Like EDSAC’s first program on 6 May 1949, which printed a table of squares. H and V compute i × i, O prints it, G (jump if Acc < 0) repeats while i ≤ n.',
    'ed.hint.countdown': 'Prints n, n − 1, …, 0. U stores the new counter but keeps it in the accumulator, so E can test it at once.',
    'ed.hint.max': 'Finds the largest number in a list at 40, 41, … Order 6 reads the next number. To move along the list, the program adds 1 to order 6 itself: A 41 becomes A 42, A 43… An order is just a number!',
    'ed.in.add.a': 'a', 'ed.in.add.b': 'b', 'ed.in.mul.a': 'a', 'ed.in.mul.b': 'b',
    'ed.in.sum.n': 'n (0–300)', 'ed.in.squares.n': 'n (1–40)', 'ed.in.countdown.n': 'n (0–30)',
    'ed.in.max.list': 'List: 1 to 16 whole numbers, separated by commas or spaces',
    'ed.err.in.word': 'Enter whole numbers from −65 536 to 65 535 (one 17-bit word).',
    'ed.err.in.sum': 'Enter a whole number n from 0 to 300.',
    'ed.err.in.squares': 'Enter a whole number n from 1 to 40.',
    'ed.err.in.countdown': 'Enter a whole number n from 0 to 30.',
    'ed.err.in.list': 'Enter 1 to 16 whole numbers from −65 536 to 65 535.',
    'ed.err.in.fit.add': 'The sum a + b must fit in one word (−65 536 … 65 535).',
    'ed.err.in.fit.mul': 'The product a × b must fit in one word (−65 536 … 65 535).',

    'ed.cm.add': 'Acc = Acc + a (Acc starts at 0)|Acc = Acc + b|word 12 = Acc, then Acc = 0|print word 12|stop|a|b|c = a + b',
    'ed.cm.mul': 'R = a (multiplier register)|Acc = Acc + b × R|word 12 = Acc, then Acc = 0|print word 12|stop|a|b|c = a × b',
    'ed.cm.sum': 'clear Acc (store it in spare word 23)|Acc = sum|Acc = sum + k|sum = sum + k, Acc = 0|Acc = k|Acc = k − 1|k = k − 1 (Acc keeps it)|Acc = k − 1|if k − 1 ≥ 0 (k ≥ 1) go to 0|clear Acc|print the sum|stop|k: counter, starts at n|sum|constant 1|spare word',
    'ed.cm.squares': 'clear Acc|R = i|Acc = i × i|word 23 = i², Acc = 0|print i²|Acc = i|Acc = i + 1|i = i + 1 (Acc keeps it)|Acc = i − n|Acc = i − n − 1|if < 0 (i ≤ n) go to 0|stop|i, starts at 1|n|constant 1|i²|spare word',
    'ed.cm.countdown': 'clear Acc|print k|Acc = k|Acc = k − 1|k = k − 1 (Acc keeps it)|if k ≥ 0 go to 0|stop|k, starts at n|constant 1|spare word',
    'ed.cm.max': 'Acc = first number|max = first number, Acc = 0|Acc = numbers left|Acc = numbers left − 1|if < 0 (none left) go to 16|numbers left − 1, Acc = 0|THIS ORDER CHANGES: Acc = next x|Acc = x − max|if x < max go to 11|Acc = x|max = x, Acc = 0|clear Acc|Acc = order 6 as a number|+ 1: its address grows by 1|store the new order in word 6|Acc = 0 ≥ 0: always go to 2|clear Acc|print max|stop|max|numbers left|constant 1|spare word|the list starts here',

    'ed.err.line': 'Line {l}: {e}',
    'ed.err.range': '“{s}” is outside one word (−65 536 … 65 535)',
    'ed.err.syntax': 'cannot read “{s}”: write an order such as A 20, or a whole number',
    'ed.err.letter': '“{c}” is not an order of this model (see the order code)',
    'ed.err.needAddr': 'the order {c} needs an address, e.g. {c} 20',
    'ed.err.shift': '{s}: a shift is 0 to 34 places',
    'ed.err.addr': 'address {a} is outside the store (0–63)',
    'ed.err.empty': 'the word is empty',
    'ed.err.where': 'Line {l}: address {a} is outside the store (0–63).',
    'ed.err.dup': 'Line {l}: word {a} was already set in line {m}.',
    'ed.err.more': '… and {n} more errors.',
    'ed.err.nothing': 'The listing is empty: nothing to load.',
    'ed.err.wAddr': 'The address of a word is a whole number from 0 to 63.',

    'ed.codes.title': 'Order code and listing format',
    'ed.codes.body':
      '<table>' +
      '<tr><td>A n</td><td>Acc = Acc + word n</td></tr>' +
      '<tr><td>S n</td><td>Acc = Acc − word n</td></tr>' +
      '<tr><td>H n</td><td>R = word n (multiplier register)</td></tr>' +
      '<tr><td>V n</td><td>Acc = Acc + word n × R</td></tr>' +
      '<tr><td>N n</td><td>Acc = Acc − word n × R</td></tr>' +
      '<tr><td>T n</td><td>word n = Acc, then Acc = 0</td></tr>' +
      '<tr><td>U n</td><td>word n = Acc (Acc is kept)</td></tr>' +
      '<tr><td>C n</td><td>Acc = Acc + (word n AND R), bit by bit</td></tr>' +
      '<tr><td>R n / L n</td><td>shift Acc n places right (÷ 2ⁿ) / left (× 2ⁿ)</td></tr>' +
      '<tr><td>E n</td><td>if Acc ≥ 0, jump: SCT = n</td></tr>' +
      '<tr><td>G n</td><td>if Acc &lt; 0, jump: SCT = n</td></tr>' +
      '<tr><td>O n</td><td>print word n on the teleprinter</td></tr>' +
      '<tr><td>Z</td><td>stop</td></tr>' +
      '</table>' +
      '<p>One word per line: <code>address: order</code> or <code>address: number</code>, e.g. <code>5: A 20</code> or <code>20: -7</code>. Without an address the word goes to the next address. Text after “;” is a comment.</p>' +
      '<p>The model uses whole numbers of 17 bits (−65 536 … 65 535); the accumulator has 35 bits. The real EDSAC worked with binary fractions in 17-bit and 35-bit words and had a 71-bit accumulator. In the model an order is the number <i>letter code × 1024 + address</i>: A 20 = 28 × 1024 + 20 = 28 692 (letter codes are EDSAC’s 5-bit teleprinter codes, P = 0 … A = 28 … V = 31). The real O order printed one character; the model prints the whole number.</p>',

    'ed.word.title': 'Change the store or SCT by hand',
    'ed.word.addr': 'Word (0–63)', 'ed.word.val': 'New contents: order (A 20) or number',
    'ed.word.sct': 'SCT (0–63)',
    'ed.word.none': 'Click a word in the store.',
    'ed.word.info': 'Word {a}\nas a number: {v}\nas an order: {o}\nbinary: {b}',
    'ed.word.notOrder': '(not usable: the machine would stop)',
    'ed.word.noLetter': '— (negative numbers are not orders)',

    'res.sct': 'SCT (next order)', 'res.count': 'Orders done', 'res.order': 'Order register',
    'res.acc': 'Accumulator', 'res.r': 'Multiplier register R', 'res.print': 'Teleprinter output',
    'res.expected': 'Expected output (computed in JavaScript)',
    'res.nothing': '(nothing printed yet)',
    'res.exp.none': '— (no built-in check for an edited listing)',
    'ed.exp.add': 'prints {a} + {b}', 'ed.exp.mul': 'prints {a} × {b}', 'ed.exp.sum': 'prints 1 + 2 + … + {n}',
    'ed.exp.squares': 'prints 1², 2², …, {n}²', 'ed.exp.countdown': 'prints {n}, …, 1, 0', 'ed.exp.max': 'prints the largest of {k} numbers',

    'status.match': '✓ Stopped by Z after {n} orders. The printed output matches the expected one.',
    'status.mismatch': '✗ Stopped by Z, but the output differs from the expected one.',
    'status.haltManual': 'Stopped by Z. The store or SCT was changed by hand, so there is no check.',
    'status.haltNoCheck': 'Stopped by Z. There is no built-in check for an edited listing.',
    'status.err.sct': 'Stopped: SCT = {s} is outside the store (0–63).',
    'status.err.neg': 'Stopped: word {p} holds {w}, a negative number, which is not an order. Did the program run into its data?',
    'status.err.letter': 'Stopped: word {p} holds {o}, which is not an order of the model. Did the program run into its data?',
    'status.err.addr': 'Stopped: the order in word {p} refers to address {a}, outside the store (0–63).',
    'status.err.shift': 'Stopped: the shift in word {p} ({o}) is more than 34 places.',
    'status.limit': '⚠ {n} orders and no Z: the run was stopped. Is the program in an endless loop?',
    'status.stopped': 'The run was stopped.',
    'status.notLoaded': 'The store is not loaded: fix the listing and press “Load into the store”.',
    'status.ready': 'Loaded. Press “Load and run”, “Run from SCT”, or “One order”.',
    'status.midway': 'The machine has not stopped yet: press “One order” or “Run from SCT”.',
    'status.running': 'Running…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',

    'log.empty': 'The log is empty. Press “Load and run” or “One order”.',
    'log.stopped': 'Stopped by the user.',
    'ed.log.asmErr': 'The listing has {n} error(s): the store was not loaded.',
    'ed.log.loaded': 'The tape reader loaded {n} words into the store. SCT = 0, Acc = 0, R = 0.',
    'ed.log.editedLoad': 'The listing was edited by hand.',
    'ed.log.title.add': 'Load and run: a + b with a = {a}, b = {b}',
    'ed.log.title.mul': 'Load and run: a × b with a = {a}, b = {b}',
    'ed.log.title.sum': 'Load and run: 1 + … + n with n = {n}',
    'ed.log.title.squares': 'Load and run: squares up to n = {n}',
    'ed.log.title.countdown': 'Load and run: countdown from n = {n}',
    'ed.log.title.max': 'Load and run: largest of {k} numbers',
    'ed.log.title.edited': 'Load and run: the edited listing',
    'ed.log.cont': 'Run from SCT = {s}.',
    'ed.log.fetch': 'Fetch: word {p} → order register: {o}; SCT = {s}.',
    'ed.log.decode': 'Decode: {d}.',
    'ed.log.A': '{k}. [{p}] {o}: Acc = {a} + {m} = {res}',
    'ed.log.S': '{k}. [{p}] {o}: Acc = {a} − {m} = {res}',
    'ed.log.H': '{k}. [{p}] {o}: R = {m}',
    'ed.log.V': '{k}. [{p}] {o}: Acc = {a} + {m} × {r} = {res}',
    'ed.log.N': '{k}. [{p}] {o}: Acc = {a} − {m} × {r} = {res}',
    'ed.log.C': '{k}. [{p}] {o}: Acc = {a} + ({m} AND {r} = {and}) = {res}',
    'ed.log.R': '{k}. [{p}] {o}: Acc = {a} shifted {n} right = {res}',
    'ed.log.L': '{k}. [{p}] {o}: Acc = {a} shifted {n} left = {res}',
    'ed.log.T': '{k}. [{p}] {o}: word {n} = {v}, Acc = 0',
    'ed.log.U': '{k}. [{p}] {o}: word {n} = {v}, Acc keeps {v}',
    'ed.log.E.y': '{k}. [{p}] {o}: Acc = {a} ≥ 0 → jump, SCT = {n}',
    'ed.log.E.n': '{k}. [{p}] {o}: Acc = {a} < 0 → no jump',
    'ed.log.G.y': '{k}. [{p}] {o}: Acc = {a} < 0 → jump, SCT = {n}',
    'ed.log.G.n': '{k}. [{p}] {o}: Acc = {a} ≥ 0 → no jump',
    'ed.log.O': '{k}. [{p}] {o}: the teleprinter prints {v}',
    'ed.log.Z': '{k}. [{p}] {o}: stop',
    'ed.log.overflow': 'Overflow in {o}: the number did not fit and was cut to its lowest bits.',
    'ed.log.more': 'Further orders are not logged (the first {n} are shown).',
    'ed.log.halt': 'The machine stopped after {k} orders. Printed: {out}.',
    'ed.log.limit': 'Limit of {n} orders reached: the run was stopped (endless loop?).',
    'ed.log.halted': 'The machine has stopped. Load the store again or set SCT.',
    'ed.log.set': 'Word {a} changed by hand: {x}.',
    'ed.log.sct': 'SCT set by hand to {s}.',
    'ed.log.restored': 'Built-in listing restored. Press “Load into the store”.',
    'ed.log.err.sct': 'SCT = {s} is outside the store: the machine stops.',
    'ed.log.err.neg': 'Word {p} holds {w}: not an order. The machine stops.',
    'ed.log.err.letter': 'Word {p} holds {o}: not an order of the model. The machine stops.',
    'ed.log.err.addr': 'Word {p}: address {a} is outside the store. The machine stops.',
    'ed.log.err.shift': 'Word {p}: {o} shifts more than 34 places. The machine stops.',

    'ed.dec.A': '{o}: add the number in word {n} to the accumulator',
    'ed.dec.S': '{o}: subtract the number in word {n} from the accumulator',
    'ed.dec.H': '{o}: copy word {n} into the multiplier register R',
    'ed.dec.V': '{o}: multiply word {n} by R and add the product to the accumulator',
    'ed.dec.N': '{o}: multiply word {n} by R and subtract the product from the accumulator',
    'ed.dec.T': '{o}: store the accumulator in word {n}, then clear the accumulator',
    'ed.dec.U': '{o}: store the accumulator in word {n} and keep it',
    'ed.dec.C': '{o}: add (word {n} AND R) to the accumulator (“collate”)',
    'ed.dec.R': '{o}: shift the accumulator {n} places right (÷ 2 each place)',
    'ed.dec.L': '{o}: shift the accumulator {n} places left (× 2 each place)',
    'ed.dec.E': '{o}: if the accumulator ≥ 0, take the next order from word {n}',
    'ed.dec.G': '{o}: if the accumulator < 0, take the next order from word {n}',
    'ed.dec.O': '{o}: print the number in word {n} on the teleprinter',
    'ed.dec.Z': '{o}: stop the machine',
    'ed.dec.bad': 'This word is not an order of the model: the machine stops.',

    'ed.alu.A': 'Acc + word {n}', 'ed.alu.S': 'Acc − word {n}', 'ed.alu.V': 'Acc + word {n} × R', 'ed.alu.N': 'Acc − word {n} × R',
    'ed.alu.C': 'Acc + (word {n} AND R)', 'ed.alu.R': 'Acc shifted {n} places right', 'ed.alu.L': 'Acc shifted {n} places left',
    'ed.alu.H': 'R ← word {n}', 'ed.alu.T': 'word {n} ← Acc, then Acc ← 0', 'ed.alu.U': 'word {n} ← Acc',
    'ed.alu.E': 'Acc ≥ 0? then jump to {n}', 'ed.alu.G': 'Acc < 0? then jump to {n}',

    'ed.svg.tape': 'Tape reader', 'ed.svg.cu': 'Control unit',
    'ed.svg.sct': 'Sequence control (SCT)',
    'ed.svg.fetch': 'FETCH', 'ed.svg.decode': 'DECODE', 'ed.svg.exec': 'EXECUTE', 'ed.svg.stop': 'STOP',
    'ed.svg.order': 'Order register', 'ed.svg.asNumber': 'as a number: {v}',
    'ed.svg.au': 'Arithmetic unit', 'ed.svg.acc': 'Accumulator (Acc)', 'ed.svg.r': 'Multiplier register (R)', 'ed.svg.alu': 'Adder and multiplier',
    'ed.svg.tele': 'Teleprinter', 'ed.svg.printed': 'Lines printed: {n}', 'ed.svg.noTape': 'No tape',
    'ed.svg.mem': 'Store: 8 mercury delay-line tanks × 8 words = 64 words, orders and numbers together',
    'ed.svg.memHint': 'Click a word to change it',
    'ed.svg.tank': 'Tank {n}', 'ed.svg.cell': 'Word {a}',

    'hist.title': 'EDSAC and the stored-program idea',
    'hist.caption': 'EDSAC under construction in Cambridge, 1947: Maurice Wilkes and his team',
    'hist.body':
      '<h3>The idea: a program is data</h3>' +
      '<p>Earlier machines got their orders from outside: Zuse’s Z3 read them from punched film, and ENIAC was set up with cables and switches. In June 1945 John von Neumann wrote the <b>“First Draft of a Report on the EDVAC”</b>, building on discussions with J. Presper Eckert and John Mauchly, the designers of ENIAC. It described a machine that keeps its <b>orders in the same memory as its numbers</b>, as numbers.</p>' +
      '<p>This plan is now called the <b>von Neumann architecture</b>: a memory that holds both program and data; an arithmetic unit; a control unit that fetches orders one after another using a counter (the program counter), decodes them and executes them; and input and output. Because a program is just numbers in memory, a new program can be loaded in seconds, and a program can even compute or change orders, like the “Maximum” example here.</p>' +
      '<h3>EDSAC</h3>' +
      '<p><b>EDSAC</b> (Electronic Delay Storage Automatic Calculator) was built at the <b>University of Cambridge Mathematical Laboratory</b> by a team led by <b>Maurice Wilkes</b> (1913–2010). Wilkes read the EDVAC report in 1946 and visited the Moore School in Philadelphia, where ENIAC had been built. On <b>6 May 1949</b> EDSAC ran its first program, which printed a table of squares.</p>' +
      '<p>The <b>Manchester “Baby”</b> had run the first stored program a little earlier, on 21 June 1948, but it was an experimental machine. EDSAC was the first stored-program computer to give a <b>regular computing service</b> to its users: scientists of the university brought their problems on paper tape.</p>' +
      '<h3>How it worked</h3>' +
      '<ul>' +
      '<li><b>Memory of mercury delay lines.</b> Each “tank” was a long tube of mercury. Bits travelled through it as sound pulses; at the far end they were turned back into electric pulses, amplified and sent in again, so they circulated all the time. A word could only be read when it came round to the end of the tube. EDSAC’s engineers also watched the contents of the store as dots on monitor tubes (CRTs).</li>' +
      '<li><b>Short and long words.</b> Numbers were binary fractions in 17-bit or 35-bit words; an order took one short word: a letter, an address and a length bit. Orders were written with letters, as in this model: A for add, T for transfer, E and G for conditional jumps, O for output, Z for stop.</li>' +
      '<li><b>Input and output.</b> Programs and data came in on five-hole paper tape; results were printed by a teleprinter.</li>' +
      '</ul>' +
      '<h3>The first programming tools</h3>' +
      '<p><b>David Wheeler</b> wrote the <b>initial orders</b>: a short program, fixed in the machine, that read a program from tape, turned the letters and decimal addresses into binary orders and put them into the store. It was an early form of an assembler and loader. The Cambridge team also built a <b>library of subroutines</b> and the “Wheeler jump” for calling them. In 1951 Wilkes, Wheeler and Stanley Gill published “The Preparation of Programs for an Electronic Digital Computer”, the first book on programming.</p>' +
      '<h3>Legacy</h3>' +
      '<p>EDSAC worked until 1958 and was followed by EDSAC 2. It was used for many kinds of science; for example, John Kendrew used it in his work on the structure of the protein myoglobin, for which he shared the 1962 Nobel Prize in Chemistry. The company J. Lyons &amp; Co. built LEO I, the first computer for business work, on the EDSAC design. Maurice Wilkes received the Turing Award in 1967. Volunteers at The National Museum of Computing at Bletchley Park have been building a working reconstruction of EDSAC.</p>' +
      '<p>Almost every computer today, from a phone to a supercomputer, still follows the same plan: a program stored in memory and a processor that repeats <b>fetch – decode – execute</b>.</p>'
  },
  ru: {
    'dev.pageTitle': 'EDSAC — модели ранних вычислительных устройств',
    'dev.title': 'EDSAC: архитектура фон Неймана',
    'dev.subtitle': 'Кембридж, 1949: программа и данные в одной памяти, цикл «выборка – декодирование – выполнение» (архитектура фон Неймана)',
    'hint.manual': 'Команды и числа хранятся в одной памяти. Следите, как каждая команда переходит из памяти в регистр команды (выборка), получает смысл (декодирование) и действует (выполнение). Щёлкните по любому слову памяти, чтобы изменить его: записать команду или число.',
    'section.controls': 'Программа', 'section.listing': 'Текст программы (содержимое памяти)', 'section.result': 'Регистры и результат', 'section.log': 'Журнал операций',

    'ed.mode.label': 'Показывать слова памяти как:',
    'ed.mode.auto': 'команды и числа', 'ed.mode.dec': 'только числа', 'ed.mode.bin': 'двоичный код (17 бит)',
    'ed.editedNote': 'Текст программы изменён вручную: поля ввода не используются и встроенной проверки нет. Кнопка «Вернуть текст» восстановит встроенную программу.',

    'btn.run': 'Загрузить и запустить', 'btn.step': 'Одна команда', 'btn.cont': 'Пуск с SCT',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'btn.load': 'Загрузить в память', 'btn.restore': 'Вернуть текст', 'btn.setWord': 'Записать', 'btn.setSct': 'Задать SCT',
    'stepmode.label': 'По шагам: выборка, декодирование, выполнение (один этап на щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',

    'ed.prog.add': 'Сложение', 'ed.prog.mul': 'Умножение', 'ed.prog.sum': 'Сумма (цикл)', 'ed.prog.squares': 'Квадраты',
    'ed.prog.countdown': 'Обратный отсчёт', 'ed.prog.max': 'Максимум (самоизменение)',
    'ed.hint.add': 'Простейшая программа: A прибавляет слово к аккумулятору, T записывает аккумулятор в память и очищает его, O печатает, Z останавливает. Команды 0–4 и числа 10–12 лежат в одной памяти.',
    'ed.hint.mul': 'H помещает a в регистр множителя R, V умножает b на R и прибавляет произведение к аккумулятору. В EDSAC был аппаратный умножитель, поэтому он быстро решал научные задачи.',
    'ed.hint.sum': 'Цикл: прибавить k к сумме, уменьшить k на 1 и, пока k ≥ 1, вернуться назад командой E (переход, если Акк ≥ 0). Счётчик k — просто число в памяти.',
    'ed.hint.squares': 'Как первая программа EDSAC 6 мая 1949 года, напечатавшая таблицу квадратов. H и V вычисляют i × i, O печатает, G (переход, если Акк < 0) повторяет, пока i ≤ n.',
    'ed.hint.countdown': 'Печатает n, n − 1, …, 0. U записывает новый счётчик, но оставляет его в аккумуляторе, и E сразу его проверяет.',
    'ed.hint.max': 'Ищет наибольшее число в списке в словах 40, 41, … Команда 6 читает очередное число. Чтобы идти по списку, программа прибавляет 1 к самой команде 6: A 41 превращается в A 42, A 43… Команда — это просто число!',
    'ed.in.add.a': 'a', 'ed.in.add.b': 'b', 'ed.in.mul.a': 'a', 'ed.in.mul.b': 'b',
    'ed.in.sum.n': 'n (0–300)', 'ed.in.squares.n': 'n (1–40)', 'ed.in.countdown.n': 'n (0–30)',
    'ed.in.max.list': 'Список: от 1 до 16 целых чисел через запятую или пробел',
    'ed.err.in.word': 'Введите целые числа от −65 536 до 65 535 (одно 17-битное слово).',
    'ed.err.in.sum': 'Введите целое n от 0 до 300.',
    'ed.err.in.squares': 'Введите целое n от 1 до 40.',
    'ed.err.in.countdown': 'Введите целое n от 0 до 30.',
    'ed.err.in.list': 'Введите от 1 до 16 целых чисел от −65 536 до 65 535.',
    'ed.err.in.fit.add': 'Сумма a + b должна помещаться в одно слово (−65 536 … 65 535).',
    'ed.err.in.fit.mul': 'Произведение a × b должно помещаться в одно слово (−65 536 … 65 535).',

    'ed.cm.add': 'Акк = Акк + a (сначала Акк = 0)|Акк = Акк + b|слово 12 = Акк, затем Акк = 0|печать слова 12|стоп|a|b|c = a + b',
    'ed.cm.mul': 'R = a (регистр множителя)|Акк = Акк + b × R|слово 12 = Акк, затем Акк = 0|печать слова 12|стоп|a|b|c = a × b',
    'ed.cm.sum': 'очистить Акк (запись в запасное слово 23)|Акк = сумма|Акк = сумма + k|сумма = сумма + k, Акк = 0|Акк = k|Акк = k − 1|k = k − 1 (Акк сохраняется)|Акк = k − 1|если k − 1 ≥ 0 (k ≥ 1), на 0|очистить Акк|печать суммы|стоп|k: счётчик, сначала n|сумма|константа 1|запасное слово',
    'ed.cm.squares': 'очистить Акк|R = i|Акк = i × i|слово 23 = i², Акк = 0|печать i²|Акк = i|Акк = i + 1|i = i + 1 (Акк сохраняется)|Акк = i − n|Акк = i − n − 1|если < 0 (i ≤ n), на 0|стоп|i, сначала 1|n|константа 1|i²|запасное слово',
    'ed.cm.countdown': 'очистить Акк|печать k|Акк = k|Акк = k − 1|k = k − 1 (Акк сохраняется)|если k ≥ 0, на 0|стоп|k, сначала n|константа 1|запасное слово',
    'ed.cm.max': 'Акк = первое число|max = первое число, Акк = 0|Акк = сколько осталось|Акк = осталось − 1|если < 0 (больше нет), на 16|осталось − 1, Акк = 0|ЭТА КОМАНДА МЕНЯЕТСЯ: Акк = очередное x|Акк = x − max|если x < max, на 11|Акк = x|max = x, Акк = 0|очистить Акк|Акк = команда 6 как число|+ 1: её адрес растёт на 1|записать новую команду в слово 6|Акк = 0 ≥ 0: всегда на 2|очистить Акк|печать max|стоп|max|сколько осталось|константа 1|запасное слово|здесь начинается список',

    'ed.err.line': 'Строка {l}: {e}',
    'ed.err.range': '«{s}» не помещается в слово (−65 536 … 65 535)',
    'ed.err.syntax': 'не удаётся прочитать «{s}»: напишите команду, например A 20, или целое число',
    'ed.err.letter': '«{c}» — не команда этой модели (см. систему команд)',
    'ed.err.needAddr': 'команде {c} нужен адрес, например {c} 20',
    'ed.err.shift': '{s}: сдвиг бывает от 0 до 34 разрядов',
    'ed.err.addr': 'адрес {a} вне памяти (0–63)',
    'ed.err.empty': 'слово пустое',
    'ed.err.where': 'Строка {l}: адрес {a} вне памяти (0–63).',
    'ed.err.dup': 'Строка {l}: слово {a} уже задано в строке {m}.',
    'ed.err.more': '… и ещё ошибок: {n}.',
    'ed.err.nothing': 'Текст программы пуст: загружать нечего.',
    'ed.err.wAddr': 'Адрес слова — целое число от 0 до 63.',

    'ed.codes.title': 'Система команд и формат текста',
    'ed.codes.body':
      '<table>' +
      '<tr><td>A n</td><td>Акк = Акк + слово n</td></tr>' +
      '<tr><td>S n</td><td>Акк = Акк − слово n</td></tr>' +
      '<tr><td>H n</td><td>R = слово n (регистр множителя)</td></tr>' +
      '<tr><td>V n</td><td>Акк = Акк + слово n × R</td></tr>' +
      '<tr><td>N n</td><td>Акк = Акк − слово n × R</td></tr>' +
      '<tr><td>T n</td><td>слово n = Акк, затем Акк = 0</td></tr>' +
      '<tr><td>U n</td><td>слово n = Акк (Акк сохраняется)</td></tr>' +
      '<tr><td>C n</td><td>Акк = Акк + (слово n И R), поразрядно</td></tr>' +
      '<tr><td>R n / L n</td><td>сдвиг Акк на n разрядов вправо (÷ 2ⁿ) / влево (× 2ⁿ)</td></tr>' +
      '<tr><td>E n</td><td>если Акк ≥ 0, переход: SCT = n</td></tr>' +
      '<tr><td>G n</td><td>если Акк &lt; 0, переход: SCT = n</td></tr>' +
      '<tr><td>O n</td><td>печать слова n на телепринтере</td></tr>' +
      '<tr><td>Z</td><td>стоп</td></tr>' +
      '</table>' +
      '<p>Одно слово в строке: <code>адрес: команда</code> или <code>адрес: число</code>, например <code>5: A 20</code> или <code>20: -7</code>. Без адреса слово попадает в следующий адрес. Текст после «;» — комментарий. Буквы команд латинские (русские А, С, Е, Н, О, Т и др. тоже понимаются).</p>' +
      '<p>Модель использует целые 17-битные числа (−65 536 … 65 535); аккумулятор — 35 бит. Настоящий EDSAC работал с двоичными дробями в 17- и 35-битных словах, а его аккумулятор имел 71 бит. В модели команда — это число <i>код буквы × 1024 + адрес</i>: A 20 = 28 × 1024 + 20 = 28 692 (коды букв — 5-битные коды телепринтера EDSAC, P = 0 … A = 28 … V = 31). Настоящая команда O печатала один символ; модель печатает число целиком.</p>',

    'ed.word.title': 'Изменить память или SCT вручную',
    'ed.word.addr': 'Слово (0–63)', 'ed.word.val': 'Новое содержимое: команда (A 20) или число',
    'ed.word.sct': 'SCT (0–63)',
    'ed.word.none': 'Щёлкните по слову памяти.',
    'ed.word.info': 'Слово {a}\nкак число: {v}\nкак команда: {o}\nдвоичный код: {b}',
    'ed.word.notOrder': '(не выполнима: машина остановится)',
    'ed.word.noLetter': '— (отрицательные числа не являются командами)',

    'res.sct': 'SCT (следующая команда)', 'res.count': 'Выполнено команд', 'res.order': 'Регистр команды',
    'res.acc': 'Аккумулятор', 'res.r': 'Регистр множителя R', 'res.print': 'Напечатано телепринтером',
    'res.expected': 'Ожидаемая печать (вычислено на JavaScript)',
    'res.nothing': '(пока ничего не напечатано)',
    'res.exp.none': '— (для изменённого текста встроенной проверки нет)',
    'ed.exp.add': 'печать {a} + {b}', 'ed.exp.mul': 'печать {a} × {b}', 'ed.exp.sum': 'печать 1 + 2 + … + {n}',
    'ed.exp.squares': 'печать 1², 2², …, {n}²', 'ed.exp.countdown': 'печать {n}, …, 1, 0', 'ed.exp.max': 'печать наибольшего из {k} чисел',

    'status.match': '✓ Остановка по Z после {n} команд. Напечатанное совпадает с ожидаемым.',
    'status.mismatch': '✗ Остановка по Z, но напечатанное отличается от ожидаемого.',
    'status.haltManual': 'Остановка по Z. Память или SCT менялись вручную, поэтому проверки нет.',
    'status.haltNoCheck': 'Остановка по Z. Для изменённого текста встроенной проверки нет.',
    'status.err.sct': 'Остановка: SCT = {s} вне памяти (0–63).',
    'status.err.neg': 'Остановка: в слове {p} число {w}, отрицательное число не является командой. Может быть, программа «вбежала» в данные?',
    'status.err.letter': 'Остановка: в слове {p} записано {o}, это не команда модели. Может быть, программа «вбежала» в данные?',
    'status.err.addr': 'Остановка: команда в слове {p} ссылается на адрес {a} вне памяти (0–63).',
    'status.err.shift': 'Остановка: сдвиг в слове {p} ({o}) больше 34 разрядов.',
    'status.limit': '⚠ {n} команд, а Z так и не встретилась: запуск остановлен. Может быть, программа зациклилась?',
    'status.stopped': 'Выполнение остановлено.',
    'status.notLoaded': 'Память не загружена: исправьте текст программы и нажмите «Загрузить в память».',
    'status.ready': 'Загружено. Нажмите «Загрузить и запустить», «Пуск с SCT» или «Одна команда».',
    'status.midway': 'Машина ещё не остановилась: нажмите «Одна команда» или «Пуск с SCT».',
    'status.running': 'Выполняется…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',

    'log.empty': 'Журнал пуст. Нажмите «Загрузить и запустить» или «Одна команда».',
    'log.stopped': 'Остановлено пользователем.',
    'ed.log.asmErr': 'В тексте программы ошибок: {n}. Память не загружена.',
    'ed.log.loaded': 'Устройство ввода загрузило в память слов: {n}. SCT = 0, Акк = 0, R = 0.',
    'ed.log.editedLoad': 'Текст программы изменён вручную.',
    'ed.log.title.add': 'Загрузка и пуск: a + b при a = {a}, b = {b}',
    'ed.log.title.mul': 'Загрузка и пуск: a × b при a = {a}, b = {b}',
    'ed.log.title.sum': 'Загрузка и пуск: 1 + … + n при n = {n}',
    'ed.log.title.squares': 'Загрузка и пуск: квадраты до n = {n}',
    'ed.log.title.countdown': 'Загрузка и пуск: обратный отсчёт от n = {n}',
    'ed.log.title.max': 'Загрузка и пуск: наибольшее из {k} чисел',
    'ed.log.title.edited': 'Загрузка и пуск: изменённый текст программы',
    'ed.log.cont': 'Пуск с SCT = {s}.',
    'ed.log.fetch': 'Выборка: слово {p} → регистр команды: {o}; SCT = {s}.',
    'ed.log.decode': 'Декодирование: {d}.',
    'ed.log.A': '{k}. [{p}] {o}: Акк = {a} + {m} = {res}',
    'ed.log.S': '{k}. [{p}] {o}: Акк = {a} − {m} = {res}',
    'ed.log.H': '{k}. [{p}] {o}: R = {m}',
    'ed.log.V': '{k}. [{p}] {o}: Акк = {a} + {m} × {r} = {res}',
    'ed.log.N': '{k}. [{p}] {o}: Акк = {a} − {m} × {r} = {res}',
    'ed.log.C': '{k}. [{p}] {o}: Акк = {a} + ({m} И {r} = {and}) = {res}',
    'ed.log.R': '{k}. [{p}] {o}: Акк = {a}, сдвиг вправо на {n} = {res}',
    'ed.log.L': '{k}. [{p}] {o}: Акк = {a}, сдвиг влево на {n} = {res}',
    'ed.log.T': '{k}. [{p}] {o}: слово {n} = {v}, Акк = 0',
    'ed.log.U': '{k}. [{p}] {o}: слово {n} = {v}, в Акк остаётся {v}',
    'ed.log.E.y': '{k}. [{p}] {o}: Акк = {a} ≥ 0 → переход, SCT = {n}',
    'ed.log.E.n': '{k}. [{p}] {o}: Акк = {a} < 0 → перехода нет',
    'ed.log.G.y': '{k}. [{p}] {o}: Акк = {a} < 0 → переход, SCT = {n}',
    'ed.log.G.n': '{k}. [{p}] {o}: Акк = {a} ≥ 0 → перехода нет',
    'ed.log.O': '{k}. [{p}] {o}: телепринтер печатает {v}',
    'ed.log.Z': '{k}. [{p}] {o}: стоп',
    'ed.log.overflow': 'Переполнение в {o}: число не поместилось и было обрезано до младших разрядов.',
    'ed.log.more': 'Дальнейшие команды не записываются (показаны первые {n}).',
    'ed.log.halt': 'Машина остановилась после {k} команд. Напечатано: {out}.',
    'ed.log.limit': 'Достигнут предел в {n} команд: выполнение остановлено (бесконечный цикл?).',
    'ed.log.halted': 'Машина остановлена. Загрузите память заново или задайте SCT.',
    'ed.log.set': 'Слово {a} изменено вручную: {x}.',
    'ed.log.sct': 'SCT задан вручную: {s}.',
    'ed.log.restored': 'Встроенный текст программы восстановлен. Нажмите «Загрузить в память».',
    'ed.log.err.sct': 'SCT = {s} вне памяти: машина останавливается.',
    'ed.log.err.neg': 'В слове {p} число {w}: это не команда. Машина останавливается.',
    'ed.log.err.letter': 'В слове {p} записано {o}: это не команда модели. Машина останавливается.',
    'ed.log.err.addr': 'Слово {p}: адрес {a} вне памяти. Машина останавливается.',
    'ed.log.err.shift': 'Слово {p}: {o} — сдвиг больше 34 разрядов. Машина останавливается.',

    'ed.dec.A': '{o}: прибавить число из слова {n} к аккумулятору',
    'ed.dec.S': '{o}: вычесть число из слова {n} из аккумулятора',
    'ed.dec.H': '{o}: скопировать слово {n} в регистр множителя R',
    'ed.dec.V': '{o}: умножить слово {n} на R и прибавить произведение к аккумулятору',
    'ed.dec.N': '{o}: умножить слово {n} на R и вычесть произведение из аккумулятора',
    'ed.dec.T': '{o}: записать аккумулятор в слово {n}, затем очистить аккумулятор',
    'ed.dec.U': '{o}: записать аккумулятор в слово {n} и сохранить его',
    'ed.dec.C': '{o}: прибавить (слово {n} И R) к аккумулятору («сопоставление»)',
    'ed.dec.R': '{o}: сдвинуть аккумулятор на {n} разрядов вправо (÷ 2 за разряд)',
    'ed.dec.L': '{o}: сдвинуть аккумулятор на {n} разрядов влево (× 2 за разряд)',
    'ed.dec.E': '{o}: если аккумулятор ≥ 0, взять следующую команду из слова {n}',
    'ed.dec.G': '{o}: если аккумулятор < 0, взять следующую команду из слова {n}',
    'ed.dec.O': '{o}: напечатать число из слова {n} на телепринтере',
    'ed.dec.Z': '{o}: остановить машину',
    'ed.dec.bad': 'Это слово не является командой модели: машина останавливается.',

    'ed.alu.A': 'Акк + слово {n}', 'ed.alu.S': 'Акк − слово {n}', 'ed.alu.V': 'Акк + слово {n} × R', 'ed.alu.N': 'Акк − слово {n} × R',
    'ed.alu.C': 'Акк + (слово {n} И R)', 'ed.alu.R': 'Акк, сдвиг вправо на {n}', 'ed.alu.L': 'Акк, сдвиг влево на {n}',
    'ed.alu.H': 'R ← слово {n}', 'ed.alu.T': 'слово {n} ← Акк, затем Акк ← 0', 'ed.alu.U': 'слово {n} ← Акк',
    'ed.alu.E': 'Акк ≥ 0? тогда переход на {n}', 'ed.alu.G': 'Акк < 0? тогда переход на {n}',

    'ed.svg.tape': 'Ввод с перфоленты', 'ed.svg.cu': 'Устройство управления',
    'ed.svg.sct': 'Счётчик команд (SCT)',
    'ed.svg.fetch': 'ВЫБОРКА', 'ed.svg.decode': 'ДЕКОДИРОВАНИЕ', 'ed.svg.exec': 'ВЫПОЛНЕНИЕ', 'ed.svg.stop': 'СТОП',
    'ed.svg.order': 'Регистр команды', 'ed.svg.asNumber': 'как число: {v}',
    'ed.svg.au': 'Арифметическое устройство', 'ed.svg.acc': 'Аккумулятор (Акк)', 'ed.svg.r': 'Регистр множителя (R)', 'ed.svg.alu': 'Сумматор и умножитель',
    'ed.svg.tele': 'Телепринтер', 'ed.svg.printed': 'Напечатано строк: {n}', 'ed.svg.noTape': 'Ленты нет',
    'ed.svg.mem': 'Память: 8 ртутных линий задержки × 8 слов = 64 слова, команды и числа вместе',
    'ed.svg.memHint': 'Щёлкните по слову, чтобы изменить его',
    'ed.svg.tank': 'Линия {n}', 'ed.svg.cell': 'Слово {a}',

    'hist.title': 'EDSAC и идея хранимой программы',
    'hist.caption': 'Постройка EDSAC в Кембридже, 1947 год: Морис Уилкс и его команда',
    'hist.body':
      '<h3>Идея: программа — это данные</h3>' +
      '<p>Более ранние машины получали команды извне: Z3 Цузе читал их с перфорированной плёнки, а ENIAC настраивали кабелями и переключателями. В июне 1945 года Джон фон Нейман написал <b>«Первый проект отчёта о EDVAC»</b>, опираясь на обсуждения с Дж. Преспером Эккертом и Джоном Мокли — создателями ENIAC. В нём описана машина, которая хранит <b>команды в той же памяти, что и числа</b>, причём сами команды записаны числами.</p>' +
      '<p>Такую схему сейчас называют <b>архитектурой фон Неймана</b>: память, в которой лежат и программа, и данные; арифметическое устройство; устройство управления, которое по счётчику команд выбирает команды одну за другой, декодирует и выполняет их; устройства ввода и вывода. Раз программа — это просто числа в памяти, новую программу можно загрузить за секунды, а программа может даже вычислять и изменять команды, как пример «Максимум» в этой модели.</p>' +
      '<h3>EDSAC</h3>' +
      '<p><b>EDSAC</b> (Electronic Delay Storage Automatic Calculator — «электронный автоматический вычислитель с памятью на линиях задержки») построила в <b>Математической лаборатории Кембриджского университета</b> команда под руководством <b>Мориса Уилкса</b> (1913–2010). Уилкс прочитал отчёт о EDVAC в 1946 году и побывал в Школе Мура в Филадельфии, где был построен ENIAC. <b>6 мая 1949 года</b> EDSAC выполнил первую программу: она напечатала таблицу квадратов.</p>' +
      '<p>Манчестерская машина <b>«Бэби»</b> выполнила первую хранимую программу немного раньше, 21 июня 1948 года, но это была экспериментальная машина. EDSAC стал первым компьютером с хранимой программой, который <b>регулярно обслуживал</b> пользователей: учёные университета приносили свои задачи на перфоленте.</p>' +
      '<h3>Как он работал</h3>' +
      '<ul>' +
      '<li><b>Память на ртутных линиях задержки.</b> Каждая «линия» (tank) была длинной трубкой с ртутью. Биты бежали по ней звуковыми импульсами; на другом конце они снова превращались в электрические, усиливались и посылались обратно, так что всё время циркулировали. Слово можно было прочитать, только когда оно подходило к концу трубки. Инженеры EDSAC видели содержимое памяти в виде точек на контрольных электронно-лучевых трубках.</li>' +
      '<li><b>Короткие и длинные слова.</b> Числа были двоичными дробями в словах из 17 или 35 бит; команда занимала одно короткое слово: буква, адрес и бит длины. Команды записывались буквами, как в этой модели: A — сложение, T — пересылка в память, E и G — условные переходы, O — вывод, Z — стоп.</li>' +
      '<li><b>Ввод и вывод.</b> Программы и данные вводились с пятидорожечной перфоленты, результаты печатал телепринтер.</li>' +
      '</ul>' +
      '<h3>Первые инструменты программиста</h3>' +
      '<p><b>Дэвид Уилер</b> написал <b>начальные команды</b> (initial orders) — короткую программу, встроенную в машину, которая читала программу с ленты, переводила буквы и десятичные адреса в двоичные команды и помещала их в память. Это была ранняя форма ассемблера и загрузчика. Кембриджская команда создала также <b>библиотеку подпрограмм</b> и способ их вызова — «прыжок Уилера». В 1951 году Уилкс, Уилер и Стэнли Гилл выпустили книгу «Подготовка программ для электронной цифровой вычислительной машины» — первую книгу о программировании.</p>' +
      '<h3>Наследие</h3>' +
      '<p>EDSAC работал до 1958 года, его сменил EDSAC 2. На нём решали самые разные научные задачи; например, Джон Кендрю использовал его в работе над строением белка миоглобина, за которую он разделил Нобелевскую премию по химии 1962 года. Компания J. Lyons &amp; Co. построила по образцу EDSAC машину LEO I — первый компьютер для деловых задач. Морис Уилкс получил премию Тьюринга в 1967 году. Добровольцы Национального музея вычислительной техники в Блетчли-парке строят действующую реконструкцию EDSAC.</p>' +
      '<p>Почти каждый современный компьютер, от телефона до суперкомпьютера, устроен по той же схеме: программа хранится в памяти, а процессор повторяет цикл <b>выборка – декодирование – выполнение</b>.</p>'
  }
});
