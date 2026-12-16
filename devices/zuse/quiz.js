/* Quiz for the Zuse Z1–Z3 page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'How is a number stored in a 22-bit Z3 word?',
      options: ['22 binary digits of a whole number', '1 sign bit, a 7-bit exponent and a 14-bit mantissa', '5 decimal digits and 2 bits for the sign', '1 sign bit, a 14-bit exponent and a 7-bit mantissa'],
      answer: 1,
      explain: 'The Z3 used binary floating point: sign, 7-bit exponent and 14-bit mantissa, about 4 decimal digits.'
    },
    {
      q: 'Why is 1 ÷ 10 not exact on the Z3?',
      options: ['The Z3 has no division instruction', 'The keyboard cannot enter 0.1', '0.1 has no exact binary form and is rounded to a 14-bit mantissa', 'Dividing by 10 causes an overflow of the exponent'],
      answer: 2,
      explain: 'Like 1/3 in decimal, 1/10 is an endless fraction in binary, so the result is rounded to the nearest 14-bit mantissa.'
    },
    {
      q: 'How does the Z3 multiply two floating-point numbers?',
      options: ['Multiplies the mantissas and adds the exponents', 'Multiplies both the mantissas and the exponents', 'Adds the mantissas and multiplies the exponents', 'Adds the first number to itself as many times as the second'],
      answer: 0,
      explain: 'As with powers of ten on paper: (m₁ · 2ᵉ¹) · (m₂ · 2ᵉ²) = m₁m₂ · 2ᵉ¹⁺ᵉ², then the result is normalised.'
    },
    {
      q: 'What was the Z3 (Berlin, May 1941) built from?',
      options: ['Vacuum tubes', 'Thin sliding metal plates', 'Transistors', 'About 2,600 electromechanical relays'],
      answer: 3,
      explain: 'The Z3 had about 2,600 relays: about 600 in the arithmetic unit, 1,400 in the memory, the rest in control. The mechanical sliding plates were used in the Z1.'
    },
    {
      q: 'What could the Z3 program not do?',
      options: ['Read numbers from a keyboard', 'Make a conditional jump: the film simply ran from start to end', 'Calculate a square root', 'Work with floating-point numbers'],
      answer: 1,
      explain: 'There was no conditional branch; only in 1998 Raúl Rojas showed that the Z3 is, in theory, Turing-complete.'
    }
  ],
  ru: [
    {
      q: 'Как число хранится в 22-битном слове Z3?',
      options: ['22 двоичных разряда целого числа', '1 бит знака, 7-битный порядок и 14-битная мантисса', '5 десятичных цифр и 2 бита на знак', '1 бит знака, 14-битный порядок и 7-битная мантисса'],
      answer: 1,
      explain: 'Z3 работала с двоичными числами с плавающей запятой: знак, 7-битный порядок и 14-битная мантисса — около 4 десятичных цифр.'
    },
    {
      q: 'Почему 1 ÷ 10 на Z3 получается неточно?',
      options: ['У Z3 нет команды деления', 'С клавиатуры нельзя ввести 0,1', 'У 0,1 нет точной двоичной записи, и число округляется до 14-битной мантиссы', 'Деление на 10 вызывает переполнение порядка'],
      answer: 2,
      explain: 'Как 1/3 в десятичной системе, 1/10 в двоичной — бесконечная дробь, поэтому результат округляется до ближайшей 14-битной мантиссы.'
    },
    {
      q: 'Как Z3 умножает два числа с плавающей запятой?',
      options: ['Перемножает мантиссы и складывает порядки', 'Перемножает и мантиссы, и порядки', 'Складывает мантиссы и перемножает порядки', 'Прибавляет первое число к себе столько раз, каково второе'],
      answer: 0,
      explain: 'Как со степенями десяти на бумаге: (m₁ · 2ᵉ¹) · (m₂ · 2ᵉ²) = m₁m₂ · 2ᵉ¹⁺ᵉ², затем результат нормализуется.'
    },
    {
      q: 'Из чего была построена Z3 (Берлин, май 1941 года)?',
      options: ['Из электронных ламп', 'Из тонких скользящих металлических пластин', 'Из транзисторов', 'Примерно из 2600 электромеханических реле'],
      answer: 3,
      explain: 'В Z3 было около 2600 реле: примерно 600 в арифметическом устройстве, 1400 в памяти, остальные в управлении. Механические пластины использовались в Z1.'
    },
    {
      q: 'Чего не умела программа Z3?',
      options: ['Читать числа с клавиатуры', 'Выполнять условный переход: плёнка просто шла от начала до конца', 'Извлекать квадратный корень', 'Работать с числами с плавающей запятой'],
      answer: 1,
      explain: 'Условного перехода не было; лишь в 1998 году Рауль Рохас показал, что Z3 теоретически полна по Тьюрингу.'
    }
  ]
};
