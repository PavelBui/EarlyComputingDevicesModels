/* Quiz data for the Jacquard loom page (data only; the quiz engine is shared). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What does one punched card of a Jacquard loom correspond to?',
      options: [
        'The whole pattern of the cloth',
        'One row of the pattern: one pick of the weft',
        'One warp thread along the whole length of the cloth',
        'One colour used in the pattern'
      ],
      answer: 1,
      explain: 'Each card controls one pick: its row of holes says, thread by thread, which warp threads are lifted for this row.'
    },
    {
      q: 'A needle meets a hole in the card. What happens to its warp thread?',
      options: [
        'The thread stays down and the weft covers it',
        'The thread is cut',
        'The needle passes through, its hook stays on the knife, and the thread is lifted',
        'The shuttle stops at this thread'
      ],
      answer: 2,
      explain: 'Hole = 1: the needle passes through, the hook is not pushed off the knife, so the rising griffe lifts the thread and the warp shows on top.'
    },
    {
      q: 'A card for 8 warp threads reads 10110010. How many warp threads are lifted for this row?',
      options: ['4', '3', '5', '8'],
      answer: 0,
      explain: 'Every 1 is a hole and lifts one thread: 1+0+1+1+0+0+1+0 = 4.'
    },
    {
      q: 'Why is the Jacquard loom called an ancestor of programmable machines, although it is not a computer?',
      options: [
        'It added and multiplied numbers punched on the cards',
        'It chose the next card depending on the result of the previous one',
        'It stored the colours of the threads in its memory',
        'It executed a stored, replaceable sequence of instructions: change the cards and the same machine weaves another pattern'
      ],
      answer: 3,
      explain: 'The loom does not calculate or make decisions; it executes instructions stored outside the machine. Replacing the program without rebuilding the machine was the new idea.'
    },
    {
      q: 'Who borrowed the idea of punched cards from the Jacquard loom?',
      options: [
        'Blaise Pascal for the Pascaline',
        'Charles Babbage for the Analytical Engine, and later Herman Hollerith for census data',
        'John Napier for his multiplication rods',
        'Gottfried Leibniz for the stepped reckoner'
      ],
      answer: 1,
      explain: 'Babbage planned to program the Analytical Engine with Jacquard-type cards; Hollerith used punched cards to store and count the 1890 US census. Pascal, Napier and Leibniz lived before Jacquard.'
    }
  ],
  ru: [
    {
      q: 'Чему соответствует одна перфокарта жаккардового станка?',
      options: [
        'Всему узору ткани',
        'Одному ряду узора: одной прокидке утка',
        'Одной нити основы по всей длине ткани',
        'Одному цвету узора'
      ],
      answer: 1,
      explain: 'Каждая карта управляет одной прокидкой: её ряд отверстий нить за нитью указывает, какие нити основы поднять в этом ряду.'
    },
    {
      q: 'Игла попала в отверстие карты. Что происходит с её нитью основы?',
      options: [
        'Нить остаётся внизу, и её закрывает уток',
        'Нить обрезается',
        'Игла проходит насквозь, крючок остаётся на ноже, и нить поднимается',
        'Челнок останавливается у этой нити'
      ],
      answer: 2,
      explain: 'Отверстие = 1: игла проходит насквозь, крючок не сдвигается с ножа, поднимающийся грифф поднимает нить, и сверху видна основа.'
    },
    {
      q: 'Карта для 8 нитей основы записана как 10110010. Сколько нитей основы поднимется в этом ряду?',
      options: ['4', '3', '5', '8'],
      answer: 0,
      explain: 'Каждая 1 — это отверстие, и она поднимает одну нить: 1+0+1+1+0+0+1+0 = 4.'
    },
    {
      q: 'Почему жаккардовый станок называют предком программируемых машин, хотя это не компьютер?',
      options: [
        'Он складывал и умножал числа, пробитые на картах',
        'Он выбирал следующую карту в зависимости от результата предыдущей',
        'Он хранил цвета нитей в своей памяти',
        'Он выполнял записанную сменную последовательность команд: смените карты — и та же машина соткёт другой узор'
      ],
      answer: 3,
      explain: 'Станок ничего не вычисляет и не принимает решений; он выполняет команды, записанные вне машины. Новой идеей была замена программы без переделки самой машины.'
    },
    {
      q: 'Кто заимствовал идею перфокарт у жаккардового станка?',
      options: [
        'Блез Паскаль для паскалины',
        'Чарльз Бэббидж для Аналитической машины, а позже Герман Холлерит для данных переписи',
        'Джон Непер для своих палочек',
        'Готфрид Лейбниц для своей машины'
      ],
      answer: 1,
      explain: 'Бэббидж собирался программировать Аналитическую машину картами жаккардового типа; Холлерит хранил и подсчитывал на перфокартах перепись США 1890 года. Паскаль, Непер и Лейбниц жили раньше Жаккара.'
    }
  ]
};
