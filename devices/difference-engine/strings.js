/* Difference Engine page strings. */
I18N.add({
  en: {
    'dev.pageTitle': 'Babbage’s Difference Engine — Models of Early Computing Devices',
    'dev.title': 'Babbage’s Difference Engine',
    'dev.subtitle': 'A machine that calculates and prints tables by the method of differences, Charles Babbage, London, 1822–1849',
    'hint.manual': 'Try it by hand: click the upper half of a figure wheel to add 1, the lower half to subtract 1. Turn the crank with ⟳ for one cycle: f += Δ¹, Δ¹ += Δ², Δ² += Δ³, Δ³ += Δ⁴. After every cycle the printer prints the new value of f.',
    'section.controls': 'Calculation', 'section.result': 'Columns and result', 'section.log': 'Operation log',
    'section.table': 'Difference table',
    'op.euler': 'Euler', 'op.square': 'Squares', 'op.cube': 'Cubes', 'op.quad': 'Quadratic', 'op.custom': 'Your own',
    'op.hint.euler': 'Euler’s polynomial x² + x + 41 gives prime numbers for x = 0 … 39. Babbage used it to show his engine at work. Its second difference is always 2.',
    'op.hint.square': 'The squares 1, 4, 9, 16 … : the first differences are the odd numbers, the second difference is always 2.',
    'op.hint.cube': 'The cubes 1, 8, 27, 64 … : the third difference is always 3! = 6.',
    'op.hint.quad': 'A quadratic polynomial: the second difference is always 2 · 2 = 4.',
    'op.hint.custom': 'Enter your own coefficients a₀ … a₄ (whole numbers 0 … 9999). For a polynomial of degree n the n-th difference is constant and equals n! · aₙ.',
    'lbl.x0': 'Start x₀ (0 … 9999)', 'lbl.lines': 'Lines to print (1 … 30)',
    'btn.run': 'Compute the table', 'btn.clear': 'Clear the machine',
    'btn.pause': 'Pause', 'btn.resume': 'Resume', 'btn.next': 'Next step ▶', 'btn.stop': 'Stop', 'btn.clearLog': 'Clear log',
    'stepmode.label': 'Step by step (one addition per click)',
    'speed.label': 'Speed',
    'speed.0': 'Slow', 'speed.1': 'Normal', 'speed.2': 'Fast', 'speed.3': 'Very fast', 'speed.4': 'Instant',
    'res.poly': 'Polynomial', 'res.last': 'Last printed line', 'res.cols': 'Figure-wheel columns',
    'res.lines': 'Lines printed', 'res.linesVal': '{k} of {n}',
    'res.expected': 'Calculator check', 'res.none': '—', 'res.checkVal': 'Direct calculation: f({x}) = {v}',
    'status.match': '✓ Printed values checked: {n}. All agree with the direct calculation of the polynomial.',
    'status.mismatch': '✗ Printed values checked: {n}. Differ from the direct calculation: {b}.',
    'status.stopped': 'The calculation was stopped.',
    'status.manual': 'The wheels were set by hand, so the values are no longer checked.',
    'status.running': 'Calculating…', 'status.waiting': 'Waiting: press “Next step”.', 'status.paused': 'Paused.',
    'err.coef': 'Coefficients a₀ … a₄ must be whole numbers from 0 to 9999.',
    'err.x0': 'The start x₀ must be a whole number from 0 to 9999.',
    'err.lines': 'The number of lines must be from 1 to 30.',
    'err.overflow': 'Some numbers would reach {v}: more than the 8 figure wheels of a column can hold. Choose smaller coefficients, a smaller x₀ or fewer lines.',
    'log.empty': 'The log is empty. Press “Compute the table”, or work the machine by hand.',
    'log.stopped': 'Stopped by the user.',
    'log.done': 'Done: the whole table was computed with additions only.',
    'tbl.check': 'Check', 'tbl.empty': 'The table is empty.',
    'tbl.first': 'This row was worked out by hand and set on the wheels.',
    'tbl.note': 'Each row shows all five columns of the machine when the line was printed. The first (blue) row was worked out by hand; the machine made all the others with additions. Look at the last non-zero difference: it never changes.',

    'de.place.0': 'units', 'de.place.1': 'tens', 'de.place.2': 'hundreds', 'de.place.3': 'thousands',
    'de.place.4': 'ten thousands', 'de.place.5': 'hundred thousands', 'de.place.6': 'millions', 'de.place.7': 'ten millions',
    'de.title': 'Table of f(x) = {p} for x = {x0} … {x1} ({n} lines)',
    'de.clearAll': 'Clear the machine: all figure wheels to zero, fresh paper in the printer.',
    'de.hand.title': 'By hand: the polynomial has degree {d}, so we need f(x) at the first {k} values of x and their differences.',
    'de.hand.f': 'f({x}) = {v}',
    'de.hand.diff': '{c}: {list}',
    'de.hand.const': 'Degree 0: the value never changes, all differences are 0.',
    'de.hand.constD': '{c} = {v} is the last difference: it stays the same for the whole table.',
    'de.hand.zero': 'Higher differences, from {c} on, are 0.',
    'de.set': 'Set the wheels: f = {f}, Δ¹ = {d1}, Δ² = {d2}, Δ³ = {d3}, Δ⁴ = {d4}.',
    'de.cycle': 'Crank cycle {n}: the next line, x = {x}.',
    'de.add': '{t} + {s}: {o} + {a} = {v}',
    'de.addC': '{t} + {s}: {o} + {a} = {v} (carries: {c})',
    'de.wrap': 'Column {c} overflowed: the number needs more than 8 wheels.',
    'de.print': 'Print x = {x}, f(x) = {f}. Check: direct calculation gives {e} ✓',
    'de.printBad': 'Print x = {x}, f(x) = {f}. Check: direct calculation gives {e} ✗',
    'de.printNoX': 'Print f = {f}.',
    'de.m.set': 'Wheel of the {place} in column {c} set to {d}: the column shows {v}.',
    'de.m.crank': 'Crank turned by hand: f = {f}, Δ¹ = {d1}, Δ² = {d2}, Δ³ = {d3}.',

    'de.svg.col0': 'f(x)', 'de.svg.col1': 'Δ¹', 'de.svg.col2': 'Δ²', 'de.svg.col3': 'Δ³', 'de.svg.col4': 'Δ⁴',
    'de.svg.sub0': 'table value', 'de.svg.sub1': '1st difference', 'de.svg.sub2': '2nd difference',
    'de.svg.sub3': '3rd difference', 'de.svg.sub4': '4th (constant)',
    'de.svg.wheelUp': '{col}, {place}: click to add 1',
    'de.svg.wheelDown': '{col}, {place}: click to subtract 1',
    'de.svg.printer': 'Printer', 'de.svg.printed': 'Lines: {n}',
    'de.svg.crank': 'Crank', 'de.svg.turn': 'Turn the crank: one cycle of four additions',
    'de.svg.cycle': 'One cycle', 'de.svg.clear': 'Clear',
    'de.svg.clearTitle': 'All wheels to zero, fresh paper',
    'de.svg.cycles': 'Cycles: {n}',

    'hist.title': 'Babbage’s Difference Engine',
    'hist.caption': 'Difference Engine No. 2 built to Babbage’s design, on display at the Computer History Museum, California',
    'hist.body':
      '<h3>Tables without errors</h3>' +
      '<p>In the early 19th century navigators, astronomers, engineers and insurers worked with printed tables: logarithms, trigonometric functions, the positions of the Moon and the stars. The tables were calculated by hand, then copied and typeset, and errors crept in at every stage. Around 1821–1822 the English mathematician Charles Babbage (1791–1871) had the idea of a machine that would calculate such tables and also print them, so that no person had to copy a single figure.</p>' +
      '<h3>The method of differences</h3>' +
      '<p>A polynomial can be tabulated with additions only. For f(x) = x² the values 0, 1, 4, 9, 16 … have the differences 1, 3, 5, 7 …, and the differences of those are always 2. For a polynomial of degree n the n-th difference is constant. So once the first value and its differences are set on the wheels, each turn of the crank adds every difference to the column on its left, and the next line of the table appears. Other functions, such as logarithms, can be approximated piece by piece by polynomials, so the same method works for them too.</p>' +
      '<h3>Difference Engine No. 1</h3>' +
      '<p>Babbage started building the engine in 1823 with money from the British government. The engineer Joseph Clement made the parts with a precision that was unusual for the time. Costs and delays grew, and after a dispute with Clement the work stopped in 1833 and was later abandoned. Only a small part of the engine was ever assembled: the demonstration piece of 1832. By then Babbage was already thinking of an even bolder machine, the programmable Analytical Engine.</p>' +
      '<h3>Difference Engine No. 2</h3>' +
      '<p>In 1847–1849 Babbage designed a new, simpler engine. It has about 8,000 parts, works with 31-digit numbers and 7 orders of differences. To save time it makes the additions in two half-cycles: first the odd differences are added to the even columns, then the even differences to the odd columns, so that several additions happen at the same time. (This model makes the additions one by one so that you can follow them.) The engine was not built in Babbage’s lifetime.</p>' +
      '<p>The Science Museum in London built Difference Engine No. 2 from Babbage’s drawings: the calculating section was completed in 1991, the 200th anniversary of his birth, and the printer in 2000. The engine weighs about 5 tonnes and works as Babbage designed it.</p>' +
      '<h3>The idea comes true: the Scheutz engine</h3>' +
      '<p>In Sweden, Per Georg Scheutz and his son Edvard read about Babbage’s engine and built their own. Their working difference engine, which also printed its results, was completed in 1853. A copy of it was made in Britain and used to calculate and print tables.</p>'
  },
  ru: {
    'dev.pageTitle': 'Разностная машина Бэббиджа — модели ранних вычислительных устройств',
    'dev.title': 'Разностная машина Бэббиджа',
    'dev.subtitle': 'Машина, вычисляющая и печатающая таблицы методом разностей, Чарльз Бэббидж, Лондон, 1822–1849',
    'hint.manual': 'Попробуйте вручную: щелчок по верхней половине цифрового колеса прибавляет 1, по нижней — вычитает 1. Кнопка ⟳ поворачивает ручку на один цикл: f += Δ¹, Δ¹ += Δ², Δ² += Δ³, Δ³ += Δ⁴. После каждого цикла принтер печатает новое значение f.',
    'section.controls': 'Вычисление', 'section.result': 'Столбцы и результат', 'section.log': 'Журнал операций',
    'section.table': 'Таблица разностей',
    'op.euler': 'Эйлер', 'op.square': 'Квадраты', 'op.cube': 'Кубы', 'op.quad': 'Квадратный', 'op.custom': 'Свой',
    'op.hint.euler': 'Многочлен Эйлера x² + x + 41 даёт простые числа при x = 0 … 39. Бэббидж показывал на нём работу своей машины. Его вторая разность всегда равна 2.',
    'op.hint.square': 'Квадраты 1, 4, 9, 16 … : первые разности — нечётные числа, вторая разность всегда равна 2.',
    'op.hint.cube': 'Кубы 1, 8, 27, 64 … : третья разность всегда равна 3! = 6.',
    'op.hint.quad': 'Квадратный многочлен: вторая разность всегда равна 2 · 2 = 4.',
    'op.hint.custom': 'Введите свои коэффициенты a₀ … a₄ (целые числа от 0 до 9999). У многочлена степени n постоянна n-я разность, она равна n! · aₙ.',
    'lbl.x0': 'Начальное x₀ (0 … 9999)', 'lbl.lines': 'Сколько строк печатать (1 … 30)',
    'btn.run': 'Вычислить таблицу', 'btn.clear': 'Обнулить машину',
    'btn.pause': 'Пауза', 'btn.resume': 'Продолжить', 'btn.next': 'Следующий шаг ▶', 'btn.stop': 'Стоп', 'btn.clearLog': 'Очистить журнал',
    'stepmode.label': 'По шагам (одно сложение за щелчок)',
    'speed.label': 'Скорость',
    'speed.0': 'Медленно', 'speed.1': 'Обычно', 'speed.2': 'Быстро', 'speed.3': 'Очень быстро', 'speed.4': 'Мгновенно',
    'res.poly': 'Многочлен', 'res.last': 'Последняя напечатанная строка', 'res.cols': 'Столбцы цифровых колёс',
    'res.lines': 'Напечатано строк', 'res.linesVal': '{k} из {n}',
    'res.expected': 'Проверка калькулятором', 'res.none': '—', 'res.checkVal': 'Прямое вычисление: f({x}) = {v}',
    'status.match': '✓ Проверено напечатанных значений: {n}. Все совпали с прямым вычислением многочлена.',
    'status.mismatch': '✗ Проверено напечатанных значений: {n}. Не совпали с прямым вычислением: {b}.',
    'status.stopped': 'Вычисление остановлено.',
    'status.manual': 'Колёса выставлены вручную, поэтому значения больше не проверяются.',
    'status.running': 'Вычисляю…', 'status.waiting': 'Ожидание: нажмите «Следующий шаг».', 'status.paused': 'Пауза.',
    'err.coef': 'Коэффициенты a₀ … a₄ должны быть целыми числами от 0 до 9999.',
    'err.x0': 'Начальное x₀ должно быть целым числом от 0 до 9999.',
    'err.lines': 'Число строк должно быть от 1 до 30.',
    'err.overflow': 'Некоторые числа дойдут до {v}: это больше, чем вмещают 8 цифровых колёс столбца. Возьмите коэффициенты поменьше, меньшее x₀ или меньше строк.',
    'log.empty': 'Журнал пуст. Нажмите «Вычислить таблицу» или поработайте с машиной вручную.',
    'log.stopped': 'Остановлено пользователем.',
    'log.done': 'Готово: вся таблица вычислена одними сложениями.',
    'tbl.check': 'Проверка', 'tbl.empty': 'Таблица пуста.',
    'tbl.first': 'Эта строка вычислена вручную и выставлена на колёсах.',
    'tbl.note': 'В каждой строке — все пять столбцов машины в момент печати. Первая (голубая) строка вычислена вручную, все остальные машина получила сложением. Посмотрите на последнюю ненулевую разность: она не меняется.',

    'de.place.0': 'единиц', 'de.place.1': 'десятков', 'de.place.2': 'сотен', 'de.place.3': 'тысяч',
    'de.place.4': 'десятков тысяч', 'de.place.5': 'сотен тысяч', 'de.place.6': 'миллионов', 'de.place.7': 'десятков миллионов',
    'de.title': 'Таблица f(x) = {p} для x = {x0} … {x1} (строк: {n})',
    'de.clearAll': 'Обнуляем машину: все цифровые колёса — в ноль, в принтер — чистая бумага.',
    'de.hand.title': 'Вручную: степень многочлена {d}, поэтому нужны значения f(x) в первых точках (их {k}) и их разности.',
    'de.hand.f': 'f({x}) = {v}',
    'de.hand.diff': '{c}: {list}',
    'de.hand.const': 'Степень 0: значение не меняется, все разности равны 0.',
    'de.hand.constD': '{c} = {v} — последняя разность: она одна и та же для всей таблицы.',
    'de.hand.zero': 'Старшие разности, начиная с {c}, равны 0.',
    'de.set': 'Выставляем колёса: f = {f}, Δ¹ = {d1}, Δ² = {d2}, Δ³ = {d3}, Δ⁴ = {d4}.',
    'de.cycle': 'Цикл ручки {n}: следующая строка, x = {x}.',
    'de.add': '{t} + {s}: {o} + {a} = {v}',
    'de.addC': '{t} + {s}: {o} + {a} = {v} (переносов: {c})',
    'de.wrap': 'Переполнение столбца {c}: числу не хватает 8 колёс.',
    'de.print': 'Печать: x = {x}, f(x) = {f}. Проверка: прямое вычисление даёт {e} ✓',
    'de.printBad': 'Печать: x = {x}, f(x) = {f}. Проверка: прямое вычисление даёт {e} ✗',
    'de.printNoX': 'Печать: f = {f}.',
    'de.m.set': 'Колесо {place} в столбце {c} поставлено на {d}: в столбце {v}.',
    'de.m.crank': 'Ручка повёрнута вручную: f = {f}, Δ¹ = {d1}, Δ² = {d2}, Δ³ = {d3}.',

    'de.svg.col0': 'f(x)', 'de.svg.col1': 'Δ¹', 'de.svg.col2': 'Δ²', 'de.svg.col3': 'Δ³', 'de.svg.col4': 'Δ⁴',
    'de.svg.sub0': 'значение', 'de.svg.sub1': '1-я разность', 'de.svg.sub2': '2-я разность',
    'de.svg.sub3': '3-я разность', 'de.svg.sub4': '4-я (постоянная)',
    'de.svg.wheelUp': '{col}, колесо {place}: щёлкните, чтобы прибавить 1',
    'de.svg.wheelDown': '{col}, колесо {place}: щёлкните, чтобы вычесть 1',
    'de.svg.printer': 'Принтер', 'de.svg.printed': 'Строк: {n}',
    'de.svg.crank': 'Ручка', 'de.svg.turn': 'Повернуть ручку: один цикл из четырёх сложений',
    'de.svg.cycle': 'Один цикл', 'de.svg.clear': 'Обнулить',
    'de.svg.clearTitle': 'Все колёса в ноль, чистая бумага',
    'de.svg.cycles': 'Циклов: {n}',

    'hist.title': 'Разностная машина Бэббиджа',
    'hist.caption': 'Разностная машина № 2, построенная по проекту Бэббиджа, в Музее истории компьютеров (Калифорния)',
    'hist.body':
      '<h3>Таблицы без ошибок</h3>' +
      '<p>В начале XIX века мореплаватели, астрономы, инженеры и страховщики пользовались печатными таблицами: логарифмов, тригонометрических функций, положений Луны и звёзд. Таблицы считали вручную, потом переписывали и набирали в типографии, и на каждом этапе появлялись ошибки. Около 1821–1822 годов английский математик Чарльз Бэббидж (1791–1871) задумал машину, которая будет вычислять такие таблицы и сама же их печатать, чтобы человеку не пришлось переписывать ни одной цифры.</p>' +
      '<h3>Метод разностей</h3>' +
      '<p>Таблицу многочлена можно вычислить одними сложениями. У f(x) = x² значения 0, 1, 4, 9, 16 … имеют разности 1, 3, 5, 7 …, а разности этих разностей всегда равны 2. У многочлена степени n постоянна n-я разность. Поэтому достаточно выставить на колёсах первое значение и его разности, и каждый оборот ручки прибавит каждую разность к столбцу слева от неё — появится следующая строка таблицы. Другие функции, например логарифмы, можно по кусочкам приблизить многочленами, так что метод работает и для них.</p>' +
      '<h3>Разностная машина № 1</h3>' +
      '<p>Бэббидж начал строить машину в 1823 году на деньги британского правительства. Детали делал инженер Джозеф Клемент с необычной для того времени точностью. Расходы и сроки росли, после спора с Клементом работа в 1833 году остановилась, а потом проект был оставлен. Собрали лишь небольшую часть машины — демонстрационный образец 1832 года. К тому времени Бэббидж уже думал о ещё более смелой машине — программируемой аналитической машине.</p>' +
      '<h3>Разностная машина № 2</h3>' +
      '<p>В 1847–1849 годах Бэббидж спроектировал новую, более простую машину. В ней около 8000 деталей, она работает с 31-значными числами и 7 порядками разностей. Чтобы выиграть время, она складывает в два полуцикла: сначала нечётные разности прибавляются к чётным столбцам, затем чётные — к нечётным, так что несколько сложений идут одновременно. (Эта модель делает сложения по одному, чтобы за ними было удобно следить.) При жизни Бэббиджа машину так и не построили.</p>' +
      '<p>Музей науки в Лондоне построил разностную машину № 2 по чертежам Бэббиджа: вычислительная часть была закончена в 1991 году, к 200-летию со дня его рождения, а печатающее устройство — в 2000 году. Машина весит около 5 тонн и работает так, как её задумал Бэббидж.</p>' +
      '<h3>Идея воплощается: машина Шойца</h3>' +
      '<p>В Швеции Пер Георг Шойц и его сын Эдвард прочитали о машине Бэббиджа и построили свою. Их работающая разностная машина, которая к тому же печатала результаты, была закончена в 1853 году. Её копию изготовили в Великобритании и использовали для вычисления и печати таблиц.</p>'
  }
});
