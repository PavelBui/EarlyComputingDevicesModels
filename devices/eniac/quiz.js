/* ENIAC: quiz questions (data only). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'How did an ENIAC accumulator store one decimal digit?',
      options: [
        'As 4 binary bits, like a modern computer',
        'As a ring counter of 10 flip-flops: exactly one is on, and a neon lamp shows which',
        'As the angle of a toothed wheel with 10 teeth',
        'As a charge on a capacitor in a memory drum'
      ],
      answer: 1,
      explain: 'ENIAC was decimal. Each digit was a ring of 10 electronic stages; every pulse moved the “on” stage one step, and passing from 9 to 0 produced a carry to the next digit.'
    },
    {
      q: 'An accumulator digit shows 7 and receives 5 pulses. What happens?',
      options: [
        'The digit becomes 12',
        'The machine stops with an overflow error',
        'The digit becomes 2 and a carry is sent to the next digit',
        'The digit stays 7 because only one pulse per addition is allowed'
      ],
      answer: 2,
      explain: '7 → 8 → 9 → 0 → 1 → 2: on the way the ring passes 9 → 0, which sets the carry; the carry adds 1 to the next decade later in the same addition time.'
    },
    {
      q: 'How was a new problem “programmed” on ENIAC as it was built in 1945?',
      options: [
        'By typing instructions on a keyboard into memory',
        'By punching the program on film, as in the Zuse Z3',
        'By loading a program from magnetic tape',
        'By plugging program cables between the units and setting switches on the panels'
      ],
      answer: 3,
      explain: 'The program was not stored in memory. Cables carried program pulses from one unit to the next, and switches chose each unit’s operation and repeat count.'
    },
    {
      q: 'Why did ENIAC’s way of programming lead to the idea of the stored program?',
      options: [
        'Setting up a new problem with cables and switches could take days, while the calculation itself took seconds',
        'Cables were too expensive to buy',
        'Vacuum tubes could not count in decimal',
        'The army did not allow anyone to touch the switches'
      ],
      answer: 0,
      explain: 'The electronics were very fast, but changing the program by hand was very slow. Keeping the program in memory, like the numbers, solves this; EDSAC (1949) was one of the first such machines.'
    },
    {
      q: 'One ENIAC addition time was 20 pulses at 100 kHz. About how many additions per second is that?',
      options: [
        'About 5',
        'About 5 000',
        'About 100 000',
        'About 5 000 000'
      ],
      answer: 1,
      explain: '20 pulses × 10 µs = 200 µs per addition, and 1 s ÷ 200 µs = 5 000 additions per second, more than a thousand times faster than relay machines.'
    }
  ],
  ru: [
    {
      q: 'Как аккумулятор ENIAC хранил одну десятичную цифру?',
      options: [
        'Как 4 двоичных бита, как современный компьютер',
        'Как кольцевой счётчик из 10 триггеров: включён ровно один, и неоновая лампа показывает какой',
        'Как угол поворота зубчатого колеса с 10 зубцами',
        'Как заряд конденсатора на магнитном барабане'
      ],
      answer: 1,
      explain: 'ENIAC был десятичным. Каждая цифра — кольцо из 10 электронных ступеней; каждый импульс сдвигал «включённую» ступень на один шаг, а переход с 9 на 0 давал перенос в следующую цифру.'
    },
    {
      q: 'Цифра аккумулятора показывает 7 и получает 5 импульсов. Что произойдёт?',
      options: [
        'Цифра станет 12',
        'Машина остановится с ошибкой переполнения',
        'Цифра станет 2, и в следующую цифру пойдёт перенос',
        'Цифра останется 7, потому что за одно сложение разрешён только один импульс'
      ],
      answer: 2,
      explain: '7 → 8 → 9 → 0 → 1 → 2: по пути кольцо проходит 9 → 0, и это включает перенос; перенос прибавляет 1 к следующему разряду позже в том же такте сложения.'
    },
    {
      q: 'Как «программировали» новую задачу на ENIAC в том виде, в каком его построили в 1945 году?',
      options: [
        'Набирали команды на клавиатуре в память',
        'Пробивали программу на киноплёнке, как у Z3 Цузе',
        'Загружали программу с магнитной ленты',
        'Вставляли программные кабели между блоками и устанавливали переключатели на панелях'
      ],
      answer: 3,
      explain: 'Программа не хранилась в памяти. Кабели передавали программные импульсы от одного блока к другому, а переключатели задавали операцию каждого блока и число повторений.'
    },
    {
      q: 'Почему способ программирования ENIAC привёл к идее хранимой программы?',
      options: [
        'Набор новой задачи кабелями и переключателями мог занимать дни, а сам расчёт — секунды',
        'Кабели были слишком дорогими',
        'Электронные лампы не умели считать в десятичной системе',
        'Армия запрещала кому-либо трогать переключатели'
      ],
      answer: 0,
      explain: 'Электроника была очень быстрой, а смена программы вручную — очень медленной. Если хранить программу в памяти, как числа, эта проблема исчезает; EDSAC (1949) был одной из первых таких машин.'
    },
    {
      q: 'Такт сложения ENIAC — это 20 импульсов при частоте 100 кГц. Примерно сколько сложений в секунду это даёт?',
      options: [
        'Около 5',
        'Около 5000',
        'Около 100 000',
        'Около 5 000 000'
      ],
      answer: 1,
      explain: '20 импульсов × 10 мкс = 200 мкс на сложение, а 1 с ÷ 200 мкс = 5000 сложений в секунду — более чем в тысячу раз быстрее релейных машин.'
    }
  ]
};
