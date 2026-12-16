/* Napier's bones page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Napier’s bones — Models of Early Computing Devices',
    'dev.title': 'Napier’s bones',
    'dev.subtitle': 'John Napier’s multiplication rods, 1617',
    'hint.manual': 'Try it by hand: click bones in the tray to lay out a number on the board (click a bone on the board to remove it). Then click a number on the index rod to read that row.',
    'section.controls': 'Calculation', 'section.result': 'Result', 'section.log': 'Operation log',
    'op.hint': 'Lay out the multiplicand from bones, then read the row for each digit of the multiplier: add the numbers along the diagonals from right to left. Shift the partial products and add them, as in written multiplication.',
    'lbl.a': 'Multiplicand (up to 6 digits)', 'lbl.b': 'Multiplier (up to 4 digits)',
    'btn.run': 'Multiply with the bones', 'btn.example': 'Example', 'btn.clear': 'Clear the board',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one diagonal per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'res.board': 'Number on the board', 'res.sheet': 'Written work', 'res.product': 'Product',
    'res.expected': 'Calculator check', 'res.none': '—',
    'status.match': '✓ The bones give the same product as a calculator.',
    'status.mismatch': '✗ The result differs from the calculator.',
    'status.stopped': 'The calculation was stopped.',
    'status.running': 'Calculating…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',
    'err.range': 'Enter a multiplicand of 1–6 digits and a multiplier of 1–4 digits.',
    'log.empty': 'The log is empty. Press “Multiply”, or lay out bones by hand and click a row number.',
    'log.stopped': 'Stopped by the user.',

    'np.tray': 'Box of bones: click to lay one on the board',
    'np.tip.row': 'Read row {k}',
    'np.tip.tray': 'Put bone {n} on the board',
    'np.place.0': 'units', 'np.place.1': 'tens', 'np.place.2': 'hundreds', 'np.place.3': 'thousands', 'np.place.4': 'ten thousands',
    'np.place.5': 'hundred thousands', 'np.place.6': 'millions', 'np.place.7': 'ten millions', 'np.place.8': 'hundred millions', 'np.place.9': 'billions',
    'np.carryTerm': '{c} (carry)',
    'np.read.caption': 'Row {k}: {a} × {k}',
    'np.diag': 'Diagonal of the {place}: {sum} = {s} → write {d}',
    'np.diag.carry': 'Diagonal of the {place}: {sum} = {s} → write {d}, carry {c}',
    'np.read.result': '{a} × {k} = {p}',
    'np.read.final': 'Product: {a} × {b} = {p}',
    'np.sheet.row': 'row {d}',
    'np.log.start': 'Multiplication: {a} × {b} with Napier’s bones',
    'np.log.layout': 'Take the bones {bones} out of the box and lay them side by side: they show {a}.',
    'np.log.row': 'Read row {k} next to the index rod: {a} × {k}.',
    'np.log.digit': 'Multiplier digit in the {place} place is {d}: read row {d}.',
    'np.log.again': 'Digit {d} again: row {d} is already known ({v}), it is simply copied.',
    'np.log.zero': 'Multiplier digit in the {place} place is 0: the partial product is 0.',
    'np.log.sum': 'Write the partial products under each other, each shifted one place to the left, and add them.',
    'np.log.done': 'Done. Product {p}.',
    'np.log.cleared': 'The board is cleared.',
    'np.log.add': 'By hand: bone {n} added, the board shows {a}.',
    'np.log.remove': 'By hand: bone {n} removed, the board shows {a}.',
    'np.log.full': 'The board holds at most 6 bones.',
    'np.log.empty': 'Lay out some bones first.',

    'hist.title': 'Napier’s bones: history and method',
    'hist.caption': 'A set of Napier’s bones in a wooden box, with loose rods and a board.',
    'hist.credit': '',
    'hist.body':
      '<h3>John Napier (1550–1617)</h3>' +
      '<p>A Scottish landowner and mathematician, the Laird of Merchiston near Edinburgh. He is best known for inventing logarithms (1614), which turn multiplication into addition. In his last book, “Rabdologia” (1617), he described a simpler aid: a set of numbered rods, soon called “Napier’s bones” because the best sets were made of bone or ivory.</p>' +
      '<h3>How it works</h3>' +
      '<ul>' +
      '<li>Every rod is a column of the multiplication table for one digit. Each square holds a product split by a diagonal: tens above, units below.</li>' +
      '<li>To multiply, lay the rods for the digits of the number side by side next to the index rod and look along the row of the second factor.</li>' +
      '<li>The numbers between two diagonals belong to the same place. Adding them from right to left, with carries, gives the product: multiplication is reduced to the addition of small numbers.</li>' +
      '<li>For a many-digit multiplier, one row is read per digit; the partial products are shifted and added. Napier also showed how to divide and extract square roots with the rods.</li>' +
      '</ul>' +
      '<h3>Legacy</h3>' +
      '<p>The method comes from the medieval “lattice” (gelosia) multiplication; Napier made it into a portable tool. In 1623 Wilhelm Schickard built Napier’s rods, as rotating cylinders, into his “calculating clock”, the first known mechanical calculator. A lookup table plus addition is still a basic technique in digital circuits and programs.</p>'
  },
  ru: {
    'dev.pageTitle': 'Палочки Непера — модели ранних вычислительных устройств',
    'dev.title': 'Палочки Непера',
    'dev.subtitle': 'Счётные палочки Джона Непера для умножения, 1617 г.',
    'hint.manual': 'Попробуйте вручную: щёлкайте по палочкам в ящике, чтобы выложить число на доске (щелчок по палочке на доске убирает её). Затем щёлкните по номеру строки на указательной палочке, чтобы прочитать эту строку.',
    'section.controls': 'Вычисление', 'section.result': 'Результат', 'section.log': 'Журнал операций',
    'op.hint': 'Выкладываем множимое из палочек и для каждой цифры множителя читаем строку: складываем числа вдоль диагоналей справа налево. Частичные произведения сдвигаем и складываем, как при умножении столбиком.',
    'lbl.a': 'Множимое (до 6 цифр)', 'lbl.b': 'Множитель (до 4 цифр)',
    'btn.run': 'Умножить на палочках', 'btn.example': 'Пример', 'btn.clear': 'Очистить доску',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Остановить', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'Пошагово (одна диагональ на щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'res.board': 'Число на доске', 'res.sheet': 'Запись столбиком', 'res.product': 'Произведение',
    'res.expected': 'Проверка калькулятором', 'res.none': '—',
    'status.match': '✓ Палочки дали то же произведение, что и калькулятор.',
    'status.mismatch': '✗ Результат отличается от калькулятора.',
    'status.stopped': 'Вычисление остановлено.',
    'status.running': 'Идёт вычисление…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',
    'err.range': 'Введите множимое из 1–6 цифр и множитель из 1–4 цифр.',
    'log.empty': 'Журнал пуст. Нажмите «Умножить» или выложите палочки вручную и щёлкните по номеру строки.',
    'log.stopped': 'Остановлено пользователем.',

    'np.tray': 'Ящик с палочками: щёлкните, чтобы положить на доску',
    'np.tip.row': 'Прочитать строку {k}',
    'np.tip.tray': 'Положить палочку {n} на доску',
    'np.place.0': 'единиц', 'np.place.1': 'десятков', 'np.place.2': 'сотен', 'np.place.3': 'тысяч', 'np.place.4': 'десятков тысяч',
    'np.place.5': 'сотен тысяч', 'np.place.6': 'миллионов', 'np.place.7': 'десятков миллионов', 'np.place.8': 'сотен миллионов', 'np.place.9': 'миллиардов',
    'np.carryTerm': '{c} (перенос)',
    'np.read.caption': 'Строка {k}: {a} × {k}',
    'np.diag': 'Диагональ {place}: {sum} = {s} → пишем {d}',
    'np.diag.carry': 'Диагональ {place}: {sum} = {s} → пишем {d}, переносим {c}',
    'np.read.result': '{a} × {k} = {p}',
    'np.read.final': 'Произведение: {a} × {b} = {p}',
    'np.sheet.row': 'строка {d}',
    'np.log.start': 'Умножение: {a} × {b} на палочках Непера',
    'np.log.layout': 'Достаём из ящика палочки {bones} и кладём рядом: они показывают {a}.',
    'np.log.row': 'Читаем строку {k} напротив указательной палочки: {a} × {k}.',
    'np.log.digit': 'Цифра множителя в разряде {place} — {d}: читаем строку {d}.',
    'np.log.again': 'Снова цифра {d}: строка {d} уже прочитана ({v}), просто переписываем.',
    'np.log.zero': 'Цифра множителя в разряде {place} — 0: частичное произведение равно 0.',
    'np.log.sum': 'Записываем частичные произведения друг под другом, каждое со сдвигом на разряд влево, и складываем.',
    'np.log.done': 'Готово. Произведение {p}.',
    'np.log.cleared': 'Доска очищена.',
    'np.log.add': 'Вручную: добавлена палочка {n}, на доске {a}.',
    'np.log.remove': 'Вручную: убрана палочка {n}, на доске {a}.',
    'np.log.full': 'На доске помещается не больше 6 палочек.',
    'np.log.empty': 'Сначала выложите палочки.',

    'hist.title': 'Палочки Непера: история и метод',
    'hist.caption': 'Набор палочек Непера в деревянном ящике, отдельные палочки и доска.',
    'hist.credit': '',
    'hist.body':
      '<h3>Джон Непер (1550–1617)</h3>' +
      '<p>Шотландский землевладелец и математик, лэрд Мерчистона близ Эдинбурга. Больше всего известен изобретением логарифмов (1614), которые превращают умножение в сложение. В последней книге, «Рабдология» (1617), он описал более простое средство: набор палочек с числами, вскоре прозванных «костями Непера», потому что лучшие наборы делали из кости или слоновой кости.</p>' +
      '<h3>Как это работает</h3>' +
      '<ul>' +
      '<li>Каждая палочка — столбец таблицы умножения для одной цифры. В каждой клетке произведение разделено диагональю: десятки сверху, единицы снизу.</li>' +
      '<li>Чтобы умножить, палочки с цифрами числа кладут рядом с указательной палочкой и смотрят на строку второго множителя.</li>' +
      '<li>Числа между двумя диагоналями относятся к одному разряду. Сложив их справа налево с переносами, получают произведение: умножение сводится к сложению маленьких чисел.</li>' +
      '<li>Для многозначного множителя читают по строке на каждую цифру, а частичные произведения сдвигают и складывают. Непер показал также, как делить и извлекать квадратные корни с помощью палочек.</li>' +
      '</ul>' +
      '<h3>Наследие</h3>' +
      '<p>Метод восходит к средневековому умножению «решёткой» (gelosia); Непер превратил его в удобный инструмент. В 1623 году Вильгельм Шиккард встроил палочки Непера в виде вращающихся цилиндров в свои «счётные часы» — первую известную механическую вычислительную машину. Таблица готовых значений плюс сложение до сих пор — базовый приём в цифровых схемах и программах.</p>'
  }
});
