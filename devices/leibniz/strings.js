/* Leibniz stepped reckoner page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Leibniz stepped reckoner — Models of Early Computing Devices',
    'dev.title': 'Leibniz stepped reckoner',
    'dev.subtitle': 'Stepped-drum calculating machine, G. W. Leibniz, 1672–1694',
    'hint.manual': 'Try it by hand: drag a small gear along its stepped drum (or use ▲ ▼) to set a digit, turn the crank with + or −, or click a number on the multiplier dial to make that many turns (black: add, red: subtract). Shift the setting section with the arrows.',
    'section.controls': 'Calculation', 'section.result': 'Registers and result', 'section.log': 'Operation log',
    'op.add': 'Add', 'op.sub': 'Subtract', 'op.mul': 'Multiply', 'op.div': 'Divide',
    'op.hint.add': 'Set the first number on the dials and turn the crank forward once; then set the second number and turn forward again.',
    'op.hint.sub': 'Put the first number into the result register with a forward turn, set the second number and turn the crank backward (red numbers on the dial).',
    'op.hint.mul': 'Set the multiplicand. For each digit of the multiplier, shift the setting section to its place, put the stylus into that hole of the multiplier dial and turn the crank until it stops.',
    'op.hint.div': 'Put the dividend into the result register and set the divisor. At each position, compare: while the remainder is not smaller than the divisor, turn backward once. The machine has no revolution counter, so the operator writes each quotient digit on paper.',
    'lbl.a.add': 'First addend (≤ 8 digits)', 'lbl.b.add': 'Second addend',
    'lbl.a.sub': 'Minuend (≤ 8 digits)', 'lbl.b.sub': 'Subtrahend',
    'lbl.a.mul': 'Multiplicand (≤ 8 digits)', 'lbl.b.mul': 'Multiplier (≤ 8 digits)',
    'lbl.a.div': 'Dividend (≤ 8 digits)', 'lbl.b.div': 'Divisor',
    'btn.run': 'Calculate', 'btn.example': 'Example', 'btn.clear': 'Clear the machine',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one crank turn per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'res.set': 'Set on the dials', 'res.pos': 'Setting section position', 'res.posVal': '{p} (× {m})',
    'res.result': 'Result register (16 digits)',
    'res.quot': 'Quotient (written on paper)', 'res.rem': 'Remainder (result register)',
    'res.expected': 'Calculator check', 'res.none': '—', 'res.divExp': '{q}, remainder {r}',
    'status.match': '✓ The machine agrees with the calculator.',
    'status.mismatch': '✗ The result differs from the calculator.',
    'status.negative': 'The answer {v} is negative. The register passed through zero and shows the ten’s complement (10¹⁶ − |answer|).',
    'status.stopped': 'The calculation was stopped.',
    'status.running': 'Calculating…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',
    'err.range': 'Enter whole numbers of up to 8 digits: the setting section has 8 dials.',
    'err.div0': 'Division by zero is impossible: the remainder would never become smaller than the divisor.',
    'log.empty': 'The log is empty. Press “Calculate”, or work the machine by hand.',
    'log.stopped': 'Stopped by the user.',
    'log.done': 'Done.',

    'lb.place.0': 'units', 'lb.place.1': 'tens', 'lb.place.2': 'hundreds', 'lb.place.3': 'thousands',
    'lb.place.4': 'ten thousands', 'lb.place.5': 'hundred thousands', 'lb.place.6': 'millions', 'lb.place.7': 'ten millions',
    'lb.title.add': '{a} + {b}', 'lb.title.sub': '{a} − {b}', 'lb.title.mul': '{a} × {b}', 'lb.title.div': '{a} ÷ {b}',
    'lb.clearAll': 'Clear the machine: dials and result register to zero, setting section to position 0.',
    'lb.set': 'Set the dials to {n}: each small gear moves along its drum and now meets as many ridges as its digit.',
    'lb.dial': 'Stylus into black hole {n} of the multiplier dial.',
    'lb.dialRed': 'Stylus into red hole {n} of the multiplier dial: the crank turns backward.',
    'lb.turn.plus': 'Crank forward (+) at position {p}: result {r}.',
    'lb.turn.minus': 'Crank backward (−) at position {p}: result {r}.',
    'lb.wrap': 'The result register passed through zero.',
    'lb.shift': 'Shift the setting section to position {p}: the set number now acts on the result × {m}.',
    'lb.mul.digit': 'Multiplier digit {d} ({place}): stylus into hole {d}, the crank makes {d} turns and stops.',
    'lb.mul.zero': 'Multiplier digit 0 ({place}): no turns.',
    'lb.back': 'Return the setting section to position 0.',
    'lb.div.load': 'The dividend is now in the result register.',
    'lb.div.pos': 'Position {p}: subtract the divisor × 10^{p} = {d} while the remainder is not smaller.',
    'lb.div.less': 'Remainder {r} < {d}: stop at this position.',
    'lb.div.digit': 'Quotient digit ({place}): {q}. Write it down.',
    'lb.div.done': 'Quotient {q} is on the paper, remainder {r} is in the result register.',
    'lb.sub.neg': 'The answer {v} is negative: the machine shows its complement.',
    'lb.clearR': 'Clear the result register (wing nut).',
    'lb.clearS': 'Set all dials to zero.',
    'lb.m.set': 'Dial of the {place} set to {d}; the dials show {n}.',
    'lb.m.turnsP': '{n} forward turn(s) at position {p}: result {r}.',
    'lb.m.turnsM': '{n} backward turn(s) at position {p}: result {r}.',
    'lb.m.shift': 'Setting section shifted to position {p} (× {m}).',
    'lb.note.quot': 'Quotient:',

    'lb.svg.acc': 'Result register (accumulator), 16 digits',
    'lb.svg.setting': 'Setting section: 8 stepped drums',
    'lb.svg.notes': 'Paper',
    'lb.svg.crank': '+ forward · − backward',
    'lb.svg.dial': 'Multiplier dial',
    'lb.svg.dial2': 'black: add · red: subtract',
    'lb.svg.clearSet': 'Dials to zero',
    'lb.svg.plus': 'One crank turn forward: add',
    'lb.svg.minus': 'One crank turn backward: subtract',
    'lb.svg.left': 'Shift the setting section one place left (position + 1)',
    'lb.svg.right': 'Shift the setting section one place right (position − 1)',
    'lb.svg.clearR': 'Clear the result register',
    'lb.svg.holeB': '{n} turns forward',
    'lb.svg.holeR': '{n} turns backward',
    'lb.svg.pos': 'Position: {p}',

    'hist.title': 'The Leibniz stepped reckoner',
    'hist.caption': 'The surviving stepped reckoner, Gottfried Wilhelm Leibniz Library, Hanover.',
    'hist.body':
      '<h3>The inventor</h3>' +
      '<p>Gottfried Wilhelm Leibniz (1646–1716), the German philosopher and mathematician, had the idea for a calculating machine in Paris in 1672. Pascal’s machine could only add and subtract; Leibniz wanted one that would also multiply and divide. On 1 February 1673 he showed a wooden model to the Royal Society in London. Brass machines were built by craftsmen over the following decades, and work on them went on for the rest of his life.</p>' +
      '<h3>The stepped drum</h3>' +
      '<p>The key invention is the stepped drum (the “Leibniz wheel”): a cylinder with nine ridges of increasing length, 1 to 9. A small gear slides along the drum. Where it stands decides how many ridges it meets during one turn of the drum, so it turns by 0 to 9 steps. Setting a digit simply means moving the gear. One turn of the crank turns all eight drums at once and adds the whole set number to the result register.</p>' +
      '<ul>' +
      '<li>The setting section (8 digits) slides along the 16-digit result register, so the number can be added as units, tens, hundreds… On the real machine a second crank at the left end shifts it.</li>' +
      '<li>The multiplier dial with ten holes limits the number of turns: put the stylus into hole 7 and the crank stops after 7 turns. Turning backward (red numbers) subtracts.</li>' +
      '<li>There is no revolution counter: in division the operator writes down each quotient digit.</li>' +
      '</ul>' +
      '<h3>Fate and legacy</h3>' +
      '<p>A design flaw in the tens-carry mechanism, together with the limits of 17th-century metalwork, kept the machine from working reliably. The surviving machine (about 67 cm long, brass and steel in an oak case) lay forgotten in an attic in Göttingen until 1876; it was restored in 1894–1896 and is kept in Hanover. The stepped drum, however, lived on: it drove the Thomas arithmometer (1820), the first commercially successful calculator, and mechanical calculators up to the 20th century.</p>' +
      '<p>Leibniz also described the binary number system (published in 1703) — the arithmetic of 0 and 1 on which every digital computer works today.</p>'
  },
  ru: {
    'dev.pageTitle': 'Машина Лейбница — модели ранних вычислительных устройств',
    'dev.title': 'Машина Лейбница',
    'dev.subtitle': 'Вычислительная машина со ступенчатыми валиками, Г. В. Лейбниц, 1672–1694',
    'hint.manual': 'Попробуйте вручную: двигайте шестерёнку вдоль ступенчатого валика (или нажимайте ▲ ▼), чтобы набрать цифру; крутите ручку кнопками + и −, или щёлкните число на диске множителя — ручка сделает столько оборотов (чёрные — сложение, красные — вычитание). Стрелки сдвигают установочную часть.',
    'section.controls': 'Вычисление', 'section.result': 'Счётчик и результат', 'section.log': 'Журнал операций',
    'op.add': 'Сложение', 'op.sub': 'Вычитание', 'op.mul': 'Умножение', 'op.div': 'Деление',
    'op.hint.add': 'Наберите первое число и сделайте один оборот ручки вперёд; затем наберите второе число и снова поверните вперёд.',
    'op.hint.sub': 'Перенесите первое число в счётчик результата оборотом вперёд, наберите второе число и поверните ручку назад (красные числа на диске).',
    'op.hint.mul': 'Наберите множимое. Для каждой цифры множителя сдвиньте установочную часть в её разряд, вставьте штифт в это отверстие диска множителя и крутите ручку, пока она не остановится.',
    'op.hint.div': 'Перенесите делимое в счётчик результата и наберите делитель. В каждом положении сравнивайте: пока остаток не меньше делителя, делайте один оборот назад. Счётчика оборотов у машины нет, поэтому каждую цифру частного вычислитель записывает на бумаге.',
    'lbl.a.add': 'Первое слагаемое (≤ 8 цифр)', 'lbl.b.add': 'Второе слагаемое',
    'lbl.a.sub': 'Уменьшаемое (≤ 8 цифр)', 'lbl.b.sub': 'Вычитаемое',
    'lbl.a.mul': 'Множимое (≤ 8 цифр)', 'lbl.b.mul': 'Множитель (≤ 8 цифр)',
    'lbl.a.div': 'Делимое (≤ 8 цифр)', 'lbl.b.div': 'Делитель',
    'btn.run': 'Вычислить', 'btn.example': 'Пример', 'btn.clear': 'Обнулить машину',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'По шагам (один оборот ручки за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'res.set': 'Набрано', 'res.pos': 'Положение установочной части', 'res.posVal': '{p} (× {m})',
    'res.result': 'Счётчик результата (16 разрядов)',
    'res.quot': 'Частное (записано на бумаге)', 'res.rem': 'Остаток (счётчик результата)',
    'res.expected': 'Проверка калькулятором', 'res.none': '—', 'res.divExp': '{q}, остаток {r}',
    'status.match': '✓ Машина сошлась с калькулятором.',
    'status.mismatch': '✗ Результат отличается от калькулятора.',
    'status.negative': 'Ответ {v} отрицательный. Счётчик перешёл через ноль и показывает дополнение до 10¹⁶ (10¹⁶ − |ответ|).',
    'status.stopped': 'Вычисление остановлено.',
    'status.running': 'Вычисляю…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',
    'err.range': 'Введите целые числа длиной до 8 цифр: в установочной части 8 разрядов.',
    'err.div0': 'Делить на ноль нельзя: остаток никогда не станет меньше делителя.',
    'log.empty': 'Журнал пуст. Нажмите «Вычислить» или поработайте с машиной вручную.',
    'log.stopped': 'Остановлено пользователем.',
    'log.done': 'Готово.',

    'lb.place.0': 'единицы', 'lb.place.1': 'десятки', 'lb.place.2': 'сотни', 'lb.place.3': 'тысячи',
    'lb.place.4': 'десятки тысяч', 'lb.place.5': 'сотни тысяч', 'lb.place.6': 'миллионы', 'lb.place.7': 'десятки миллионов',
    'lb.title.add': '{a} + {b}', 'lb.title.sub': '{a} − {b}', 'lb.title.mul': '{a} × {b}', 'lb.title.div': '{a} ÷ {b}',
    'lb.clearAll': 'Обнуляем машину: набор и счётчик результата — в ноль, установочную часть — в положение 0.',
    'lb.set': 'Набираем {n}: каждая шестерёнка сдвигается вдоль своего валика и теперь цепляет столько рёбер, какова её цифра.',
    'lb.dial': 'Штифт — в чёрное отверстие {n} диска множителя.',
    'lb.dialRed': 'Штифт — в красное отверстие {n} диска множителя: ручка крутится назад.',
    'lb.turn.plus': 'Оборот вперёд (+) в положении {p}: результат {r}.',
    'lb.turn.minus': 'Оборот назад (−) в положении {p}: результат {r}.',
    'lb.wrap': 'Счётчик результата перешёл через ноль.',
    'lb.shift': 'Сдвигаем установочную часть в положение {p}: набранное число теперь действует на результат × {m}.',
    'lb.mul.digit': 'Цифра множителя {d} ({place}): штифт в отверстие {d}, ручка делает {d} оборотов и останавливается.',
    'lb.mul.zero': 'Цифра множителя 0 ({place}): оборотов нет.',
    'lb.back': 'Возвращаем установочную часть в положение 0.',
    'lb.div.load': 'Делимое теперь в счётчике результата.',
    'lb.div.pos': 'Положение {p}: вычитаем делитель × 10^{p} = {d}, пока остаток не меньше.',
    'lb.div.less': 'Остаток {r} < {d}: в этом положении хватит.',
    'lb.div.digit': 'Цифра частного ({place}): {q}. Записываем её.',
    'lb.div.done': 'Частное {q} — на бумаге, остаток {r} — в счётчике результата.',
    'lb.sub.neg': 'Ответ {v} отрицательный: машина показывает его дополнение.',
    'lb.clearR': 'Обнуляем счётчик результата (барашек).',
    'lb.clearS': 'Ставим весь набор на ноль.',
    'lb.m.set': 'Разряд «{place}» поставлен на {d}; набрано {n}.',
    'lb.m.turnsP': 'Оборотов вперёд: {n}, положение {p}: результат {r}.',
    'lb.m.turnsM': 'Оборотов назад: {n}, положение {p}: результат {r}.',
    'lb.m.shift': 'Установочная часть сдвинута в положение {p} (× {m}).',
    'lb.note.quot': 'Частное:',

    'lb.svg.acc': 'Счётчик результата, 16 разрядов',
    'lb.svg.setting': 'Установочная часть: 8 ступенчатых валиков',
    'lb.svg.notes': 'Бумага',
    'lb.svg.crank': '+ вперёд · − назад',
    'lb.svg.dial': 'Диск множителя',
    'lb.svg.dial2': 'чёрные — сложить · красные — вычесть',
    'lb.svg.clearSet': 'Набор на ноль',
    'lb.svg.plus': 'Один оборот ручки вперёд: сложить',
    'lb.svg.minus': 'Один оборот ручки назад: вычесть',
    'lb.svg.left': 'Сдвинуть установочную часть на разряд влево (положение + 1)',
    'lb.svg.right': 'Сдвинуть установочную часть на разряд вправо (положение − 1)',
    'lb.svg.clearR': 'Обнулить счётчик результата',
    'lb.svg.holeB': 'Оборотов вперёд: {n}',
    'lb.svg.holeR': 'Оборотов назад: {n}',
    'lb.svg.pos': 'Положение: {p}',

    'hist.title': 'Машина Лейбница',
    'hist.caption': 'Сохранившаяся машина Лейбница, Библиотека Готфрида Вильгельма Лейбница, Ганновер.',
    'hist.body':
      '<h3>Изобретатель</h3>' +
      '<p>Готфрид Вильгельм Лейбниц (1646–1716), немецкий философ и математик, задумал вычислительную машину в Париже в 1672 году. Машина Паскаля умела только складывать и вычитать; Лейбниц хотел, чтобы его машина ещё и умножала и делила. 1 февраля 1673 года он показал деревянную модель Лондонскому королевскому обществу. Латунные машины мастера строили в следующие десятилетия, и работа над ними шла до конца его жизни.</p>' +
      '<h3>Ступенчатый валик</h3>' +
      '<p>Главное изобретение — ступенчатый валик («колесо Лейбница»): цилиндр с девятью рёбрами разной длины, от 1 до 9. Вдоль валика сдвигается маленькая шестерёнка. От её положения зависит, сколько рёбер она встретит за один оборот валика, то есть на сколько шагов (от 0 до 9) повернётся. Набрать цифру — значит просто сдвинуть шестерёнку. Один оборот ручки поворачивает все восемь валиков сразу и прибавляет всё набранное число к счётчику результата.</p>' +
      '<ul>' +
      '<li>Установочная часть (8 разрядов) сдвигается вдоль 16-разрядного счётчика результата, поэтому число можно прибавлять как единицы, десятки, сотни… На настоящей машине её сдвигает вторая ручка на левом торце.</li>' +
      '<li>Диск множителя с десятью отверстиями ограничивает число оборотов: штифт в отверстии 7 — и ручка остановится после 7 оборотов. Вращение назад (красные числа) вычитает.</li>' +
      '<li>Счётчика оборотов нет: при делении вычислитель записывает каждую цифру частного сам.</li>' +
      '</ul>' +
      '<h3>Судьба и наследие</h3>' +
      '<p>Ошибка в конструкции механизма переноса десятков и возможности металлообработки XVII века не позволили машине работать надёжно. Сохранившийся экземпляр (около 67 см длиной, латунь и сталь в дубовом корпусе) пролежал забытым на чердаке в Гёттингене до 1876 года; в 1894–1896 годах его отреставрировали, и теперь он хранится в Ганновере. А вот ступенчатый валик прожил долгую жизнь: на нём работал арифмометр Томаса (1820) — первый коммерчески успешный калькулятор — и механические вычислительные машины вплоть до XX века.</p>' +
      '<p>Лейбниц же описал двоичную систему счисления (опубликована в 1703 году) — арифметику нулей и единиц, на которой сегодня работает любой цифровой компьютер.</p>'
  }
});
