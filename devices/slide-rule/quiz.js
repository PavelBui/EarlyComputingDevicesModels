/* Slide rule: quiz questions (data only; the quiz engine is shared). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'Why can a slide rule multiply by sliding one scale along another?',
      options: [
        'Each number is placed at a distance proportional to its logarithm, and log(a·b) = log a + log b, so adding lengths multiplies numbers.',
        'The scales are uniform, and sliding adds the two numbers, which is the same as multiplying.',
        'Gears inside the body count how far the slide has moved.',
        'The cursor contains a magnifying lens that reads the product from a printed table.'
      ],
      answer: 0,
      explain: 'C and D are logarithmic scales. Putting one length after the other adds the logarithms, and the sum of the logarithms is the logarithm of the product.'
    },
    {
      q: 'You want 23 × 470. The rule shows the digits 1-0-8 on D. What is the answer?',
      options: ['108', '1 080', '10 800', '108 000'],
      answer: 2,
      explain: 'The rule gives only the digits. 23 ≈ 2.3 × 10¹ and 470 = 4.7 × 10², and 2.3 × 4.7 ≥ 10 (index switching), so the answer is 1.08 × 10⁴ ≈ 10 800 (exactly 10 810).'
    },
    {
      q: 'You put the left index (1) of C over 7.5 on D and want to multiply by 4.2. What happens?',
      options: [
        'Nothing special: 4.2 on C is always above D.',
        '4.2 on C lies beyond the right end of D, so you use the right index (10) of C over 7.5 instead.',
        'You must turn the rule over and use the scales on the back.',
        'The product cannot be found on a slide rule because it is bigger than 10.'
      ],
      answer: 1,
      explain: 'log 7.5 + log 4.2 is longer than the D scale. Placing the right index (10) over 7.5 divides by 10 and brings the answer back onto the rule: D shows 3.15, so 7.5 × 4.2 = 31.5.'
    },
    {
      q: 'Scale A is drawn with two decades (1–100) along the same length as D (1–10). What does this give?',
      options: [
        'A shows the reciprocal 1/x of the number on D.',
        'A shows the cube x³ of the number on D.',
        'A shows the same number as D, only with more digits.',
        'A shows the square x² of the number on D, because log(x²) = 2 · log x.'
      ],
      answer: 3,
      explain: 'Each decade of A is half as long as on D, so the same length means twice the logarithm. Going from A to D with the cursor gives the square root.'
    },
    {
      q: 'Why is the slide rule called an analog device, unlike the arithmometer or a computer?',
      options: [
        'Because it was invented before electricity.',
        'Because it has no moving parts.',
        'Because numbers are represented by continuous lengths, so precision is limited (about 3 digits) by how exactly we can set and read positions.',
        'Because it can only add and subtract.'
      ],
      answer: 2,
      explain: 'A digital machine counts discrete steps (teeth, digits) and gives every digit exactly. A slide rule measures lengths, so it gives an approximate answer of about three significant digits.'
    }
  ],
  ru: [
    {
      q: 'Почему логарифмическая линейка умножает, когда одну шкалу сдвигают вдоль другой?',
      options: [
        'Каждое число стоит на расстоянии, пропорциональном его логарифму, а lg(a·b) = lg a + lg b, поэтому сложение длин умножает числа.',
        'Шкалы равномерные, сдвиг складывает два числа, а это то же самое, что умножение.',
        'Шестерёнки внутри корпуса считают, насколько сдвинулся движок.',
        'В бегунке есть увеличительное стекло, которое читает произведение из напечатанной таблицы.'
      ],
      answer: 0,
      explain: 'Шкалы C и D логарифмические. Если отложить одну длину за другой, логарифмы складываются, а сумма логарифмов — это логарифм произведения.'
    },
    {
      q: 'Нужно вычислить 23 × 470. На шкале D линейка показывает цифры 1-0-8. Каков ответ?',
      options: ['108', '1 080', '10 800', '108 000'],
      answer: 2,
      explain: 'Линейка даёт только цифры. 23 ≈ 2,3 × 10¹, 470 = 4,7 × 10², а 2,3 × 4,7 ≥ 10 (перекидка движка), поэтому ответ 1,08 × 10⁴ ≈ 10 800 (точно 10 810).'
    },
    {
      q: 'Вы поставили левый индекс (1) шкалы C над 7,5 на шкале D и хотите умножить на 4,2. Что произойдёт?',
      options: [
        'Ничего особенного: 4,2 на шкале C всегда находится над D.',
        '4,2 на шкале C окажется за правым концом D, поэтому нужно поставить над 7,5 правый индекс (10) шкалы C.',
        'Линейку нужно перевернуть и работать шкалами на обороте.',
        'На линейке такое произведение найти нельзя, потому что оно больше 10.'
      ],
      answer: 1,
      explain: 'lg 7,5 + lg 4,2 длиннее шкалы D. Правый индекс (10) над 7,5 делит результат на 10 и возвращает его на линейку: на D будет 3,15, значит 7,5 × 4,2 = 31,5.'
    },
    {
      q: 'Шкала A содержит две декады (1–100) на той же длине, что и D (1–10). Что это даёт?',
      options: [
        'На A читается обратное число 1/x для числа на D.',
        'На A читается куб x³ числа на D.',
        'На A то же число, что и на D, только с большим числом цифр.',
        'На A читается квадрат x² числа на D, потому что lg(x²) = 2 · lg x.'
      ],
      answer: 3,
      explain: 'Каждая декада шкалы A вдвое короче, чем на D, поэтому одна и та же длина соответствует удвоенному логарифму. Переход бегунком с A на D даёт квадратный корень.'
    },
    {
      q: 'Почему логарифмическую линейку называют аналоговым устройством, в отличие от арифмометра или компьютера?',
      options: [
        'Потому что её изобрели до появления электричества.',
        'Потому что у неё нет подвижных частей.',
        'Потому что числа представлены непрерывными длинами, и точность (около 3 цифр) ограничена тем, насколько точно можно установить и прочитать положение.',
        'Потому что она умеет только складывать и вычитать.'
      ],
      answer: 2,
      explain: 'Цифровая машина считает дискретные шаги (зубцы, цифры) и даёт каждую цифру точно. Линейка измеряет длины, поэтому даёт приближённый ответ примерно с тремя значащими цифрами.'
    }
  ]
};
