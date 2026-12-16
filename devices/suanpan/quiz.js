/* Quiz for the suanpan page (data for assets/js/quiz.js). */
window.QUIZ_DATA = {
  en: [
    {
      q: 'A suanpan rod has 2 upper beads (5 each) and 5 lower beads (1 each). What is the largest value one rod can hold?',
      options: ['9', '10', '12', '15'],
      answer: 3,
      explain: '2 × 5 + 5 × 1 = 15. This was handy for the old weight system (1 jin = 16 liang) and for keeping an intermediate result before carrying.'
    },
    {
      q: 'A rod shows 3 (three lower beads up). How do you add 4 when there are not enough free lower beads?',
      options: ['Move one upper bead (+5) to the bar and take away one lower bead (−1)', 'Move four lower beads from the next rod', 'Clear the rod and write 7 on paper', 'Carry 1 to the left and take away 6'],
      answer: 0,
      explain: 'This is the 5-complement: 4 = 5 − 1, so you add 5 with an upper bead and take away 1.'
    },
    {
      q: 'A rod shows 6. How do you add 8 using the 10-complement?',
      options: ['Add 8 lower beads to this rod', 'Take away 2 from this rod and add 1 to the rod on the left', 'Take away 8 from the rod on the left', 'Add 2 to this rod and take away 1 on the left'],
      answer: 1,
      explain: '8 = 10 − 2: take away the complement to 10 (2) on this rod and carry 1 to the left. The rod shows 4, the result is 14.'
    },
    {
      q: 'Which book, published in 1592, taught suanpan methods to generations of merchants and clerks?',
      options: ['“Rabdologia” by John Napier', '“The Nine Chapters on the Mathematical Art”', '“Suanfa Tongzong” by Cheng Dawei', '“Liber Abaci” by Fibonacci'],
      answer: 2,
      explain: 'Cheng Dawei’s “Suanfa Tongzong” (1592) spread the suanpan methods widely.'
    },
    {
      q: 'What did the suanpan become in Japan?',
      options: ['The schoty with 10 beads on horizontal wires', 'A counting board with pebbles', 'A set of counting rods', 'The soroban with 1 + 4 beads on a rod'],
      answer: 3,
      explain: 'The Japanese soroban has 1 upper and 4 lower beads; in 1946 a soroban expert beat an electric calculator in a public contest in Tokyo.'
    }
  ],
  ru: [
    {
      q: 'На стержне суаньпаня 2 верхние косточки (по 5) и 5 нижних (по 1). Какое наибольшее значение может хранить один стержень?',
      options: ['9', '10', '12', '15'],
      answer: 3,
      explain: '2 × 5 + 5 × 1 = 15. Это было удобно для старой системы мер веса (1 цзинь = 16 лян) и для хранения промежуточного результата до переноса.'
    },
    {
      q: 'На стержне 3 (подняты три нижние косточки). Как прибавить 4, если свободных нижних косточек не хватает?',
      options: ['Опустить верхнюю косточку (+5) и убрать одну нижнюю (−1)', 'Перенести четыре нижние косточки с соседнего стержня', 'Сбросить стержень и записать 7 на бумаге', 'Перенести 1 влево и убрать 6'],
      answer: 0,
      explain: 'Это дополнение до 5: 4 = 5 − 1, поэтому прибавляют 5 верхней косточкой и убирают 1.'
    },
    {
      q: 'На стержне 6. Как прибавить 8 с помощью дополнения до 10?',
      options: ['Прибавить на этом стержне 8 нижних косточек', 'Убрать на этом стержне 2 и прибавить 1 на стержне слева', 'Убрать 8 на стержне слева', 'Прибавить на этом стержне 2 и убрать 1 слева'],
      answer: 1,
      explain: '8 = 10 − 2: на этом стержне убирают дополнение до 10 (2) и переносят 1 влево. На стержне 4, результат 14.'
    },
    {
      q: 'Какая книга 1592 года учила приёмам счёта на суаньпане многие поколения купцов и писцов?',
      options: ['«Рабдология» Джона Непера', '«Математика в девяти книгах»', '«Суаньфа тунцзун» Чэн Давэя', '«Книга абака» Фибоначчи'],
      answer: 2,
      explain: 'Книга Чэн Давэя «Суаньфа тунцзун» (1592) широко распространила приёмы счёта на суаньпане.'
    },
    {
      q: 'Во что превратился суаньпань в Японии?',
      options: ['В русские счёты с 10 косточками на горизонтальных спицах', 'В счётную доску с камешками', 'В набор счётных палочек', 'В соробан с 1 + 4 косточками на стержне'],
      answer: 3,
      explain: 'У японского соробана 1 верхняя и 4 нижние косточки; в 1946 году в Токио мастер соробана обыграл электрический калькулятор в публичном состязании.'
    }
  ]
};
