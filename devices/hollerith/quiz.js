/* Quiz for the Hollerith tabulating machine page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'How does the tabulator “read” a hole in a card?',
      options: ['A light shines through the hole onto a photocell', 'A clerk feels the holes and presses a key', 'A pin passes through the hole into mercury and closes a circuit', 'A magnet senses the missing cardboard'],
      answer: 2,
      explain: 'Where there is a hole, a spring-loaded pin dips into a cup of mercury and closes a circuit; elsewhere the card stops the pin.'
    },
    {
      q: 'What does one punched card represent in the census?',
      options: ['One person, with one hole in every field', 'One family, with a hole for each member', 'One town, with a hole for every hundred people', 'One question, with a hole for each answer given'],
      answer: 0,
      explain: 'Each card is one person; the clerk punched one position in every field with the pantograph punch.'
    },
    {
      q: 'What does a counter wired with relays as an “AND” counter do?',
      options: ['It counts every card twice', 'It adds the values of two dials', 'It moves when either of two holes is punched', 'It moves only when two circuits are closed at the same time'],
      answer: 3,
      explain: 'For example, “married” and “age 30–44”: the counter moves only for cards with both holes, a logical AND.'
    },
    {
      q: 'Why did the US Census Office need a faster method for 1890?',
      options: ['The 1880 census took about eight years to process by hand', 'The government wanted to cut the number of clerks to zero', 'Paper tally sheets had been banned', 'The 1880 census results had been lost in a fire'],
      answer: 0,
      explain: 'The country was growing fast, and a hand count threatened to be out of date before it was finished.'
    },
    {
      q: 'Which well-known company grew out of Hollerith’s Tabulating Machine Company?',
      options: ['General Electric', 'Remington Rand', 'IBM', 'Bell Telephone'],
      answer: 2,
      explain: 'In 1911 it merged into the Computing-Tabulating-Recording Company (CTR), renamed International Business Machines (IBM) in 1924.'
    }
  ],
  ru: [
    {
      q: 'Как табулятор «читает» отверстие в карте?',
      options: ['Свет проходит через отверстие и падает на фотоэлемент', 'Служащий нащупывает отверстия и нажимает клавишу', 'Штырёк проходит через отверстие в ртуть и замыкает цепь', 'Магнит чувствует, что картона нет'],
      answer: 2,
      explain: 'Там, где есть отверстие, подпружиненный штырёк погружается в чашечку с ртутью и замыкает цепь; в остальных местах его останавливает карта.'
    },
    {
      q: 'Что означает одна перфокарта при переписи?',
      options: ['Одного человека, с одним отверстием в каждом поле', 'Одну семью, с отверстием для каждого её члена', 'Один город, с отверстием на каждую сотню жителей', 'Один вопрос, с отверстием для каждого ответа'],
      answer: 0,
      explain: 'Каждая карта — один человек; служащий пробивал на пантографе одну позицию в каждом поле.'
    },
    {
      q: 'Что делает счётчик, подключённый через реле по схеме «И»?',
      options: ['Считает каждую карту дважды', 'Складывает показания двух циферблатов', 'Срабатывает, если пробито любое из двух отверстий', 'Срабатывает, только если две цепи замкнуты одновременно'],
      answer: 3,
      explain: 'Например, «в браке» и «возраст 30–44»: счётчик срабатывает только на карты с обоими отверстиями — это логическое И.'
    },
    {
      q: 'Почему Бюро переписи США понадобился более быстрый способ к 1890 году?',
      options: ['Ручная обработка переписи 1880 года заняла около восьми лет', 'Правительство хотело совсем обойтись без служащих', 'Бумажные бланки для подсчёта запретили', 'Результаты переписи 1880 года сгорели при пожаре'],
      answer: 0,
      explain: 'Страна быстро росла, и ручной подсчёт грозил устареть раньше, чем его закончат.'
    },
    {
      q: 'Какая известная компания выросла из фирмы Холлерита Tabulating Machine Company?',
      options: ['General Electric', 'Remington Rand', 'IBM', 'Bell Telephone'],
      answer: 2,
      explain: 'В 1911 году фирма вошла в Computing-Tabulating-Recording Company (CTR), которую в 1924 году переименовали в International Business Machines (IBM).'
    }
  ]
};
