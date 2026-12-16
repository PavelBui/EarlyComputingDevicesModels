/* Quiz for the Leibniz stepped reckoner page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'Why does the stepped drum have nine ridges of different lengths?',
      options: ['So that the drum is lighter and turns more easily', 'The position of the small gear decides how many ridges catch it: 0 to 9', 'Each ridge carries one to the next drum', 'The long ridges are for adding, the short ones for subtracting'],
      answer: 1,
      explain: 'The ridges have lengths 1 to 9. Where the small gear stands decides how many ridges it meets in one turn, so it turns by 0 to 9 steps.'
    },
    {
      q: 'You multiply by 30 instead of by 3. What do you change?',
      options: ['Turn the crank 30 times', 'Change every digit of the multiplicand', 'Shift the setting section one place along the result register', 'Turn the crank backward 3 times'],
      answer: 2,
      explain: 'The setting section slides along the result register, so the set number can be added as units, tens, hundreds…'
    },
    {
      q: 'How does the operator get the quotient when dividing on the Leibniz machine?',
      options: ['It is written down on paper digit by digit, because there is no revolution counter', 'It appears in a revolution counter', 'It is shown on the multiplier dial', 'It appears in the setting section after the last turn'],
      answer: 0,
      explain: 'The machine has no revolution counter, so the operator counts the backward turns at each position and writes each quotient digit down.'
    },
    {
      q: 'What did Leibniz want his machine to do that Pascal’s machine could not?',
      options: ['Print its results', 'Work with binary numbers', 'Calculate astronomical tables', 'Multiply and divide, not only add and subtract'],
      answer: 3,
      explain: 'Pascal’s machine could only add and subtract; Leibniz wanted one that would also multiply and divide.'
    },
    {
      q: 'Which later machine was built on the Leibniz stepped drum?',
      options: ['The Thomas arithmometer (1820)', 'The Pascaline (1645)', 'The Odhner arithmometer', 'The Hollerith tabulator'],
      answer: 0,
      explain: 'The stepped drum drove the Thomas arithmometer, the first commercially successful calculator. Odhner later replaced it with the pinwheel.'
    }
  ],
  ru: [
    {
      q: 'Зачем у ступенчатого валика девять рёбер разной длины?',
      options: ['Чтобы валик был легче и проще вращался', 'Положение малой шестерни определяет, сколько рёбер её зацепят: от 0 до 9', 'Каждое ребро переносит единицу на следующий валик', 'Длинные рёбра нужны для сложения, короткие — для вычитания'],
      answer: 1,
      explain: 'Рёбра имеют длину от 1 до 9. От положения малой шестерни зависит, сколько рёбер она встретит за оборот, — она повернётся на 0…9 шагов.'
    },
    {
      q: 'Нужно умножить не на 3, а на 30. Что вы меняете?',
      options: ['Крутите ручку 30 раз', 'Меняете все цифры множимого', 'Сдвигаете установочную часть на один разряд вдоль счётчика результата', 'Трижды крутите ручку назад'],
      answer: 2,
      explain: 'Установочная часть сдвигается вдоль счётчика результата, поэтому набранное число можно прибавлять как единицы, десятки, сотни…'
    },
    {
      q: 'Как получить частное при делении на машине Лейбница?',
      options: ['Записать на бумаге цифру за цифрой: счётчика оборотов нет', 'Прочитать его в счётчике оборотов', 'Прочитать его на диске множителя', 'Оно появится в установочной части после последнего оборота'],
      answer: 0,
      explain: 'Счётчика оборотов у машины нет, поэтому вычислитель считает обороты назад в каждом положении и записывает цифры частного.'
    },
    {
      q: 'Чего хотел добиться Лейбниц, чего не умела машина Паскаля?',
      options: ['Печатать результаты', 'Работать с двоичными числами', 'Рассчитывать астрономические таблицы', 'Умножать и делить, а не только складывать и вычитать'],
      answer: 3,
      explain: 'Машина Паскаля только складывала и вычитала; Лейбниц хотел, чтобы машина ещё умножала и делила.'
    },
    {
      q: 'Какая более поздняя машина была построена на ступенчатом валике Лейбница?',
      options: ['Арифмометр Томаса (1820)', 'Паскалина (1645)', 'Арифмометр Однера', 'Табулятор Холлерита'],
      answer: 0,
      explain: 'Ступенчатый валик стал основой арифмометра Томаса — первого коммерчески успешного калькулятора. Однер позже заменил валик колесом Однера.'
    }
  ]
};
