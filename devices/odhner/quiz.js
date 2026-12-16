/* Quiz for the Odhner arithmometer page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What happens inside a pinwheel when you move a setting lever to 7?',
      options: ['A gear slides to the 7th ridge of a stepped drum', 'A cam pushes out 7 pins from the edge of the wheel', 'The wheel is turned 7 steps at once', 'Seven electric contacts are closed'],
      answer: 1,
      explain: 'Each lever turns a cam that pushes out 0 to 9 pins; one crank turn advances the result digit by as many steps as there are pins out.'
    },
    {
      q: 'How does the Odhner arithmometer subtract?',
      options: ['The crank is turned backwards', 'A lever reverses the drive, the crank turns forward', 'Nines’ complements are set on the levers', 'The carriage is moved to the left end'],
      answer: 0,
      explain: 'Turning the crank backwards subtracts the set number from the result register.'
    },
    {
      q: 'During division, the bell rings. What does it mean, and what do you do?',
      options: ['The quotient is ready: read it from the result register', 'The register is full: clear it with the wing nuts', 'The divisor is zero: stop the calculation', 'One subtraction too many: make one forward turn to undo it'],
      answer: 3,
      explain: 'The bell warns that the result has passed through zero; one forward turn undoes the extra subtraction, then the carriage is shifted.'
    },
    {
      q: 'What gave Odhner the idea for his machine?',
      options: ['Reading about Babbage’s Analytical Engine', 'Studying Pascal’s machine in a museum', 'Repairing a Thomas arithmometer', 'Working on the US census'],
      answer: 2,
      explain: 'While repairing a Thomas stepped-drum arithmometer he decided that a calculator could be made much smaller and simpler.'
    },
    {
      q: 'Which mass-produced Soviet calculator descended from the Odhner design?',
      options: ['The Felix arithmometer', 'The Brunsviga', 'The schoty', 'The Facit'],
      answer: 0,
      explain: 'The Felix arithmometer was made in the USSR from 1929 to the 1970s; Brunsviga (Germany) and Facit (Sweden) were other pinwheel descendants.'
    }
  ],
  ru: [
    {
      q: 'Что происходит в колесе Однера, когда установочный рычажок ставят на 7?',
      options: ['Шестерня сдвигается к 7-му ребру ступенчатого валика', 'Кулачок выдвигает из края колеса 7 зубьев (штифтов)', 'Колесо сразу поворачивается на 7 шагов', 'Замыкаются семь электрических контактов'],
      answer: 1,
      explain: 'Каждый рычажок поворачивает кулачок, выдвигающий от 0 до 9 зубьев; за оборот ручки цифра результата продвигается на столько шагов, сколько зубьев выдвинуто.'
    },
    {
      q: 'Как арифмометр Однера вычитает?',
      options: ['Ручку вращают в обратную сторону', 'Рычаг меняет направление передачи, ручку крутят вперёд', 'На рычажках набирают дополнения до девяти', 'Каретку сдвигают в крайнее левое положение'],
      answer: 0,
      explain: 'Оборот ручки назад вычитает набранное число из счётчика результата.'
    },
    {
      q: 'При делении зазвенел звонок. Что это значит и что делать?',
      options: ['Частное готово: прочитать его в счётчике результата', 'Счётчик переполнен: сбросить его барашками', 'Делитель равен нулю: прекратить вычисление', 'Сделано одно лишнее вычитание: отменить его одним оборотом вперёд'],
      answer: 3,
      explain: 'Звонок предупреждает, что результат перешёл через ноль; один оборот вперёд отменяет лишнее вычитание, затем каретку сдвигают.'
    },
    {
      q: 'Что навело Однера на мысль о его машине?',
      options: ['Статья об аналитической машине Бэббиджа', 'Изучение машины Паскаля в музее', 'Ремонт арифмометра Томаса', 'Работа на переписи населения США'],
      answer: 2,
      explain: 'Ремонтируя арифмометр Томаса со ступенчатыми валиками, он решил, что калькулятор можно сделать гораздо меньше и проще.'
    },
    {
      q: 'Какой массовый советский арифмометр произошёл от конструкции Однера?',
      options: ['«Феликс»', '«Брунсвига»', 'Русские счёты', '«Фацит»'],
      answer: 0,
      explain: '«Феликс» выпускали в СССР с 1929 года до 1970-х; «Брунсвига» (Германия) и «Фацит» (Швеция) — другие потомки колеса Однера.'
    }
  ]
};
