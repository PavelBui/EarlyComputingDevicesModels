/* Quiz for the Analytical Engine page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'Which parts of a modern computer correspond to the Store and the Mill?',
      options: ['Store = printer, Mill = keyboard', 'Store = memory, Mill = processor', 'Store = processor, Mill = memory', 'Store = program, Mill = data'],
      answer: 1,
      explain: 'The Store held numbers on columns of figure wheels (memory); the Mill did the arithmetic (processor).'
    },
    {
      q: 'Where did Babbage borrow the idea of giving the program on punched cards?',
      options: ['From the Jacquard loom', 'From the Hollerith tabulator', 'From railway tickets', 'From the Pascaline'],
      answer: 0,
      explain: 'In the Jacquard loom chains of punched cards controlled the woven pattern; Babbage used cards for operations, variables and numbers.'
    },
    {
      q: 'In the model, when does a card B k send the cards back by k?',
      options: ['Always, every time it is read', 'Only when the Store is full', 'Only if the run-up lever is set (the last result was negative)', 'Only after a print card'],
      answer: 2,
      explain: 'Conditional jumps depending on a result give loops and conditions, the key features of a general-purpose computer.'
    },
    {
      q: 'What is Ada Lovelace’s Note G famous for?',
      options: ['It was the first description of binary numbers', 'It contained the drawings of the Mill', 'It proved that the engine could never be built', 'It gave a detailed plan for computing Bernoulli numbers, often called the first published program'],
      answer: 3,
      explain: 'Lovelace translated Menabrea’s article in 1843 and added Notes; Note G is often called the first published computer program.'
    },
    {
      q: 'Was the Analytical Engine built?',
      options: ['Yes, it worked in London from 1871', 'No: only a trial model of part of the Mill and the printing mechanism existed at Babbage’s death', 'Yes, Ada Lovelace completed it after Babbage’s death', 'Yes, Howard Aiken built it as the Harvard Mark I'],
      answer: 1,
      explain: 'Babbage improved the design until his death in 1871, but the engine was never built; a trial piece is in the Science Museum in London.'
    }
  ],
  ru: [
    {
      q: 'Каким частям современного компьютера соответствуют Склад и Мельница?',
      options: ['Склад — принтер, Мельница — клавиатура', 'Склад — память, Мельница — процессор', 'Склад — процессор, Мельница — память', 'Склад — программа, Мельница — данные'],
      answer: 1,
      explain: 'Склад хранил числа на столбцах цифровых колёс (память), Мельница выполняла арифметику (процессор).'
    },
    {
      q: 'Откуда Бэббидж заимствовал идею задавать программу перфокартами?',
      options: ['У ткацкого станка Жаккара', 'У табулятора Холлерита', 'У железнодорожных билетов', 'У паскалины'],
      answer: 0,
      explain: 'В станке Жаккара цепочки перфокарт управляли узором ткани; Бэббидж использовал карты операций, переменных и чисел.'
    },
    {
      q: 'Когда в модели карта B k возвращает карты на k назад?',
      options: ['Всегда, каждый раз, когда её читают', 'Только когда Склад заполнен', 'Только если поднят рычаг переноса (последний результат отрицательный)', 'Только после карты печати'],
      answer: 2,
      explain: 'Условные переходы в зависимости от результата дают циклы и ветвления — главные свойства универсального компьютера.'
    },
    {
      q: 'Чем знаменито Примечание G Ады Лавлейс?',
      options: ['Это первое описание двоичной системы', 'В нём были чертежи Мельницы', 'В нём доказано, что машину построить нельзя', 'В нём подробный план вычисления чисел Бернулли — его часто называют первой опубликованной программой'],
      answer: 3,
      explain: 'В 1843 году Лавлейс перевела статью Менабреа и добавила свои Примечания; Примечание G часто называют первой опубликованной компьютерной программой.'
    },
    {
      q: 'Была ли построена аналитическая машина?',
      options: ['Да, она работала в Лондоне с 1871 года', 'Нет: к смерти Бэббиджа существовала лишь пробная модель части Мельницы и печатающего механизма', 'Да, её достроила Ада Лавлейс после смерти Бэббиджа', 'Да, Говард Эйкен построил её под названием Harvard Mark I'],
      answer: 1,
      explain: 'Бэббидж совершенствовал проект до своей смерти в 1871 году, но машину так и не построили; пробная модель хранится в Музее науки в Лондоне.'
    }
  ]
};
