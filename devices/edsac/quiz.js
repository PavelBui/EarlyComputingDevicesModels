/* EDSAC quiz: data only (the quiz engine is shared). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What is the main idea of a stored-program (von Neumann) computer such as EDSAC?',
      options: [
        'The program is wired with cables and switches before each task',
        'The program is read from punched film, one order at a time, and never stored',
        'Orders and numbers are kept in the same memory, and orders are themselves numbers',
        'Each order has its own separate memory, apart from the data'
      ],
      answer: 2,
      explain: 'In EDSAC the store holds both the program and the data. That is why a program can be loaded quickly and can even change its own orders.'
    },
    {
      q: 'In which order does the control unit handle every instruction?',
      options: [
        'Fetch → decode → execute',
        'Execute → fetch → decode',
        'Decode → execute → fetch',
        'Print → add → stop'
      ],
      answer: 0,
      explain: 'First the order is fetched from the store into the order register, then it is decoded (what to do, with which word), then it is executed. Then the cycle repeats.'
    },
    {
      q: 'What does the Sequence Control register (SCT, the program counter) hold?',
      options: [
        'The result of the last addition',
        'The number of lines printed so far',
        'The multiplier for the next multiplication',
        'The address of the next order to fetch'
      ],
      answer: 3,
      explain: 'After each fetch the SCT grows by 1, so orders run one after another. A jump (E or G) simply puts a new address into the SCT.'
    },
    {
      q: 'The accumulator holds 7 and word 20 holds 5. What happens after the order T 20?',
      options: [
        'Word 20 = 12, accumulator = 7',
        'Word 20 = 7, accumulator = 0',
        'Word 20 = 5, accumulator = 0',
        'The teleprinter prints 7'
      ],
      answer: 1,
      explain: 'T stores the accumulator in the given word and then clears the accumulator. U would store it without clearing.'
    },
    {
      q: 'The order in word 8 is E 0 and the accumulator holds −1. Which order runs next?',
      options: [
        'The order in word 0, because E always jumps',
        'None: the machine stops',
        'The order in word 9, because E jumps only when the accumulator is ≥ 0',
        'The order in word 1'
      ],
      answer: 2,
      explain: 'E is a conditional jump: it changes the SCT only if the accumulator is zero or positive. With −1 there is no jump, and the SCT already points to word 9.'
    }
  ],
  ru: [
    {
      q: 'В чём главная идея компьютера с хранимой программой (архитектуры фон Неймана), такого как EDSAC?',
      options: [
        'Программу перед каждой задачей собирают кабелями и переключателями',
        'Программу читают с перфорированной плёнки по одной команде и нигде не хранят',
        'Команды и числа хранятся в одной памяти, и сами команды — тоже числа',
        'Для каждой команды есть своя отдельная память, не связанная с данными'
      ],
      answer: 2,
      explain: 'В памяти EDSAC лежат и программа, и данные. Поэтому программу можно быстро загрузить, а программа может даже изменять собственные команды.'
    },
    {
      q: 'В каком порядке устройство управления обрабатывает каждую команду?',
      options: [
        'Выборка → декодирование → выполнение',
        'Выполнение → выборка → декодирование',
        'Декодирование → выполнение → выборка',
        'Печать → сложение → стоп'
      ],
      answer: 0,
      explain: 'Сначала команда выбирается из памяти в регистр команды, затем декодируется (что делать и с каким словом), затем выполняется. После этого цикл повторяется.'
    },
    {
      q: 'Что хранит счётчик команд (SCT, Sequence Control)?',
      options: [
        'Результат последнего сложения',
        'Количество напечатанных строк',
        'Множитель для следующего умножения',
        'Адрес следующей команды, которую нужно выбрать'
      ],
      answer: 3,
      explain: 'После каждой выборки SCT увеличивается на 1, поэтому команды выполняются одна за другой. Переход (E или G) просто записывает в SCT новый адрес.'
    },
    {
      q: 'В аккумуляторе 7, в слове 20 — число 5. Что будет после команды T 20?',
      options: [
        'Слово 20 = 12, аккумулятор = 7',
        'Слово 20 = 7, аккумулятор = 0',
        'Слово 20 = 5, аккумулятор = 0',
        'Телепринтер напечатает 7'
      ],
      answer: 1,
      explain: 'T записывает аккумулятор в указанное слово, а затем очищает аккумулятор. Команда U записала бы его без очистки.'
    },
    {
      q: 'В слове 8 команда E 0, в аккумуляторе −1. Какая команда выполнится следующей?',
      options: [
        'Команда из слова 0, потому что E переходит всегда',
        'Никакая: машина остановится',
        'Команда из слова 9, потому что E переходит, только если аккумулятор ≥ 0',
        'Команда из слова 1'
      ],
      answer: 2,
      explain: 'E — условный переход: он меняет SCT, только если аккумулятор равен нулю или положителен. При −1 перехода нет, а SCT уже указывает на слово 9.'
    }
  ]
};
