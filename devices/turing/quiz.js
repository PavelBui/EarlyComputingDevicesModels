/* Quiz for the Turing machine page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What does a Turing machine do in one step?',
      options: ['Reads the whole tape and writes the answer', 'Reads one square, writes a symbol, moves one square left or right and changes state', 'Adds the numbers in two neighbouring squares', 'Chooses a random rule and applies it'],
      answer: 1,
      explain: 'Every step follows the transition table for the current state and the symbol read. Nothing more is needed.'
    },
    {
      q: 'What happens when there is no rule for the current state and symbol?',
      options: ['The machine moves right and tries again', 'The machine goes back to the start state', 'The machine writes a blank and continues', 'The machine stops'],
      answer: 3,
      explain: 'Without a rule the machine cannot make a step, so it stops; in the table such a cell is shown as “—”.'
    },
    {
      q: 'The parity program has no counter. How does it remember whether the number of 1s so far is even or odd?',
      options: ['In its state: q0 means “even so far”, q1 “odd so far”', 'It writes the count in binary at the end of the tape', 'It counts the steps it has made', 'It marks every second 1 with an X'],
      answer: 0,
      explain: 'The state itself is the memory: every 1 switches between q0 and q1.'
    },
    {
      q: 'What was Turing’s machine in 1936?',
      options: ['An electromechanical code-breaking machine', 'The first electronic computer built in Manchester', 'A mathematical thought experiment, not a device that was built', 'A relay computer built for the British army'],
      answer: 2,
      explain: 'Turing imagined an idealised human “computer” with pencil and paper; physical models are modern illustrations.'
    },
    {
      q: 'The model warns that a machine may never halt. Why can it not simply tell you whether it will?',
      options: ['No program can decide this for every machine: the halting problem is undecidable', 'The browser is too slow to run enough steps', 'The tape of the model is too short', 'Turing machines always halt sooner or later'],
      answer: 0,
      explain: 'Turing proved that no machine can decide such questions for every machine; today this is stated as the undecidability of the halting problem.'
    }
  ],
  ru: [
    {
      q: 'Что делает машина Тьюринга за один шаг?',
      options: ['Читает всю ленту и записывает ответ', 'Читает одну клетку, пишет символ, сдвигается на клетку влево или вправо и меняет состояние', 'Складывает числа в двух соседних клетках', 'Выбирает случайное правило и выполняет его'],
      answer: 1,
      explain: 'Каждый шаг выполняется по таблице переходов для текущего состояния и прочитанного символа. Больше ничего не нужно.'
    },
    {
      q: 'Что происходит, если для текущего состояния и символа нет правила?',
      options: ['Машина сдвигается вправо и пробует снова', 'Машина возвращается в начальное состояние', 'Машина пишет пробел и продолжает работу', 'Машина останавливается'],
      answer: 3,
      explain: 'Без правила сделать шаг невозможно, и машина останавливается; в таблице такая клетка отмечена знаком «—».'
    },
    {
      q: 'В программе проверки чётности нет счётчика. Как машина помнит, чётно или нечётно число уже прочитанных единиц?',
      options: ['Своим состоянием: q0 — «пока чётно», q1 — «пока нечётно»', 'Записывает счёт в двоичном виде в конце ленты', 'Считает сделанные шаги', 'Помечает каждую вторую единицу символом X'],
      answer: 0,
      explain: 'Память — это само состояние: каждая единица переключает машину между q0 и q1.'
    },
    {
      q: 'Чем была машина Тьюринга в 1936 году?',
      options: ['Электромеханической машиной для взлома шифров', 'Первым электронным компьютером, построенным в Манчестере', 'Математическим мысленным экспериментом, а не построенным устройством', 'Релейным компьютером для британской армии'],
      answer: 2,
      explain: 'Тьюринг представил идеализированного человека-вычислителя с карандашом и бумагой; физические модели — современные иллюстрации.'
    },
    {
      q: 'Модель предупреждает, что машина, возможно, никогда не остановится. Почему она не может просто сказать, остановится ли машина?',
      options: ['Никакая программа не может решить это для любой машины: проблема остановки неразрешима', 'Браузер слишком медленный, чтобы сделать достаточно шагов', 'Лента модели слишком короткая', 'Машины Тьюринга рано или поздно всегда останавливаются'],
      answer: 0,
      explain: 'Тьюринг доказал, что никакая машина не может решать такие вопросы для любой машины; сегодня это формулируют как неразрешимость проблемы остановки.'
    }
  ]
};
