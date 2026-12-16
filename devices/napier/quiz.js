/* Quiz for the Napier's bones page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What is written in each square of a bone?',
      options: ['A digit of a logarithm table', 'A product split by a diagonal: tens above, units below', 'The sum of the rod’s digit and the row number', 'A power of the rod’s digit'],
      answer: 1,
      explain: 'Every rod is a column of the multiplication table; each product is split by a diagonal into tens (above) and units (below).'
    },
    {
      q: 'You read one row of the laid-out bones. How do you get the product from it?',
      options: ['Multiply all the numbers in the row together', 'Read the upper halves only, from left to right', 'Add the numbers between the same diagonals, from right to left, with carries', 'Take the largest number in the row'],
      answer: 2,
      explain: 'Numbers between two diagonals belong to the same place; adding them from right to left with carries gives the product.'
    },
    {
      q: 'How do you multiply by a multiplier with several digits, for example 47?',
      options: ['Lay out 47 on the bones instead of the multiplicand', 'Read row 4 and row 7, shift the partial products and add them', 'Read row 11, because 4 + 7 = 11', 'Read row 7 and multiply the result by 4'],
      answer: 1,
      explain: 'One row is read per digit of the multiplier; the partial products are shifted like in written multiplication and added.'
    },
    {
      q: 'Besides the bones, what is John Napier best known for?',
      options: ['The first mechanical calculator', 'The binary number system', 'The slide rule with a cursor', 'The invention of logarithms'],
      answer: 3,
      explain: 'Napier published logarithms in 1614; the bones were described in his last book, “Rabdologia” (1617).'
    },
    {
      q: 'Which inventor built Napier’s rods, as rotating cylinders, into his “calculating clock” in 1623?',
      options: ['Wilhelm Schickard', 'Blaise Pascal', 'Gottfried Leibniz', 'Charles Babbage'],
      answer: 0,
      explain: 'Wilhelm Schickard’s calculating clock (1623), the first known mechanical calculator, used Napier’s rods as cylinders.'
    }
  ],
  ru: [
    {
      q: 'Что записано в каждой клетке палочки?',
      options: ['Цифра из таблицы логарифмов', 'Произведение, разделённое диагональю: десятки сверху, единицы снизу', 'Сумма цифры палочки и номера строки', 'Степень цифры палочки'],
      answer: 1,
      explain: 'Каждая палочка — столбец таблицы умножения; каждое произведение разделено диагональю на десятки (сверху) и единицы (снизу).'
    },
    {
      q: 'Вы читаете одну строку выложенных палочек. Как получить из неё произведение?',
      options: ['Перемножить все числа строки', 'Прочитать только верхние половины слева направо', 'Сложить числа между одними и теми же диагоналями справа налево, с переносом', 'Взять наибольшее число в строке'],
      answer: 2,
      explain: 'Числа между двумя диагоналями относятся к одному разряду; их сумма справа налево с переносами даёт произведение.'
    },
    {
      q: 'Как умножить на многозначный множитель, например на 47?',
      options: ['Выложить из палочек 47 вместо множимого', 'Прочитать строки 4 и 7, сдвинуть частичные произведения и сложить', 'Прочитать строку 11, ведь 4 + 7 = 11', 'Прочитать строку 7 и умножить результат на 4'],
      answer: 1,
      explain: 'Для каждой цифры множителя читают одну строку; частичные произведения сдвигают, как при умножении столбиком, и складывают.'
    },
    {
      q: 'Чем, кроме палочек, прежде всего знаменит Джон Непер?',
      options: ['Первым механическим калькулятором', 'Двоичной системой счисления', 'Логарифмической линейкой с бегунком', 'Изобретением логарифмов'],
      answer: 3,
      explain: 'Непер опубликовал логарифмы в 1614 году, а палочки описал в последней книге — «Рабдологии» (1617).'
    },
    {
      q: 'Какой изобретатель в 1623 году встроил палочки Непера в виде вращающихся цилиндров в свои «считающие часы»?',
      options: ['Вильгельм Шиккард', 'Блез Паскаль', 'Готфрид Лейбниц', 'Чарльз Бэббидж'],
      answer: 0,
      explain: 'В «считающих часах» Вильгельма Шиккарда (1623), первом известном механическом калькуляторе, палочки Непера стали цилиндрами.'
    }
  ]
};
