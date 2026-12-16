/* Quiz for the Pascaline page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'What happens when a digit wheel of the Pascaline passes from 9 to 0?',
      options: ['The machine stops and rings a bell', 'The wheel locks until the operator clears it', 'The sautoir adds one to the next wheel on the left', 'The operator must turn the next wheel by hand'],
      answer: 2,
      explain: 'The sautoir, a weighted lever, falls by gravity and adds one to the next wheel, so a carry can ripple through all the wheels.'
    },
    {
      q: 'The wheels turn only one way. How does the Pascaline subtract?',
      options: ['The operator turns the wheels counter-clockwise', 'The bar shows the nines’ complements, and the number is dialled as if adding', 'A second set of wheels runs backwards', 'It cannot subtract at all'],
      answer: 1,
      explain: 'The bar is slid to show the second row, 9 − digit; adding then makes the shown number decrease.'
    },
    {
      q: 'How do you multiply 123 × 21 on the Pascaline?',
      options: ['Add 123 once at the units and twice shifted to the tens', 'Add 21 one hundred twenty-three times at the units', 'Set 123, slide the bar and dial 21', 'Multiplication is done by a special crank'],
      answer: 0,
      explain: 'Multiplication is repeated addition: the multiplicand is added once for each unit of every multiplier digit, shifted to that digit’s place.'
    },
    {
      q: 'Why did the young Blaise Pascal start building his machine in 1642?',
      options: ['To win a prize of the Royal Society', 'To calculate tables for navigators', 'To help his father, a tax commissioner, with endless sums', 'To count the population of Paris'],
      answer: 2,
      explain: 'At 19 Pascal began the machine for his father, a royal tax commissioner in Rouen.'
    },
    {
      q: 'Which statement about the Pascaline is true?',
      options: ['Thousands were sold all over Europe', 'It could multiply directly with a stepped drum', 'It was the first computer with a stored program', 'It was one of the first calculators to be made in a small series and sold'],
      answer: 3,
      explain: 'About twenty Pascalines were built after the royal privilege of 1649; nine survive in museums.'
    }
  ],
  ru: [
    {
      q: 'Что происходит, когда колесо паскалины переходит с 9 на 0?',
      options: ['Машина останавливается и звенит звонок', 'Колесо блокируется, пока его не сбросят', 'Сотуар прибавляет единицу к соседнему колесу слева', 'Соседнее колесо нужно повернуть вручную'],
      answer: 2,
      explain: 'Сотуар — рычаг с грузом — падает под собственным весом и прибавляет единицу к следующему колесу, поэтому перенос может пройти через все колёса.'
    },
    {
      q: 'Колёса вращаются только в одну сторону. Как паскалина вычитает?',
      options: ['Колёса поворачивают против часовой стрелки', 'Планка открывает дополнения до девяти, и число набирают как при сложении', 'Второй набор колёс вращается в обратную сторону', 'Вычитать она вообще не умеет'],
      answer: 1,
      explain: 'Планку сдвигают, чтобы открыть второй ряд цифр (9 − цифра); тогда сложение уменьшает показанное число.'
    },
    {
      q: 'Как умножить 123 × 21 на паскалине?',
      options: ['Прибавить 123 один раз в разряде единиц и дважды со сдвигом в разряд десятков', 'Прибавить 21 сто двадцать три раза в разряде единиц', 'Набрать 123, сдвинуть планку и набрать 21', 'Для умножения есть особая рукоятка'],
      answer: 0,
      explain: 'Умножение — это повторное сложение: множимое прибавляют столько раз, какова цифра множителя, со сдвигом в её разряд.'
    },
    {
      q: 'Зачем юный Блез Паскаль начал строить свою машину в 1642 году?',
      options: ['Чтобы получить премию Королевского общества', 'Чтобы рассчитывать таблицы для мореплавателей', 'Чтобы помочь отцу, налоговому чиновнику, с бесконечными подсчётами', 'Чтобы подсчитать население Парижа'],
      answer: 2,
      explain: 'В 19 лет Паскаль начал машину для отца — королевского налогового комиссара в Руане.'
    },
    {
      q: 'Какое утверждение о паскалине верно?',
      options: ['Её продали тысячами по всей Европе', 'Она умножала напрямую с помощью ступенчатого валика', 'Это был первый компьютер с хранимой программой', 'Это один из первых калькуляторов, выпущенных небольшой серией на продажу'],
      answer: 3,
      explain: 'После королевской привилегии 1649 года было построено около двадцати паскалин; девять сохранились в музеях.'
    }
  ]
};
