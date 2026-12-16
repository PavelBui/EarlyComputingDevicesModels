/* Quiz for the Thomas arithmometer page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'The crank of the Thomas arithmometer always turns the same way. How does the machine subtract?',
      options: ['The operator sets nines’ complements on the sliders', 'A lever reverses the drive to the result register', 'The carriage is turned upside down', 'The crank is turned twice as many times'],
      answer: 1,
      explain: 'A lever chooses “Addition / Multiplication” or “Subtraction / Division” by reversing the drive to the result register.'
    },
    {
      q: 'How do you multiply 254 × 32?',
      options: ['Set 32, turn the crank 254 times', 'Set 254, turn 32 times without moving the carriage', 'Set 254 and 32 on two rows of sliders and turn once', 'Set 254, turn 2 times, shift the carriage one place, turn 3 times'],
      answer: 3,
      explain: 'For each digit of the multiplier the carriage is moved to that place and the crank is turned that many times.'
    },
    {
      q: 'After a multiplication, what does the revolution counter on the carriage show?',
      options: ['The multiplier', 'The product', 'The multiplicand', 'The number of carries'],
      answer: 0,
      explain: 'The counter counts the turns of the crank, so it shows the multiplier (or the quotient in division).'
    },
    {
      q: 'What mechanism inside the arithmometer chooses how much is added for each digit?',
      options: ['Pinwheels with retractable teeth', 'Weighted carry levers', 'Stepped drums, the idea of Leibniz', 'Electric relays'],
      answer: 2,
      explain: 'Each slider moves a small gear along a stepped drum and so chooses how many of the nine ridges catch it: 0 to 9.'
    },
    {
      q: 'Why is the Thomas arithmometer important in the history of calculators?',
      options: ['It was the first machine that could subtract', 'It was the first to use binary numbers', 'It was the first calculator with a keyboard', 'It was the first calculator reliable enough for daily office work'],
      answer: 3,
      explain: 'About 5,500 were made in Paris between 1851 and about 1915 for offices, insurance companies, banks and observatories.'
    }
  ],
  ru: [
    {
      q: 'Ручка арифмометра Томаса всегда вращается в одну сторону. Как же машина вычитает?',
      options: ['На движках набирают дополнения до девяти', 'Рычаг меняет направление передачи на счётчик результата', 'Каретку переворачивают', 'Ручку поворачивают вдвое больше раз'],
      answer: 1,
      explain: 'Рычаг переключает «Сложение / Умножение» или «Вычитание / Деление», меняя направление передачи на счётчик результата.'
    },
    {
      q: 'Как умножить 254 × 32?',
      options: ['Набрать 32 и повернуть ручку 254 раза', 'Набрать 254 и повернуть 32 раза, не сдвигая каретку', 'Набрать 254 и 32 на двух рядах движков и повернуть один раз', 'Набрать 254, повернуть 2 раза, сдвинуть каретку на разряд, повернуть 3 раза'],
      answer: 3,
      explain: 'Для каждой цифры множителя каретку ставят в её разряд и поворачивают ручку столько раз, какова цифра.'
    },
    {
      q: 'Что показывает счётчик оборотов на каретке после умножения?',
      options: ['Множитель', 'Произведение', 'Множимое', 'Число переносов'],
      answer: 0,
      explain: 'Счётчик считает обороты ручки, поэтому показывает множитель (а при делении — частное).'
    },
    {
      q: 'Какой механизм внутри арифмометра определяет, сколько прибавить в каждом разряде?',
      options: ['Колёса Однера с выдвижными зубьями', 'Рычаги переноса с грузом', 'Ступенчатые валики — идея Лейбница', 'Электрические реле'],
      answer: 2,
      explain: 'Каждый движок передвигает малую шестерню вдоль ступенчатого валика и выбирает, сколько из девяти рёбер её зацепят: от 0 до 9.'
    },
    {
      q: 'Чем арифмометр Томаса важен в истории вычислительной техники?',
      options: ['Это первая машина, умевшая вычитать', 'Это первая машина с двоичными числами', 'Это первый калькулятор с клавиатурой', 'Это первый калькулятор, достаточно надёжный для ежедневной работы в конторах'],
      answer: 3,
      explain: 'С 1851 до примерно 1915 года в Париже сделали около 5500 арифмометров для контор, страховых компаний, банков и обсерваторий.'
    }
  ]
};
