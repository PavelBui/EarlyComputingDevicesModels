/* Pascaline page strings, English (default) and Russian. */
I18N.add({
  en: {
    'pas.pageTitle': 'Pascaline — Models of Early Computing Devices',
    'pas.title': 'Pascaline',
    'pas.subtitle': 'Blaise Pascal’s mechanical calculator, 1642',
    'btn.history': 'History',
    'hint.manual': 'Try it by hand: click a digit on a wheel’s ring. It is like putting the stylus between the spokes and turning the wheel clockwise to the stop. Click the brass bar above the windows to slide it.',

    'section.controls': 'Calculation',
    'section.result': 'Result',
    'section.log': 'Operation log',

    'op.add': 'Addition', 'op.sub': 'Subtraction', 'op.mul': 'Multiplication', 'op.div': 'Division',
    'lbl.a.add': 'First addend', 'lbl.b.add': 'Second addend',
    'lbl.a.sub': 'Minuend', 'lbl.b.sub': 'Subtrahend',
    'lbl.a.mul': 'Multiplicand', 'lbl.b.mul': 'Multiplier',
    'lbl.a.div': 'Dividend', 'lbl.b.div': 'Divisor',
    'op.hint.add': 'The Pascaline adds directly: dial the first number, then the second one on top of it.',
    'op.hint.sub': 'The wheels only turn forward. To subtract, the bar is slid to show nines’ complements, and the number is then dialled as if adding.',
    'op.hint.mul': 'Multiplication is repeated addition: the multiplicand is added once for each unit of every multiplier digit, shifted to that digit’s place.',
    'op.hint.div': 'Division is repeated subtraction: the divisor, shifted left, is subtracted while it still fits. The operator counts the subtractions and writes the quotient down.',

    'btn.run': 'Calculate on the Pascaline',
    'btn.example': 'Example',
    'btn.clear': 'Reset wheels',
    'btn.pause': 'Pause', 'btn.resume': 'Resume',
    'btn.next': 'Next step ▶',
    'btn.stop': 'Stop',
    'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one wheel movement per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'mode.label': 'Window shows:',
    'mode.direct': 'direct digits (addition)',
    'mode.comp': 'nines’ complements (subtraction)',
    'btn.toggleMode': 'Slide the bar',

    'err.range': 'Enter whole numbers from 0 to 999 999.',
    'err.div0': 'Division by zero is impossible, on the Pascaline too.',

    'res.display': 'Pascaline display',
    'res.quotient': 'Quotient (written down by the operator)',
    'res.expected': 'Calculator check',
    'res.remainder': 'remainder',
    'res.none': '—',
    'status.match': '✓ The Pascaline gives the same result as a calculator.',
    'status.mismatch': '✗ The result differs from the calculator.',
    'status.overflow': '⚠ Overflow: the true result {value} does not fit into 6 digits. The carry out of the highest wheel is lost, so the window shows only the last six digits: {shown}.',
    'status.negative': 'ℹ The result is negative ({value}). The Pascaline shows {shown} = 1 000 000 − {abs}, the ten’s complement of the answer. The operator had to recognise this.',
    'status.div': '✓ Quotient {q} and remainder {r} match the calculator.',
    'status.stopped': 'The calculation was stopped.',
    'status.running': 'Calculating…',
    'status.waiting': 'Waiting: press “Next step”.',
    'status.paused': 'Paused.',

    'plate.0': 'Units', 'plate.1': 'Tens', 'plate.2': 'Hundreds', 'plate.3': 'Thousands', 'plate.4': 'Ten thousands', 'plate.5': 'Hundred thousands',
    'place.0': 'units', 'place.1': 'tens', 'place.2': 'hundreds', 'place.3': 'thousands', 'place.4': 'ten thousands', 'place.5': 'hundred thousands',
    'plate.fr': 'Original French engraving: “{fr}”',
    'wheel.tip': 'Dial {d} on the {place} wheel',
    'sautoir.tip': 'Sautoir: carries one from the {from} to the {to}',
    'lamp.tip': 'Overflow: a carry out of the highest wheel is lost',
    'bar.tip': 'Sliding bar: hides one row of numbers. Click to switch between direct digits and complements.',

    'log.empty': 'The log is empty. Choose an operation and press “Calculate”, or dial digits on the wheels by hand.',
    'log.clear': 'All wheels are reset to zero.',
    'log.mode.direct': 'The bar covers the upper row: the window shows direct digits.',
    'log.mode.comp': 'The bar covers the lower row: the window shows nines’ complements. With the wheels at zero it reads 999 999.',
    'log.mode.manual.direct': 'Bar slid by hand: now showing direct digits.',
    'log.mode.manual.comp': 'Bar slid by hand: now showing nines’ complements.',
    'log.snap': '→ window shows {d}',
    'log.snap.c': '→ window shows {d} (carries: {n})',
    'log.lost': 'Digits that do not fit on the six wheels are lost.',
    'log.overflow': 'Overflow! The carry out of the hundred-thousands wheel is lost.',
    'log.manual': 'By hand: digit {d} dialled on the {place} wheel.',
    'log.stopped': 'Stopped by the user.',
    'log.done': 'Done. Window reads {d}.',

    'log.add.start': 'Addition: {a} + {b}',
    'log.add.a': 'Dial the first addend {a}, each digit on its own wheel.',
    'log.add.b': 'Dial the second addend {b} on top of it. The wheels add it to what is already there; the sautoirs pass on the carries.',

    'log.sub.start': 'Subtraction: {a} − {b} using nines’ complements',
    'log.sub.a': 'Put the minuend {a} into the complement window: dial 9 − digit on every wheel ({c}). The window now reads {a}.',
    'log.sub.b': 'Dial the subtrahend {b} as usual. Adding to the hidden counter makes the complement window count down.',

    'log.mul.start': 'Multiplication: {a} × {b} by repeated addition with shifting',
    'log.mul.zero': 'One of the factors is zero, so nothing needs to be added: the product is 0.',
    'log.mul.skip': 'The multiplier has 0 in the {place} place: nothing to add.',
    'log.mul.digit': 'The multiplier has {d} in the {place} place: add {shifted} ({a} × {pow}) {d} time(s).',
    'log.mul.add': 'Addition {r} of {n}: dial {shifted}.',

    'log.div.start': 'Division: {a} ÷ {b} by repeated subtraction with shifting',
    'log.div.a': 'Put the dividend {a} into the complement window: dial 9 − digit on every wheel ({c}).',
    'log.div.small': 'The dividend is smaller than the divisor: the quotient is 0, the whole dividend is the remainder.',
    'log.div.shift': 'Try subtracting {bs} ({b} × {pow}) for the {place} place of the quotient.',
    'log.div.sub': 'Window {disp} ≥ {bs}: subtract {bs} once more.',
    'log.div.digit': 'Window {disp} < {bs}: the quotient digit in the {place} place is {q}.',

    'hist.title': 'The Pascaline: history and mechanism',
    'hist.caption': 'A decimal Pascaline signed by Pascal, 1642 (Musée des Arts et Métiers, Paris): six dial wheels, the result windows above them and the sliding bar.',
    'hist.body':
      '<h3>Blaise Pascal (1623–1662)</h3>' +
      '<p>French mathematician, physicist and philosopher. In 1642, aged 19, he began building a calculating machine to help his father, a royal tax commissioner in Rouen, with endless sums.</p>' +
      '<p>After about fifty prototypes Pascal presented the machine in 1645. In 1649 King Louis XIV granted him a royal privilege: the exclusive right to make and sell calculating machines in France. About twenty Pascalines were built over the next decade; nine survive in museums. Besides decimal models there were versions for money (livres, sols and deniers: 20 sols to the livre, 12 deniers to the sol) and for surveying.</p>' +
      '<h3>How it works</h3>' +
      '<ul>' +
      '<li>Each wheel stands for one decimal place. The operator puts a stylus between the spokes at the needed digit and turns the wheel clockwise until the stylus hits the stop.</li>' +
      '<li>The result appears on numbered drums in the windows above the wheels.</li>' +
      '<li>The key invention is the <b>sautoir</b>, a weighted lever that adds one to the next wheel when a wheel passes from 9 to 0. Because it falls by gravity, a carry can ripple through all the wheels at once.</li>' +
      '<li>The wheels turn only one way, so the machine can only add. To subtract, the operator slides a bar to show the second row of numbers, the <b>nines’ complements</b> (9 − digit). Adding then makes the shown number decrease.</li>' +
      '<li>Multiplication and division are done by repeated addition and subtraction, shifting the number to higher places.</li>' +
      '</ul>' +
      '<h3>Why it matters</h3>' +
      '<p>The Pascaline was one of the first mechanical calculators and the first to be made in a small series and sold. Its ideas live on in modern computers: positional digit wheels became registers, the sautoir became the carry of an adder, and processors still subtract by adding complements.</p>'
  },

  ru: {
    'pas.pageTitle': 'Паскалина — модели ранних вычислительных устройств',
    'pas.title': 'Паскалина',
    'pas.subtitle': 'Механический вычислитель Блеза Паскаля, 1642 г.',
    'btn.history': 'История',
    'hint.manual': 'Попробуйте вручную: щёлкните по цифре на кольце колеса. Это то же, что вставить стилус между спицами и повернуть колесо по часовой стрелке до упора. Щелчок по латунной планке над окошками сдвигает её.',

    'section.controls': 'Вычисление',
    'section.result': 'Результат',
    'section.log': 'Журнал операций',

    'op.add': 'Сложение', 'op.sub': 'Вычитание', 'op.mul': 'Умножение', 'op.div': 'Деление',
    'lbl.a.add': 'Первое слагаемое', 'lbl.b.add': 'Второе слагаемое',
    'lbl.a.sub': 'Уменьшаемое', 'lbl.b.sub': 'Вычитаемое',
    'lbl.a.mul': 'Множимое', 'lbl.b.mul': 'Множитель',
    'lbl.a.div': 'Делимое', 'lbl.b.div': 'Делитель',
    'op.hint.add': 'Паскалина складывает напрямую: набираем первое число, затем поверх него второе.',
    'op.hint.sub': 'Колёса вращаются только вперёд. Для вычитания планку сдвигают, чтобы показать дополнения до девяти, и набирают число так же, как при сложении.',
    'op.hint.mul': 'Умножение — это повторное сложение: множимое прибавляют столько раз, какова каждая цифра множителя, сдвигая его в разряд этой цифры.',
    'op.hint.div': 'Деление — это повторное вычитание: сдвинутый влево делитель вычитают, пока он помещается. Оператор считает вычитания и записывает частное.',

    'btn.run': 'Вычислить на Паскалине',
    'btn.example': 'Пример',
    'btn.clear': 'Сбросить колёса',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить',
    'btn.next': 'Следующий шаг ▶',
    'btn.stop': 'Остановить',
    'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'Пошагово (одно движение колеса на щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'mode.label': 'В окошках:',
    'mode.direct': 'прямые цифры (сложение)',
    'mode.comp': 'дополнения до 9 (вычитание)',
    'btn.toggleMode': 'Сдвинуть планку',

    'err.range': 'Введите целые числа от 0 до 999 999.',
    'err.div0': 'Делить на ноль нельзя, и на Паскалине тоже.',

    'res.display': 'Показания Паскалины',
    'res.quotient': 'Частное (записывает оператор)',
    'res.expected': 'Проверка калькулятором',
    'res.remainder': 'остаток',
    'res.none': '—',
    'status.match': '✓ Паскалина дала тот же результат, что и калькулятор.',
    'status.mismatch': '✗ Результат отличается от калькулятора.',
    'status.overflow': '⚠ Переполнение: точный результат {value} не помещается в 6 разрядов. Перенос из старшего колеса теряется, поэтому в окошках видны только последние шесть цифр: {shown}.',
    'status.negative': 'ℹ Результат отрицательный ({value}). Паскалина показывает {shown} = 1 000 000 − {abs}, то есть дополнение ответа до 10. Оператор должен был сам это распознать.',
    'status.div': '✓ Частное {q} и остаток {r} совпадают с калькулятором.',
    'status.stopped': 'Вычисление остановлено.',
    'status.running': 'Идёт вычисление…',
    'status.waiting': 'Ожидание: нажмите «Следующий шаг».',
    'status.paused': 'Пауза.',

    'plate.0': 'Единицы', 'plate.1': 'Десятки', 'plate.2': 'Сотни', 'plate.3': 'Тысячи', 'plate.4': 'Десятки тысяч', 'plate.5': 'Сотни тысяч',
    'place.0': 'единиц', 'place.1': 'десятков', 'place.2': 'сотен', 'place.3': 'тысяч', 'place.4': 'десятков тысяч', 'place.5': 'сотен тысяч',
    'plate.fr': 'Надпись на оригинале (франц.): «{fr}»',
    'wheel.tip': 'Набрать {d} на колесе {place}',
    'sautoir.tip': 'Сотуар (переносчик): передаёт единицу из разряда {from} в разряд {to}',
    'lamp.tip': 'Переполнение: перенос из старшего колеса теряется',
    'bar.tip': 'Сдвижная планка: закрывает один ряд цифр. Щёлкните, чтобы переключить прямые цифры и дополнения.',

    'log.empty': 'Журнал пуст. Выберите операцию и нажмите «Вычислить» или наберите цифры на колёсах вручную.',
    'log.clear': 'Все колёса сброшены в ноль.',
    'log.mode.direct': 'Планка закрывает верхний ряд: в окошках прямые цифры.',
    'log.mode.comp': 'Планка закрывает нижний ряд: в окошках дополнения до 9. При нулях на колёсах видно 999 999.',
    'log.mode.manual.direct': 'Планка сдвинута вручную: показаны прямые цифры.',
    'log.mode.manual.comp': 'Планка сдвинута вручную: показаны дополнения до 9.',
    'log.snap': '→ в окошках {d}',
    'log.snap.c': '→ в окошках {d} (переносов: {n})',
    'log.lost': 'Цифры, не поместившиеся на шесть колёс, теряются.',
    'log.overflow': 'Переполнение! Перенос из колеса сотен тысяч потерян.',
    'log.manual': 'Вручную: на колесе {place} набрана цифра {d}.',
    'log.stopped': 'Остановлено пользователем.',
    'log.done': 'Готово. В окошках {d}.',

    'log.add.start': 'Сложение: {a} + {b}',
    'log.add.a': 'Набираем первое слагаемое {a}: каждую цифру на своём колесе.',
    'log.add.b': 'Набираем поверх второе слагаемое {b}. Колёса прибавляют его к уже набранному, сотуары передают переносы.',

    'log.sub.start': 'Вычитание: {a} − {b} с помощью дополнений до 9',
    'log.sub.a': 'Заносим уменьшаемое {a} в окошки дополнений: на каждом колесе набираем 9 − цифра ({c}). Теперь в окошках {a}.',
    'log.sub.b': 'Набираем вычитаемое {b} как обычно. Прибавление к скрытому счётчику заставляет окошки дополнений считать назад.',

    'log.mul.start': 'Умножение: {a} × {b} повторным сложением со сдвигом',
    'log.mul.zero': 'Один из множителей равен нулю, прибавлять нечего: произведение 0.',
    'log.mul.skip': 'В разряде {place} множителя стоит 0: ничего не прибавляем.',
    'log.mul.digit': 'В разряде {place} множителя цифра {d}: прибавляем {shifted} ({a} × {pow}), раз: {d}.',
    'log.mul.add': 'Сложение {r} из {n}: набираем {shifted}.',

    'log.div.start': 'Деление: {a} ÷ {b} повторным вычитанием со сдвигом',
    'log.div.a': 'Заносим делимое {a} в окошки дополнений: на каждом колесе набираем 9 − цифра ({c}).',
    'log.div.small': 'Делимое меньше делителя: частное 0, всё делимое — остаток.',
    'log.div.shift': 'Пробуем вычитать {bs} ({b} × {pow}) для разряда {place} частного.',
    'log.div.sub': 'В окошках {disp} ≥ {bs}: вычитаем {bs} ещё раз.',
    'log.div.digit': 'В окошках {disp} < {bs}: цифра частного в разряде {place} равна {q}.',

    'hist.title': 'Паскалина: история и устройство',
    'hist.caption': 'Десятичная Паскалина с подписью Паскаля, 1642 г. (Музей искусств и ремёсел, Париж): шесть наборных колёс, окошки результата над ними и сдвижная планка.',
    'hist.body':
      '<h3>Блез Паскаль (1623–1662)</h3>' +
      '<p>Французский математик, физик и философ. В 1642 году, в 19 лет, он начал строить вычислительную машину, чтобы помочь отцу, королевскому интенданту по налогам в Руане, с бесконечными подсчётами.</p>' +
      '<p>Создав около пятидесяти прототипов, Паскаль представил машину в 1645 году. В 1649 году король Людовик XIV даровал ему королевскую привилегию — исключительное право изготавливать и продавать вычислительные машины во Франции. За следующее десятилетие было построено около двадцати Паскалин; девять из них хранятся в музеях. Кроме десятичных, существовали варианты для денежных расчётов (ливры, су и денье: 20 су в ливре, 12 денье в су) и для землемеров.</p>' +
      '<h3>Как она работает</h3>' +
      '<ul>' +
      '<li>Каждое колесо соответствует одному десятичному разряду. Оператор вставляет стилус между спицами напротив нужной цифры и поворачивает колесо по часовой стрелке, пока стилус не упрётся в упор.</li>' +
      '<li>Результат виден на барабанах с цифрами в окошках над колёсами.</li>' +
      '<li>Главное изобретение — <b>сотуар</b> (фр. sautoir), рычаг с грузиком, который прибавляет единицу к следующему колесу, когда колесо переходит с 9 на 0. Он падает под действием силы тяжести, поэтому перенос может пройти сразу через все колёса.</li>' +
      '<li>Колёса вращаются только в одну сторону, поэтому машина умеет лишь складывать. Для вычитания оператор сдвигает планку и открывает второй ряд цифр — <b>дополнения до девяти</b> (9 − цифра). Тогда при сложении показанное число уменьшается.</li>' +
      '<li>Умножение и деление выполняются повторным сложением и вычитанием со сдвигом числа в старшие разряды.</li>' +
      '</ul>' +
      '<h3>Почему это важно</h3>' +
      '<p>Паскалина — одна из первых механических вычислительных машин и первая, которую выпустили небольшой серией и продавали. Её идеи живут в современных компьютерах: колёса разрядов превратились в регистры, сотуар — в перенос сумматора, а процессоры и сегодня вычитают, складывая с дополнением.</p>'
  }
});
