/* Quiz for the Difference Engine page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'For the squares 0, 1, 4, 9, 16 … which difference is constant?',
      options: ['The first difference, always 1', 'The third difference, always 6', 'The second difference, always 2', 'No difference is ever constant'],
      answer: 2,
      explain: 'The first differences are the odd numbers 1, 3, 5, 7 …, and their differences are always 2. For a polynomial of degree n, the n-th difference is constant.'
    },
    {
      q: 'What does one turn of the crank do in the Difference Engine?',
      options: ['Adds each difference to the column on its left, giving the next value', 'Multiplies the current value by x', 'Calculates the polynomial again from its coefficients', 'Subtracts the last difference from every column'],
      answer: 0,
      explain: 'f += Δ¹, Δ¹ += Δ², Δ² += Δ³ …: only additions are needed, and the next line of the table appears.'
    },
    {
      q: 'For the cubes 1, 8, 27, 64 … what is the constant third difference?',
      options: ['3', '9', '27', '6'],
      answer: 3,
      explain: 'For a polynomial of degree n the n-th difference equals n! · aₙ; for x³ it is 3! = 6.'
    },
    {
      q: 'What problem was Babbage trying to solve with the Difference Engine?',
      options: ['Breaking military codes', 'Errors in hand-calculated, copied and typeset tables', 'Counting the population in a census', 'Controlling the patterns of a weaving loom'],
      answer: 1,
      explain: 'Errors crept into tables at every stage. The engine was to calculate the tables and print them, so no one had to copy a single figure.'
    },
    {
      q: 'What happened to Difference Engine No. 2?',
      options: ['Babbage finished it in 1849 and sold it', 'It was destroyed in a fire in 1834', 'The Science Museum in London built it from his drawings (1991)', 'It was never built, even as a model'],
      answer: 2,
      explain: 'It was not built in Babbage’s lifetime. The Science Museum completed the calculating section in 1991 and the printer in 2000; it works as designed.'
    }
  ],
  ru: [
    {
      q: 'Какая разность постоянна для квадратов 0, 1, 4, 9, 16 …?',
      options: ['Первая разность, всегда 1', 'Третья разность, всегда 6', 'Вторая разность, всегда 2', 'Ни одна разность не бывает постоянной'],
      answer: 2,
      explain: 'Первые разности — нечётные числа 1, 3, 5, 7 …, а их разности всегда равны 2. У многочлена степени n постоянна n-я разность.'
    },
    {
      q: 'Что делает один оборот ручки разностной машины?',
      options: ['Прибавляет каждую разность к столбцу слева от неё и даёт следующее значение', 'Умножает текущее значение на x', 'Заново вычисляет многочлен по коэффициентам', 'Вычитает последнюю разность из каждого столбца'],
      answer: 0,
      explain: 'f += Δ¹, Δ¹ += Δ², Δ² += Δ³ …: нужны только сложения, и появляется следующая строка таблицы.'
    },
    {
      q: 'Чему равна постоянная третья разность для кубов 1, 8, 27, 64 …?',
      options: ['3', '9', '27', '6'],
      answer: 3,
      explain: 'У многочлена степени n n-я разность равна n! · aₙ; для x³ это 3! = 6.'
    },
    {
      q: 'Какую задачу хотел решить Бэббидж своей разностной машиной?',
      options: ['Взлом военных шифров', 'Ошибки в таблицах, которые вручную считали, переписывали и набирали', 'Подсчёт населения при переписи', 'Управление узором на ткацком станке'],
      answer: 1,
      explain: 'Ошибки проникали в таблицы на каждом этапе. Машина должна была сама считать и печатать таблицы, чтобы человеку не приходилось переписывать ни одной цифры.'
    },
    {
      q: 'Что стало с разностной машиной № 2?',
      options: ['Бэббидж закончил её в 1849 году и продал', 'Она сгорела при пожаре в 1834 году', 'Музей науки в Лондоне построил её по чертежам Бэббиджа (1991)', 'Её так и не построили, даже в виде модели'],
      answer: 2,
      explain: 'При жизни Бэббиджа её не построили. Музей науки завершил вычислительную часть в 1991 году, а печатающее устройство — в 2000-м; машина работает так, как задумано.'
    }
  ]
};
