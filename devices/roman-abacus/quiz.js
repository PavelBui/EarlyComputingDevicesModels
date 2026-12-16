/* Quiz for the Roman hand abacus page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'In the X column, the upper bead and three lower beads are moved toward the signs. What does the column show?',
      options: ['8, i.e. 80', '4, i.e. 40', '3, i.e. 30', '9, i.e. 90'],
      answer: 0,
      explain: 'An upper bead is worth 5 and each lower bead 1: 5 + 3 = 8 units of the column, and in the tens column that is 80.'
    },
    {
      q: 'What does the column marked Θ count?',
      options: ['Hundreds of thousands', 'Negative numbers', 'Twelfths (unciae)', 'Tenths'],
      answer: 2,
      explain: 'Θ counts twelfths: the upper bead is 6/12 (semis) and each lower bead 1/12, up to 11/12.'
    },
    {
      q: 'Roman numerals are not positional. How could Romans still add with carries on the abacus?',
      options: ['They converted every number to Greek numerals first', 'Each column of the abacus is a decimal place', 'They used a separate table of all possible sums', 'The abacus carried automatically with a spring'],
      answer: 1,
      explain: 'On the abacus every column is a place, so the operator works with digits and carries exactly as we do.'
    },
    {
      q: 'Where does the word “calculate” come from?',
      options: ['From the Greek word for a counting board', 'From the name of a Roman mathematician', 'From the Latin word for a bronze plate', 'From calculi, the small pebbles used on counting boards'],
      answer: 3,
      explain: 'Romans calculated on counting boards with small pebbles, calculi; this gave us “calculate” and “calculator”.'
    },
    {
      q: 'Which English words come from the Roman uncia, 1/12?',
      options: ['“Unit” and “unique”', '“Ounce” and “inch”', '“Dozen” and “decimal”', '“Coin” and “cent”'],
      answer: 1,
      explain: 'The uncia was the basic Roman fraction of money, weight and length; it gave us the words “ounce” and “inch”.'
    }
  ],
  ru: [
    {
      q: 'В колонке X к знакам придвинуты верхняя косточка и три нижние. Что показывает колонка?',
      options: ['8, то есть 80', '4, то есть 40', '3, то есть 30', '9, то есть 90'],
      answer: 0,
      explain: 'Верхняя косточка стоит 5, каждая нижняя — 1: 5 + 3 = 8 единиц разряда, а в разряде десятков это 80.'
    },
    {
      q: 'Что считает колонка, отмеченная знаком Θ?',
      options: ['Сотни тысяч', 'Отрицательные числа', 'Двенадцатые доли (унции)', 'Десятые доли'],
      answer: 2,
      explain: 'Θ считает двенадцатые: верхняя косточка — 6/12 (семис), каждая нижняя — 1/12, всего до 11/12.'
    },
    {
      q: 'Римские цифры непозиционны. Как же римляне складывали с переносом на абаке?',
      options: ['Сначала переводили все числа в греческую запись', 'Каждая колонка абака — это десятичный разряд', 'Пользовались отдельной таблицей всех возможных сумм', 'Абак делал перенос сам с помощью пружины'],
      answer: 1,
      explain: 'На абаке каждая колонка — разряд, поэтому счётчик работает с цифрами и переносами точно так же, как мы.'
    },
    {
      q: 'Откуда происходит слово «калькулятор»?',
      options: ['От греческого названия счётной доски', 'От имени римского математика', 'От латинского названия бронзовой пластины', 'От calculi — камешков, которыми считали на счётной доске'],
      answer: 3,
      explain: 'Римляне считали на досках с камешками — calculi; отсюда слова «калькуляция» и «калькулятор».'
    },
    {
      q: 'Какие английские слова произошли от римской унции (1/12)?',
      options: ['«Unit» и «unique»', '«Ounce» (унция) и «inch» (дюйм)', '«Dozen» и «decimal»', '«Coin» и «cent»'],
      answer: 1,
      explain: 'Унция была основной римской долей в деньгах, весе и длине; от неё произошли английские «ounce» и «inch».'
    }
  ]
};
